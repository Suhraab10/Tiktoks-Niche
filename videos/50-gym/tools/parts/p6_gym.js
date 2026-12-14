// =====================================================================
// Video 50 „Keiner geht ins Gym“ – Figuren, Kamera, Rendern (reine Funktion von t)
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
const inHall = (t) => t >= T.leer && t < T.cut;
const giga = (t) => IN(T.giga1, T.abo, t) || IN(T.giga2, T.frage, t);
const press = (t) => (IN(T.huss, T.hussE + 0.1, t) ? 0.5 + 0.5 * Math.cos((t - T.huss) * Math.PI * 2 / 0.42) : 0.5 + 0.5 * Math.cos(t * 3.6));
function lieOnBench(b, t) { show(b); const p = G3(0, 0.75, 0.75); b.root.position.copy(p); b.root.rotation.set(-Math.PI / 2, 0, 0);
  b.legs.forEach((l) => l.rotation.set(1.45, 0, 0)); const k = press(t); b.arms.forEach((a, i) => { a.rotation.set(-Math.PI / 2, 0, i ? -0.12 : 0.12); a.scale.set(1, 0.55 + 0.45 * k, 1); });
  BAR.visible = true; BAR.position.set(0, 2.0, 1.02 * (0.55 + 0.45 * k) + 0.06); b.expr = "angry"; }
const flex = (c) => c.arms.forEach((a, i) => a.rotation.set(-0.15, 0, i ? 2.25 : -2.25));
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; c.arms.forEach((a) => a.scale.set(1, 1, 1)); }); TEARS.forEach((d) => (d.visible = false));
  [FORM, NEWS, CLIP, PROTEST, PILE, CNTM, RAIN, CAR, BALLOT].forEach((o) => (o.visible = false));
  BAR.visible = false; BAG.visible = false; WAMAS.forEach((w) => (w.visible = false)); CHINS.forEach((j) => (j.visible = giga(t)));
  if (!inHall(t)) {
    // Sofa-Stadt: alle sitzen mit Döner, leere NPC-Gesichter
    SOFAS.forEach((s, i) => { const ry = s.g.rotation.y; const c = sitAt(s.c, s.g.position.x, seatY(s.c, SEAT), s.g.position.z + Math.cos(ry) * 0.12, ry);
      c.neck.rotation.x = 0.22; c.arms[1].rotation.set(-1.35 - 0.35 * Math.max(0, Math.sin(t * 2.1 + i)), 0, -0.1); c.closed = 0.45; c.expr = "neutral"; });
    const bk = sitAt(BAECKER, BAEP.x, seatY(BAECKER, SEAT), BAEP.z - 0.12, Math.PI); bk.expr = "smile"; bk.arms[1].rotation.set(-1.9 - 0.4 * Math.max(0, Math.sin(t * 3)), 0, -0.25); bk.closed = 0.3;
    const na = sitAt(NACHBAR, NACP.x, seatY(NACHBAR, SEAT) - 0.05, NACP.z - 0.05, Math.PI); na.expr = "neutral"; na.closed = 0.6; na.neck.rotation.set(0.35, 0.2, 0.1); na.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -0.4 : 0.4));
    const b = ICH; BAG.visible = true;
    if (t < T.ich) { walkTo(b, V(-9, 0, ICHP.z), V(2, 0, ICHP.z), 0, T.baeck + 1.0, t, 7); b.expr = "smile"; }
    else if (t < T.leer) { at(b, 22, 0.5, 1.6, 0); b.expr = t > T.fuenf ? "laugh" : "smile"; b.arms[1].rotation.set(-2.9, 0, -0.35); b.neck.rotation.x = -0.12; }
    else { at(b, 2, 0, ICHP.z, 0.3); b.expr = "smile"; }   // Loop-Drohne
    b.talk = talkWho(t, "N");
  } else {
    BELTS.forEach((bx, i) => bx.forEach((q, j) => q.position.set(0, 0.55, ((t * 0.8 + j * 1.07 + i * 0.4) % 3.2) - 1.6)));
    const b = ICH; let ichOn = true;
    const kb = KOLOSS; at(kb, GX, UGY, -6, 0); kb.root.visible = false; kb.expr = "neutral"; kb.neck.rotation.y = Math.sin(t * 0.7) * 0.1;
    if (t < T.moment) {
      lieOnBench(b, t); if (t < T.huss) b.expr = "smile";
      if (t >= T.bub - 0.3) { const u = smooth(T.bub - 0.3, T.bub + 0.9, t); at(kb, GX, UGY, lerp(-4.6, -2.3, u), 0); kb.root.rotation.x = lerp(0, 0.42, u); b.expr = "fear";
        if (t > T.gew) { kb.root.rotation.x = 0.1; kb.root.position.z = -2.1; kb.arms[1].rotation.set(-2.1 - 0.2 * Math.sin(t * 2), 0, 0.1); } }
    } else if (t < T.auf) {
      at(b, GX + 1.0, UGY, 0.9, 0); face(b, GX - 0.9, -1.0); b.expr = "fear"; at(kb, GX - 0.9, UGY, -1.0, 0); face(kb, GX + 1.0, 0.9);
      if (t > T.inv) { b.expr = "squint"; kb.arms[1].rotation.set(-1.0, 0, 0.1); }
      if (t > T.drei) { kb.expr = "neutral"; kb.neck.rotation.x = -0.1; }
      if (t > T.giga1) { at(b, GX + 1.0, UGY, 3, 0); at(kb, GX - 1.2, UGY, 3, 0); flex(b); flex(kb); b.expr = "angry"; kb.expr = "neutral"; b.closed = 0.35; BUCKET.visible = false; }
      if (t >= T.abo) { resetPose(b); at(b, GX + 1.0, UGY, 3, 0); const u = smooth(T.abo, T.abo + 0.5, t); b.expr = "smile"; b.closed = 0; b.arms[1].rotation.set(-1.55 * u, 0, -0.15); b.neck.rotation.set(-0.05, 0, 0.08 * Math.sin(t * 3)); }
    } else if (t < T.chef) {
      at(kb, GX - 3, UGY, -9, 0.4); kb.arms[1].rotation.set(-1.2, 0, 0.1);
      if (t < T.kartons) { at(b, GX + 1.2, UGY, 2.8, 0); face(b, GX - 6, -7); b.expr = "squint"; b.neck.rotation.x = 0.15; }
      else if (t < T.lauf) { at(b, GX + 1.2, UGY, 2.8, 0); face(b, GX + 1.8, 1.4); b.expr = "fear"; b.neck.rotation.x = 0.45; }
      else if (t < T.schrei) { at(b, GX + 4, UGY, -1.0, Math.PI); b.expr = "fear"; ichOn = t > T.trainer; }
      else { at(b, GX + 4, UGY, -1.0, 0); b.expr = "shock"; b.arms.forEach((a, i) => a.rotation.set(-2.9, 0, i ? -0.5 : 0.5)); }
      const ch = at(CHEF, GX + 12.5, UGY, -3.5, -0.2); ch.expr = "smile"; ch.arms[1].rotation.set(-0.3, 0, 0);
    } else if (t < T.frage) {
      const ch = at(CHEF, GX + 3, UGY, -1.6, 0); ch.expr = "smile"; ch.arms[1].rotation.set(-1.25, 0, -0.1); ch.arms[0].rotation.set(-1.05 - 0.15 * Math.max(0, Math.sin(t * 9)), 0, 0.35);
      at(b, GX + 3, UGY, 0.2, Math.PI); b.expr = "shock";
      if (t >= T.k94) { const u = clamp((t - T.k94) / (T.ehrlich - T.k94)); at(kb, GX + lerp(-5, -1.5, u), UGY, -4.5, Math.PI / 2); walkPose(kb, t * 4, 0.6, 0); kb.arms.forEach((a, i) => a.rotation.set(-3.0, 0, i ? -0.25 : 0.25)); BUCKET.visible = false;
        WAMAS.forEach((w, i) => { w.visible = true; if (!w.parent) TOWN.add(w); w.position.copy(headW(kb)).add(V(0, 0.75 + i * 0.86, 0)); w.rotation.y = i * 0.2; }); kb.expr = "smile"; }
      if (t >= T.ehrlich) { at(b, GX + 3, UGY, 0.2, 0); b.expr = t > T.ehrlich + 0.75 ? "laugh" : "shock"; if (t > T.ehrlich + 0.6) b.arms[1].rotation.set(0, 0, 2.0); }
      if (t >= T.giga2) { at(b, GX + 1.0, UGY, 3, 0); at(kb, GX - 1.2, UGY, 3, 0); flex(b); flex(kb); b.expr = "angry"; kb.expr = "neutral"; b.closed = 0.35; BUCKET.visible = false; CHEF.root.visible = false; }
    } else {
      ichOn = false; const u = smooth(T.frage, T.cut, t); at(kb, GX, UGY, lerp(0, 1.25, u), 0); kb.root.rotation.x = 0.18 * u; kb.expr = "smile";
    }
    if (!ichOn) b.root.visible = false;
    if (!(t >= T.k94 && t < T.giga2) && !giga(t)) BUCKET.visible = true;
    b.talk = talkWho(t, "N"); kb.talk = talkWho(t, "K"); CHEF.talk = talkWho(t, "C");
  }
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
const TW = { town: 1 }, DAWN = { town: 1, dawn: 1 }, HL = { hall: 1 }, GG = { hall: 1, giga: 1 };
const DRONE = (lt, t, d) => camSpline(lt, d, [V(-46, 24, 8), V(-26, 14, 8.5), V(-10, 6.5, 9.0)], [V(-20, 0, 7), V(-8, 0, 6), V(ICH.root.position.x, 1.0, ICHP.z)], ease.io, 60, 50);
const top = (c) => () => headW(c).add(V(0, 0.1, 0));
// 1) Drohne über die Sofa-Stadt → Push-in auf mich mit Sporttasche
shot(0, T.ausser, DRONE, TW);
shot(T.ausser, T.baeck, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [V(-10, 6.5, 9.0), h.clone().add(V(0.6, 0.9, 4.2)), h.clone().add(V(0.9, 0.1, 2.1))], [h.clone().add(V(0, -0.15, 0))], ease.io, 50, 44); }, TW);
// 2) Bäcker → Nachbar (Wischschwenks), Wurzeln
shot(T.baeck, T.nach, whip(V(-5.4, 1.5, 11.0), V(-5.9, 1.4, 11.7), () => headW(ICH), top(BAECKER), 44, 40), TW);
shot(T.nach, T.hat, whip(V(8.4, 1.5, 11.0), V(8.9, 1.4, 11.7), top(BAECKER), top(NACHBAR), 44, 40), TW);
shot(T.hat, T.ich, fixed(V(11.2, 0.45, 11.6), V(10.7, 0.55, 12.1), V(9.5, 0.75, 13.7), 50, 44), TW);
// 3) Heldenshot vor dem Gym, Sonnenaufgang – dann Crash-Zoom auf 05:00
shot(T.ich, T.fuenf, fixed(V(22.5, 0.25, 4.6), V(22.3, 0.2, 4.1), V(22, 5.0, 0.6), 66, 62), DAWN);
shot(T.fuenf, T.leer, fixed(V(22.0, 2.4, 7.0), V(22.0, 3.5, 3.4), V(22, 3.62, 0.14), 46, 30, ease.out), DAWN);
// 4) Leere Halle – Dolly, dann Orbit beim Bankdrücken, dann HUSS ganz nah
shot(T.leer, T.halle, fixed(G3(-9, 6.5, 15), G3(-5.5, 4.2, 9), G3(0, 0.6, 0), 56, 50), HL);
shot(T.halle, T.huss, (lt, t, d) => { const a = 0.5 + ease.sine(clamp(lt / d)) * 1.4; camera.position.copy(G3(Math.sin(a) * 3.3, 1.7, Math.cos(a) * 3.3)); camera.up.set(0, 1, 0); camera.lookAt(G3(0, 0.8, -0.1)); camera.fov = 50; camera.updateProjectionMatrix(); }, HL);
shot(T.huss, T.bub, (lt, t, d) => { const h = headW(ICH); const u = ease.sine(clamp(lt / d)); camera.position.copy(h.clone().add(V(0.05, lerp(1.35, 1.15, u), 0.2))); camera.up.set(0, 0, -1); camera.lookAt(h.clone().add(V(0, 0, 0.25))); camera.fov = 52; camera.updateProjectionMatrix(); shakeCam(t, IN(T.huss, T.hussE, t) ? 0.006 : 0); }, HL);
// 4b) Koloss taucht von unten auf, verdeckt das Licht
shot(T.bub, T.gew, fixed(G3(0.2, 0.98, -0.45), G3(0.2, 0.92, -0.3), G3(0, 6, -3.4), 62, 58), HL);
shot(T.gew, T.moment, (lt, t, d) => { const h = headW(KOLOSS); camSpline(lt, d, [G3(1.9, 1.1, 1.9), G3(1.6, 1.0, 1.5)], [h.clone().add(V(0, -0.5, 0))], ease.sine, 50, 46); }, HL);
// 5) „Moment…“ – Handheld nah, dann weit raus: allein in der Riesenhalle
shot(T.moment, T.inv, (lt, t, d) => { faceCam(ICH, 2.1, 0.35, 0.1, 46, 42)(lt, t, d); hand(t, 0.03); }, HL);
shot(T.inv, T.drei, fixed(G3(2.6, 1.9, 3.6), G3(9, 7.8, 17), G3(0, 1.0, -0.2), 48, 58), HL);
// 6) Weisheit – langsamer Push-in, Bild wird schwarz-weiß; dann Gigachad-Edit (3 Schnitte auf den Beat)
shot(T.drei, T.giga1, (lt, t, d) => { const h = headW(KOLOSS); camSpline(lt, d, [h.clone().add(V(1.3, -1.0, 2.6)), h.clone().add(V(0.7, -0.75, 1.5))], [h.clone().add(V(0, 0.05, 0))], ease.sine, 46, 38); }, { hall: 1, bw: 1 });
const gigaCuts = (t0, t1, alt) => { const L = (t1 - t0) / 3;
  shot(t0, t0 + L, fixed(G3(alt ? 0.5 : -0.5, 1.2, 9.8), G3(alt ? 0.3 : -0.3, 1.1, 9.0), G3(-0.35, 2.0, 3), 56, 52), GG);
  shot(t0 + L, t0 + 2 * L, (lt, t, d) => { const h = headW(KOLOSS); const a = (alt ? -0.5 : -1.1) - lt * 0.5; camera.position.copy(h.clone().add(V(Math.sin(a) * 1.6, -0.45, Math.cos(a) * 1.6))); camera.up.set(0, 1, 0); camera.lookAt(h.clone().add(V(0, -0.2, 0))); camera.fov = 44; camera.updateProjectionMatrix(); }, GG);
  shot(t0 + 2 * L, t1, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(alt ? -1.4 : 1.4, -0.6, 1.0)), h.clone().add(V(alt ? -1.1 : 1.1, -0.55, 0.8))], [h.clone().add(V(0, -0.15, 0))], ease.sine, 46, 40); }, GG); };
gigaCuts(T.giga1, T.abo, false);
// 4. Wand: Bild friert ein, ich dreh mich zur Kamera – Abo + Like
shot(T.abo, T.warb, (lt, t, d) => faceCam(ICH, 2.3, 0, 0.15, 46, 42, 0.05)(lt, t, d), { hall: 1, freeze: 1 });
// 7) Moment… Kartons?! – Über die Schulter, dann Crash-Zoom aufs Etikett
shot(T.auf, T.kartons, fixed(G3(2.9, 2.2, 5.4), G3(2.5, 2.1, 4.9), G3(-4, 0.9, -6), 50, 46), HL);
shot(T.kartons, T.lauf, (lt, t, d) => { const u = ease.out(clamp(lt / 0.35)); camera.position.copy(G3(3.6, 1.7, 4.8).lerp(G3(2.55, 0.5, 2.25), u)); camera.up.set(0, 1, 0); camera.lookAt(G3(2.2, 0.24, 1.25)); camera.fov = lerp(50, 30, u); camera.updateProjectionMatrix(); shakeCam(t, 0.004 * (1 - u)); }, HL);
// 8) Laufbänder = Förderbänder, Trainer-Weste – Handheld-Schwenks
shot(T.lauf, T.trainer, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); camera.position.copy(G3(lerp(4.5, 10.5, u), 1.9, -1.6)); camera.up.set(0, 1, 0); camera.lookAt(G3(lerp(6, 11.5, u), 0.5, -6)); camera.fov = 50; camera.updateProjectionMatrix(); hand(t, 0.05); }, HL);
shot(T.trainer, T.schrei, (lt, t, d) => { whip(G3(12.1, 1.15, -1.3), G3(12.2, 1.1, -1.7), () => G3(11.5, 0.5, -6), () => G3(12.5, 0.98, -3.5), 46, 40)(lt, t, d); hand(t, 0.025); }, HL);
// 9) DAS IST GAR KEIN GYM?! – Gesicht, starker Shake
shot(T.schrei, T.chef, (lt, t, d) => { faceCam(ICH, 1.15, 0, 0.05, 44, 34, 0, 0.7)(lt, t, d); shakeCam(t, 0.035); }, HL);
// 10) Chef zählt Geld (über die Schulter) → Wischschwenk zum Koloss mit Waschmaschinen
shot(T.chef, T.beitrag, fixed(G3(3.55, 1.5, 1.55), G3(3.45, 1.45, 1.2), G3(3, 1.2, -1.6), 46, 42), HL);
shot(T.beitrag, T.k94, faceCam(CHEF, 1.7, 0.25, 0.1, 44, 38), HL);
shot(T.k94, T.ehrlich, whip(G3(2.2, 1.7, 1.6), G3(1.6, 1.6, 1.8), () => headW(CHEF), () => headW(KOLOSS).add(V(0, 1.2, 0)), 54, 56), HL);
// 11) Bizeps, Kamera fährt in die Untersicht → zweiter Gigachad-Edit
shot(T.ehrlich, T.giga2, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(0.3, 0.1, 1.8)), h.clone().add(V(0.4, -0.85, 1.35))], [h.clone().add(V(0.1, -0.15, 0))], ease.sine, 46, 50); }, HL);
gigaCuts(T.giga2, T.frage, true);
// 12) Koloss beugt sich in die Kamera, bis nur noch Brustmuskel zu sehen ist → harter Schnitt zum Anfang
shot(T.frage, T.cut, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); camera.position.copy(G3(0, lerp(2.25, 1.95, u), 2.75)); camera.up.set(0, 1, 0); camera.lookAt(G3(0, lerp(2.45, 1.85, u), 0)); camera.fov = lerp(50, 46, u); camera.updateProjectionMatrix(); }, HL);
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
  if (s.bw) { g.sat.value = lerp(1.0, 0.0, smooth(s.s, s.e, t)); g.vig.value = 0.45; }
  if (s.freeze) { g.sat.value = 0.25; g.vig.value = 0.5; }
  if (s.giga) { g.sat.value = 0; g.vig.value = 0.65; g.dark.value = 0.04; g.grain.value = 0.03; } else g.grain.value = 0.012;
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  for (const [a, b] of [[T.giga1, T.auf], [T.giga2, T.frage]]) for (let k = 0; k < 3; k++) fl(a + k * (b - a) / 3, 0.12, 0.55, "#ffffff");
  fl(T.kartons, 0.15, 0.4, "#ffffff"); fl(T.abo, 0.2, 0.5, "#ffffff"); fl(T.warb, 0.2, 0.5, "#ffffff"); fl(T.schrei, 0.2, 0.45, "#ff2040"); fl(T.cut, 0.12, 0.6, "#ffffff");
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = s.giga ? 0.45 : 0.25; bloom.threshold = 0.9;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
