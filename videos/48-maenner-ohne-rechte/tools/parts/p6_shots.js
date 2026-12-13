// =====================================================================
// Video 48 „Männer ohne Rechte“ – Figuren, Kamera, Rendern (reine Funktion von t)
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
// Stühle in Küche und Büro (unter der Welt)
const ugChair = (x, z, ry, col) => { const g = chair(x, z, ry, col); g.position.y = UG; return g; };
ugChair(400 - 0.8, 0.6, Math.PI / 2, "#c96a9a"); ugChair(400 + 1.2, 0.6, -Math.PI / 2, "#c96a9a"); ugChair(400 + 0.2, 1.6, Math.PI, "#c96a9a"); ugChair(500 + 0.3, -0.25, 0, "#2a2e36");
const SEAT = 0.515;
// ---------- Stadt: Passanten (Hausmänner mit Schürze, Frauen im Kostüm) ----------
const LANES = [[0.9, 1], [2.9, -1], [13.0, 1], [14.8, -1]];
function walkers(t, keep = () => true, sp = 1.0) {
  [...HMEN.slice(4), ...HWOM].forEach((c, i) => { const [z, dir] = LANES[i % 4]; const x0 = -27 + Math.floor(i / 4) * 12 + (i % 4) * 3.1; const x = ((x0 + dir * sp * t + 30) % 80 + 80) % 80 - 30;
    if (!keep(x, z, i)) return; at(c, x, 0, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2); walkPose(c, t * 5.5 * sp + i, 0.85, 0.85); });
}
HWOM.forEach((c) => handProp(c, 0, BRIEF.clone(), 0, -1.15, 0));
const BRIEFS = [0, 1, 2, 3, 4, 5].map(() => BRIEF.clone());
const iron = (c, t, k = 1) => { c.arms[1].rotation.set(-0.9 + Math.sin(t * 6 + c.o.seed) * 0.25 * k, 0.2, -0.1); c.arms[0].rotation.set(-0.6, 0, 0.2); c.neck.rotation.x = 0.35; };
const cheer = (c, t, k = 1) => { const j = Math.abs(Math.sin(t * 9 + c.o.seed)); c.root.position.y += j * 0.12 * k; c.arms.forEach((a, i) => a.rotation.set(-2.8 + Math.sin(t * 9 + i) * 0.2, 0, i ? -0.35 : 0.35)); c.expr = "laugh"; };
// ---------- Besetzung ----------
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; }); TEARS.forEach((d) => (d.visible = false));
  [FORM, NEWS, CLIP, PROTEST, PILE, CNTM, RAIN, CAR, BALLOT].forEach((o) => (o.visible = false)); BRIEFS.forEach((b) => b.removeFromParent());
  VBAN.scale.y = 0.001; VBAN.visible = t > T.volk; PAPRON.visible = true; PTIE.visible = false; ITIE.visible = false; MASK.forEach((m) => (m.visible = false)); FACEM.visible = false; TEA.visible = false;
  URN.visible = BOOTH.visible = t < T.abends; DESK.visible = t >= T.abends; FOOD.visible = t < T.abends;
  setBoard("WAHLBETEILIGUNG", "0 %", "MÄNNER");
  // 1) Stadt: Hausmann, Rathaus, Fußball-Fan
  if (t < T.bank) { walkers(t, (x, z) => !(Math.abs(x - 1.5) < 2.2 && z < 4) && !(x < -18 && z < 4));
    walkTo(HMEN[0], V(-3, 0, 2.0), V(4, 0, 2.0), 0, T.waehl, t, 6); const h = HMEN[0]; h.expr = t > T.gar ? "fear" : "neutral"; h.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -0.35 : 0.35)); handProp(h, 0, BRIEFS[5], 0, -1.15, 0); BRIEFS[5].material = M("#ff8ac0");
    if (t > T.gar) { h.neck.rotation.x = 0.3; }
    if (IN(T.waehl - 0.3, T.fuss, t)) { walkTo(HMEN[1], V(-21, 0, 2.2), V(-26.6, 0, 1.9), T.waehl - 0.3, T.emo - 0.1, t, 6); const m = HMEN[1]; if (t > T.emo - 0.1) { face(m, -28, 1.0); m.expr = "fear"; }
      const g = at(GUARDW, -28, 0, 1.05, 0); face(g, m.root.position.x, m.root.position.z); g.expr = "angry"; if (t > T.waehl + 0.3) { g.arms[1].rotation.set(-1.6, 0, -0.2); g.neck.rotation.y = Math.sin(t * 7) * 0.3; } }
    if (IN(T.fuss - 0.1, T.bank, t)) { const f = at(FAN, -8, 0, 2.2, 0.25); f.expr = "fear"; tears(f, t); f.neck.rotation.x = -0.15; f.arms[0].rotation.set(-0.9, 0, 0.3); f.arms[1].rotation.set(-1.9 + Math.sin(t * 5) * 0.2, 0, -0.5); f.root.position.y += Math.abs(Math.sin(t * 8)) * 0.02; } }
  // 2) Bank
  if (IN(T.bank - 0.1, T.auto, t)) { walkers(t, (x, z) => x < 50 || z > 4);
    const m = at(HMEN[2], 57.6, 0, 1.9, 0.2); m.expr = "fear"; m.arms[1].rotation.set(-1.3, 0, -0.2); FORM.visible = true; const h = handW(m, 1); FORM.position.copy(h).add(V(0, 0.18, 0.1)); FORM.rotation.set(-0.15, 0.2, 0);
    const c = at(CLERK, 55.9, 0, 1.2, 0.6); c.expr = "squint"; c.arms[1].rotation.set(-1.4, 0, -0.1); c.neck.rotation.y = Math.sin(t * 6) * 0.25; }
  // 3) Auto: Frau fährt, Mann hinten bei den Kindern
  if (IN(T.auto - 0.1, T.schule, t)) { walkers(t); CAR.visible = true; const cx = -14 + (t - T.auto) * 6.5; CAR.position.set(cx, 0, 6.6); WHEELS.forEach((w) => (w.rotation.y = -(t - T.auto) * 18));
    const d = sitAt(DRIVER, cx + 0.35, seatY(DRIVER, 0.68), 6.6 - 0.42, Math.PI / 2); d.expr = "smile"; d.arms.forEach((a, i) => a.rotation.set(-1.3, 0, i ? -0.25 : 0.25)); d.neck.rotation.y = Math.sin(t * 1.3) * 0.15;
    const m = sitAt(HMEN[3], cx - 0.85, seatY(HMEN[3], 0.68), 6.6 + 0.45, Math.PI / 2); m.expr = "fear"; m.neck.rotation.y = -0.5 + Math.sin(t * 4) * 0.4; m.arms[0].rotation.set(-1.2, 0, 0.6);
    const k1 = sitAt(KID1, cx - 0.85, seatY(KID1, 0.68), 6.6 + 0.02, Math.PI / 2); POSE.laugh(k1, t); k1.arms[1].rotation.set(-1.6, 0, 0.9 + Math.sin(t * 9) * 0.3);
    const k2 = sitAt(KID2, cx - 0.85, seatY(KID2, 0.68), 6.6 - 0.42, Math.PI / 2); k2.expr = "laugh"; k2.arms.forEach((a, i) => a.rotation.set(-2.6 + Math.sin(t * 8 + i * 2) * 0.4, 0, 0)); }
  // 4) Männerschule (auch 9: alle lachen)
  const school = IN(T.schule - 0.1, T.papa, t) || IN(T.lachen - 0.1, T.sammle, t);
  if (school) { const laugh = t > T.lachen - 0.1;
    PUPILS.forEach((c, i) => { const k = [0, 2, 0, 1, 2][i], r = [0, 0, 1, 1, 1][i]; const p = sitAt(c, -2.6 + k * 2.6, UG + seatY(c, 0.45), -1.0 + r * 2.2 + 0.62, Math.PI); iron(p, t); p.expr = t > T.laecheln && !laugh ? "smile" : "neutral";
      if (laugh) { POSE.laugh(p, t + i); p.neck.rotation.y = 0.5 * (k - 1); } });
    const b = sitAt(ICH, 0, UG + seatY(ICH, 0.45), -0.38, Math.PI); iron(b, t, 0.6); b.expr = t > T.laecheln ? "smile" : "neutral";
    if (laugh) { at(ICH, 0, UG, -0.25, Math.PI); ICH.expr = "squint"; ICH.neck.rotation.x = 0.25; ICH.arms.forEach((a, i) => a.rotation.set(0.1, 0, i ? -0.1 : 0.1)); }
    const l = at(LEHRERIN, 2.0, UG, -3.3, -0.5); l.expr = "smile"; l.arms[1].rotation.set(-2.2, 0.3, -0.3);
    if (laugh) { face(l, 0, -0.3); l.arms[1].rotation.set(-0.3, 0, -0.1); l.talk = talkWho(t, "W"); if (t > T.werE) POSE.laugh(l, t); } }
  // 5) Küche: Papa, Mama kommt heim
  if (IN(T.papa - 0.1, T.ich, t)) {
    const p = at(PAPA, 400 - 0.4, UG, -1.2, 0); p.expr = "smile";
    if (t < T.pant) { p.arms.forEach((a, i) => a.rotation.set(-1.2, 0, i ? -0.1 : 0.1)); p.root.position.set(400 + 0.2, UG, -0.3); }
    if (IN(T.frisur, T.mama, t)) { p.root.position.set(400 - 0.6, UG, 0.2); p.root.rotation.y = 0.9; p.arms[1].rotation.set(-2.9, 0, -0.9 + Math.sin(t * 7) * 0.25); p.neck.rotation.z = Math.sin(t * 7) * 0.06; }
    if (t > T.mama) { p.root.position.set(400 + 0.9, UG, -1.3); face(p, 401.2, 0.6); p.arms.forEach((a, i) => a.rotation.set(-0.6, 0, i ? -0.3 : 0.3)); }
    if (t > T.strahlt - 0.1) { p.expr = "laugh"; p.arms.forEach((a, i) => a.rotation.set(-2.6, 0, i ? -1.3 : 1.3)); p.root.position.y += Math.abs(Math.sin(t * 7)) * 0.04; }
    if (t > T.mama - 0.1) { const m = MAMA; const u = walkTo(m, K3(2.5, 0, 1.3), K3(1.3, 0, 0.6), T.mama - 0.1, T.mama + 1.1, t, 6);
      handProp(m, 0, BRIEFS[4], 0, -1.15, 0); BRIEFS[4].material = M("#5a3220");
      if (u >= 1) { BRIEFS[4].removeFromParent(); sitAt(m, 400 + 1.2, UG + seatY(m, SEAT), 0.6, -Math.PI / 2); m.arms.forEach((a, i) => a.rotation.set(-1.45, i ? 0.35 : -0.35, 0)); NEWS.visible = true; const hh = headW(m); NEWS.position.copy(hh).add(V(-0.45, -0.25, 0)); NEWS.rotation.set(0, -Math.PI / 2, 0); m.neck.rotation.x = 0.25;
        if (IN(T.frage - 0.1, T.fE + 0.3, t)) { NEWS.position.y -= 0.32; m.neck.rotation.set(0, 0.6, 0); m.talk = talkWho(t, "M"); m.expr = "neutral"; } } } }
  // 6) Der Junge vor dem Rathaus (Bürgermeister werden)
  if (IN(T.ich - 0.1, T.lachen, t)) { walkers(t, (x, z) => !(x < -18 && x > -30 && z < 6));
    const b = at(ICH, -24, 0, 4.2, Math.PI); b.expr = "neutral"; b.neck.rotation.x = -0.35;
    if (t > T.buerger) { b.root.rotation.y = 0; b.expr = "angry"; b.neck.rotation.x = -0.05; b.arms[1].rotation.set(-2.9, 0, -0.2); } }
  // 7) Unterschriften sammeln
  if (IN(T.sammle - 0.1, T.rathaus, t)) { walkers(t, (x, z) => !(x > 2 && x < 18 && z < 4));
    walkTo(ICH, V(4, 0, 2.3), V(10, 0, 2.3), T.sammle, T.zehn + 0.2, t, 8); const b = ICH; b.expr = "smile"; b.arms[1].rotation.set(-1.4, 0, -0.1); CLIP.visible = true; handProp(b, 1, CLIP, 0, -1.12, 0.12); CLIP.rotation.set(-1.0, 0, 0);
    HWOM.slice(0, 3).forEach((w, i) => { const c = at(w, 7 + i * 2.2, 0, 1.0, 0.2); c.expr = "smile"; c.arms[1].rotation.set(-1.3, 0, -0.2); });
    if (t > T.zehn - 0.2) { const u = ease.out(smooth(T.zehn - 0.2, T.rathaus - 0.2, t)); PILE.visible = CNTM.visible = true; PILE.position.set(13.5, 0, 1.6); PILES.forEach((p, i) => { const h = 0.2 + u * (1.1 + Math.sin(i * 2.1) * 0.2); p.scale.y = h; p.position.y = h / 2; });
      CNTM.position.set(13.5, 0.2 + u * 1.5 + 0.45, 1.85); setCount(Math.round(u * 10000 / 10) * 10); } }
  // 8) Drei Wochen vor dem Rathaus im Regen
  if (IN(T.rathaus - 0.1, T.volk, t)) { walkers(t, (x, z) => !(x < -18 && x > -30 && z < 6), 1.2);
    const b = at(ICH, -23.5, 0, 2.6, 0.15); b.expr = "angry"; b.arms[1].rotation.set(-2.6, 0, -0.1); PROTEST.visible = true; PROTEST.position.set(-23.5 + 0.32, 0.75, 2.6 + 0.15); PROTEST.rotation.set(0, 0.15, 0.05);
    RAIN.visible = true; const hh = headW(b); RAIN.position.copy(hh).add(V(0, 1.0, 0)); for (let i = 0; i < 40; i++) { const ph = (t * 1.6 + hash(i, 3)) % 1; const m4 = new THREE.Matrix4().setPosition((hash(i, 5) - 0.5) * 1.4, -0.2 - ph * 1.5, (hash(i, 7) - 0.5) * 0.8); DROPS.setMatrixAt(i, m4); } DROPS.instanceMatrix.needsUpdate = true; }
  // 9) Volksabstimmung: Banner, jubelnde Männer, Schlange zum Rathaus
  if (IN(T.volk - 0.1, T.hemd, t)) { VBAN.scale.y = ease.out(smooth(T.volk, T.volk + 0.6, t)) + 0.001;
    if (t < T.jeder) HMEN.forEach((c, i) => { const p = at(c, -33 + (i % 7) * 1.7, 0, 3.0 + Math.floor(i / 7) * 1.6, 0.25 * Math.sin(i)); if (t > T.erste - 0.2) cheer(p, t); else p.expr = "shock"; });
    else HMEN.forEach((c, i) => { const q = Math.max(0, i * 0.95 - (t - T.jeder) * 1.4);
      at(c, -28 + Math.sin(i) * 0.15, 0, 0.6 + q, Math.PI); if (q > 0.01) walkPose(c, t * 6 + i, 0.8, 0.8); c.expr = "smile"; if (q < 0.05) c.root.visible = false; });
    if (t > T.beteil - 0.1) setBoard("WAHLBETEILIGUNG", Math.round(100 * smooth(T.beteil - 0.1, T.beteil + 0.9, t)) + " %", "MÄNNER", "#39ff88"); }
  // 10) Papa im besten Hemd an der Urne
  if (IN(T.hemd - 0.1, T.erg, t)) { PAPRON.visible = false; PTIE.visible = true; walkTo(PAPA, O3(-1.6, 0, 1.6), O3(0.6, 0, -0.35), T.hemd - 0.1, T.hemd + 1.0, t, 6); const p = PAPA; p.expr = "smile";
    if (t > T.hemd + 1.0) { p.root.rotation.y = Math.PI; const u = smooth(T.hemd + 1.0, T.gebuegelt - 0.1, t); p.arms[1].rotation.set(-1.4 - u * 0.4, 0, -0.1); BALLOT.visible = true; BALLOT.position.copy(handW(p, 1)).add(V(0, 0.12 - u * 0.25, 0)); BALLOT.rotation.set(0, 0, 0); if (u >= 1) BALLOT.visible = false; }
    if (t > T.gebuegelt) { p.root.rotation.y = 0.3; p.arms[1].rotation.set(-2.6, 0, -1.3 + Math.sin(t * 5) * 0.1); p.arms[0].rotation.set(-2.6, 0, 1.3 - Math.sin(t * 5) * 0.1); p.neck.rotation.x = -0.25; p.expr = "smile"; p.closed = 0.3; } }
  // 11) Ergebnis
  if (IN(T.erg - 0.1, T.abends, t)) { const k = Math.round(98 * ease.out(smooth(T.erg + 0.3, T.dafuer + 0.4, t))); setBoard("ERGEBNIS", k + " % JA", t > T.dafuer ? "MÄNNER NIE WIEDER WÄHLEN" : "MÄNNER-WAHLRECHT ABSCHAFFEN?", "#ff4d5a");
    const b = at(ICH, -31, 0, 4.0, 0.35); b.expr = t > T.dafuer ? "shock" : "neutral"; if (t > T.dafuer) b.arms.forEach((a, i) => a.rotation.set(-2.6, 0, i ? -0.7 : 0.7));
    HMEN.slice(0, 8).forEach((c, i) => { const p = at(c, -38 + i * 1.3, 0, 2.6 + (i % 2) * 1.2, Math.PI); if (t > T.dafuer - 0.2) cheer(p, t, 0.6); }); }
  // 12) Abends: Papa mit Gurkenmaske
  if (IN(T.abends - 0.1, T.einzig, t)) { const p = sitAt(PAPA, 400 - 0.8, UG + seatY(PAPA, SEAT), 0.6, Math.PI / 2); p.expr = "smile"; p.closed = 1; MASK.forEach((m) => (m.visible = true)); FACEM.visible = true; TEA.visible = true; PAPRON.visible = false;
    p.arms[0].rotation.set(-1.3, 0, 0.3); p.talk = talkWho(t, "P"); if (t > T.papa2) { p.neck.rotation.y = 0.5; p.arms[1].rotation.set(-1.1 - Math.abs(Math.sin(t * 2.5)) * 0.5, 0, -0.3); }
    if (t > T.mittag + 0.3) { p.neck.rotation.set(-0.45, 0.2, 0.1); p.root.rotation.x = -0.15; p.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -0.5 : 0.5)); p.talk = t < T.pE ? p.talk : Math.max(0, Math.sin(t * 3)) * 0.15; }
    const b = sitAt(ICH, 400 + 0.2, UG + seatY(ICH, SEAT), 1.6, Math.PI); b.expr = t > T.steuern ? "squint" : "neutral"; b.arms.forEach((a) => a.rotation.set(-1.2, 0, 0)); }
  // 13) Ab Montag: Ich arbeite
  if (t >= T.einzig - 0.1) { ITIE.visible = true; const b = sitAt(ICH, 500 + 0.3, UG + seatY(ICH, SEAT), -0.25, 0); b.expr = t > T.montag ? "fear" : "neutral"; b.arms.forEach((a, i) => a.rotation.set(-1.3, 0, i ? -0.2 : 0.2)); b.arms[1].rotation.x += Math.sin(t * 9) * 0.08;
    if (t > T.frage2) { b.expr = "squint"; b.neck.rotation.x = -0.05; b.arms.forEach((a) => a.rotation.set(-0.9, 0, 0)); } }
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
// 1) Luftbild → Hausmann auf dem Gehweg
shot(0, T.gar, (lt, t, d) => camSpline(lt, d, [V(-40, 34, 30), V(-14, 12, 14), V(3.2, 2.3, 6.0)], [V(-6, 4, 0), V(-2, 1.5, 2), V(headW(HMEN[0]).x, 1.2, 2.0)], ease.io, 60, 46), TW);
shot(T.gar, T.waehl, faceCam(HMEN[0], 2.7, 0.5, 0.15, 42, 38, 0.05), TW);
// 2) Rathaus: Mann wird abgewiesen
shot(T.waehl, T.emo, fixed(V(-20.5, 2.4, 9.5), V(-21.5, 2.3, 8.0), V(-26, 1.8, 0.5), 52, 48), TW);
shot(T.emo, T.fuss, faceCam(GUARDW, 2.6, 0.35, 0.1, 42, 36, 0.05), TW);
shot(T.fuss, T.bank, faceCam(FAN, 2.6, -0.4, 0.05, 42, 36, 0.0), TW);
// 3) Bank + Formular
shot(T.bank, T.unter, fixed(V(60.5, 1.8, 7.5), V(59.8, 1.7, 6.6), V(56.8, 1.5, 1.2), 48, 44), TW);
shot(T.unter, T.auto, (lt, t, d) => { const p = FORM.position; camSpline(lt, d, [p.clone().add(V(0.12, 0.05, 0.95)), p.clone().add(V(0.08, 0.03, 0.7))], [p.clone()], ease.sine, 42, 40); }, TW);
// 4) Auto
shot(T.auto, T.hinten, (lt, t, d) => { const x = CAR.position.x; camSpline(lt, d, [V(x + 6, 1.4, 12.5), V(x + 3.5, 1.5, 11.5)], [V(x + 0.2, 1.3, 6.6)], ease.sine, 48, 46); }, TW);
shot(T.hinten, T.schule, (lt, t, d) => { const x = CAR.position.x; camSpline(lt, d, [V(x - 0.6, 1.55, 11.2), V(x - 0.7, 1.55, 10.4)], [V(x - 0.85, 1.4, 6.8)], ease.sine, 36, 32); }, TW);
// 5) Männerschule
shot(T.schule, T.faecher, fixed(C3(3.6, 2.6, 3.8), C3(3.1, 2.4, 3.3), C3(-0.3, 0.8, -1.5), 56, 52), IN_);
shot(T.faecher, T.laecheln, fixed(C3(0.4, 1.9, -0.6), C3(0.3, 1.9, -1.0), C3(0, 1.9, -4.46), 50, 46), IN_);
shot(T.laecheln, T.papa, faceCam(ICH, 2.0, 0.0, 0.1, 42, 36, 0.05, 0.8), IN_);
// 6) Küche: Papa, Uhr, Pantoffeln, Frisur
shot(T.papa, T.sechs, fixed(K3(-2.4, 2.2, 2.2), K3(-2.1, 2.0, 2.0), K3(0.2, 0.9, 0.0), 54, 50), IN_);
shot(T.sechs, T.pant, fixed(K3(1.3, 1.5, 0.9), K3(1.5, 1.7, 0.5), K3(2.4, 1.9, -2.3), 50, 44), IN_);
shot(T.pant, T.frisur, fixed(K3(1.2, 0.35, 1.9), K3(1.4, 0.3, 1.75), K3(2.45, 0.08, 1.3), 46, 40), IN_);
shot(T.frisur, T.mama, faceCam(PAPA, 2.2, 0.0, 0.1, 42, 36, 0.05), IN_);
// 7) Mama kommt heim
shot(T.mama, T.frage, fixed(K3(-1.9, 1.9, 2.3), K3(-1.7, 1.85, 2.1), K3(1.4, 1.0, 0.8), 54, 50), IN_);
shot(T.frage, T.strahlt, faceCam(MAMA, 1.7, 0.2, 0.1, 62, 54, -0.1, 0.9), IN_);
shot(T.strahlt, T.kuchen, faceCam(PAPA, 2.7, -0.6, 0.1, 44, 38, 0.05), IN_);
shot(T.kuchen, T.ich, fixed(K3(-0.9, 1.6, -0.8), K3(-0.9, 1.45, -1.05), K3(-0.9, 1.1, -2.05), 48, 42), IN_);
// 8) Der Junge will Bürgermeister werden
shot(T.ich, T.buerger, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(0.9, 0.2, 1.6)), h.clone().add(V(0.6, 0.15, 1.2))], [V(-28, 8, -4)], ease.sine, 54, 50); }, TW);
shot(T.buerger, T.lachen, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [V(-23.4, 0.35, 6.2), V(-23.6, 0.3, 5.7)], [h.clone().add(V(0, 0.6, 0))], ease.sine, 62, 58); }, TW);
// 9) Alle lachen, Lehrerin
shot(T.lachen, T.lehrerin, fixed(C3(-3.6, 2.4, 3.6), C3(-3.0, 2.3, 3.1), C3(0, 0.9, -1.0), 56, 52), IN_);
shot(T.lehrerin, T.sammle, faceCam(LEHRERIN, 1.9, 0.3, 0.1, 42, 38, 0.05), IN_);
// 10) Unterschriften
shot(T.sammle, T.zehn, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(-1.6, 0.4, 3.2)), h.clone().add(V(-1.0, 0.3, 2.6))], [h.clone().add(V(0.6, -0.2, 0))], ease.sine, 50, 46); }, TW);
shot(T.zehn, T.rathaus, fixed(V(13.6, 2.4, 7.0), V(13.6, 2.2, 6.0), V(13.5, 1.2, 1.6), 50, 46), TW);
// 11) Regen vor dem Rathaus
shot(T.rathaus, T.regen, fixed(V(-19.5, 3.0, 10.5), V(-20.5, 2.6, 9.0), V(-25, 2.4, 1.5), 54, 50), { ...TW, rain: 1 });
shot(T.regen, T.volk, faceCam(ICH, 2.3, 0.25, 0.25, 44, 38, 0.15), { ...TW, rain: 1 });
// 12) Volksabstimmung
shot(T.volk, T.erste, fixed(V(-26, 2.0, 15), V(-26.5, 2.6, 13), V(-28, 6.5, 0), 56, 52), TW);
shot(T.erste, T.jeder, fixed(V(-27.5, 1.4, 8.5), V(-27.3, 1.5, 7.8), V(-28, 1.4, 3.6), 54, 50), TW);
shot(T.jeder, T.beteil, (lt, t, d) => camSpline(lt, d, [V(-18, 16, 18), V(-21, 12, 14)], [V(-28, 0, 4), V(-28, 0, 3)], ease.sine, 50, 46), TW);
shot(T.beteil, T.hemd, fixed(V(-36.5, 3.0, 9.0), V(-36.5, 3.0, 8.0), V(-36.5, 3.0, 0.36), 44, 40), TW);
// 13) Papa an der Urne
shot(T.hemd, T.gebuegelt, fixed(O3(-2.2, 1.9, 2.2), O3(-1.9, 1.8, 1.9), O3(0.3, 1.0, -0.6), 54, 50), IN_);
shot(T.gebuegelt, T.erg, faceCam(PAPA, 2.6, 0.0, 0.05, 44, 38, -0.1), IN_);
// 14) Ergebnis
shot(T.erg, T.dafuer, fixed(V(-36.5, 2.8, 7.5), V(-36.5, 2.9, 5.8), V(-36.5, 3.0, 0.36), 46, 40), TW);
shot(T.dafuer, T.abends, faceCam(ICH, 1.6, 0.0, 0.15, 46, 38, 0.1, 0.75), TW);
// 15) Abends: Papa erklärt
shot(T.abends, T.steuern, fixed(K3(1.7, 1.9, -1.7), K3(1.5, 1.8, -1.5), K3(-0.3, 1.0, 0.9), 56, 52), EVE);
shot(T.steuern, T.mittag, faceCam(PAPA, 2.3, 0.25, 0.1, 42, 36, 0.05), EVE);
shot(T.mittag, T.einzig, fixed(K3(1.5, 2.0, -1.2), K3(1.3, 1.9, -1.05), K3(-0.8, 1.2, 0.6), 44, 38), EVE);
// 16) Montag: Ich arbeite
shot(T.einzig, T.montag, fixed(O3(0.3, 2.0, 2.3), O3(0.3, 1.8, 1.9), O3(0.3, 1.2, -0.25), 58, 52), IN_);
shot(T.montag, T.frage2, faceCam(ICH, 2.0, 0.0, 0.12, 42, 36, 0.05, 0.85), IN_);
shot(T.frage2, DURATION + 1, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(0, 0.3, 2.3)), h.clone().add(V(0, 0.2, 1.6))], [h.clone().add(V(0, 0.05, 0))], ease.sine, 46, 40); }, IN_);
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
  for (const R of [CLASS, KIT, OFF]) R.children.forEach((o) => { if (o.isPointLight && o !== KSUN) o.intensity = 11; }); KSUN.intensity = 4;
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.volk, 0.3, 0.45, "#ffffff"); fl(T.dafuer, 0.2, 0.3, "#ff2040");
  if (IN(T.dafuer, T.dafuer + 0.5, t)) shakeCam(t, 0.01);
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.25; bloom.threshold = 0.9;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
