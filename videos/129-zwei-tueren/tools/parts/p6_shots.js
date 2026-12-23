// =====================================================================
// Video 129 „Zwei Türen“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, DU2, ALI, REF];
const SET = (k) => [2, 3, 7, 8].includes(k) ? "path" : [10, 14].includes(k) ? "ring" : [11, 15, 16, 17].includes(k) ? "zoo" : "hall";
const SC = { hall: HALL, path: V(PATH.x, 0, PATH.z - 3), ring: RING, zoo: ZOO };
const ENVS = { hall: { bg: "#0a0814", fog: "#0a0814", fd: 0.03, sun: 1.0, sunC: "#c8b8ff", hemi: 0.4, sat: 1.15, warm: 0.0, vig: 0.5, r: 7, bloom: 0.45, thr: 0.85 },
  path: { bg: "#140c08", fog: "#1a100a", fd: 0.035, sun: 1.2, sunC: "#ffb080", hemi: 0.35, sat: 1.15, warm: 0.1, vig: 0.5, r: 9, bloom: 0.6, thr: 0.75 },
  ring: { bg: "#06050a", fog: "#06050a", fd: 0.025, sun: 0.9, sunC: "#ffffff", hemi: 0.45, sat: 1.12, warm: 0.04, vig: 0.5, r: 8, bloom: 0.2, thr: 0.95 },
  zoo: { bg: "#f0d8a0", fog: "#f0d8a0", fd: 0.012, sun: 3.4, sunC: "#ffe0a0", hemi: 0.6, sat: 1.12, warm: 0.15, vig: 0.4, r: 12 } };
const FLASH = [[T.richtig, "#7aff9a", 0.18], [T.haut + 0.2, "#ffffff", 0.6], [T.keinen, "#ff6060", 0.4], [T.wiegt, "#ff8040", 0.3], [T.eins4, "#ffffff", 0.3], [T.eins12, "#ffffff", 0.3]];
const doorOpen = (k, t) => [k === 13 ? smooth(T.ali13, T.ali13 + 0.6, t) : 0, k === 6 ? smooth(T.richtig - 0.2, T.richtig + 0.5, t) : 0];   // links = Ali (Runde 2), rechts = Nägel (Runde 1)
const jab = (c, t, rate = 5, amp = 1) => { const a = Math.max(0, Math.sin(t * rate)), b = Math.max(0, Math.sin(t * rate + PI)); c.arms[0].rotation.set(-1.3 - 0.4 * a * amp, 0, 0.35 - 0.2 * a); c.arms[1].rotation.set(-1.3 - 0.4 * b * amp, 0, -0.35 + 0.2 * b); c.root.position.y += Math.abs(Math.sin(t * rate * 0.5)) * 0.03; };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); ALI.gloves.forEach((g) => (g.visible = true)); DU.gloves.forEach((g) => (g.visible = false)); const k = segAt(t), set = SET(k);
  if (set === "hall") { const d = at(DU, 0, 0, 0.4, PI); d.expr = "neutral";
    if (k === 0) { const u = walkTo(d, t, 0, T.welche, [V(0, 0, 3.2), V(0, 0, 1.6), V(0, 0, 0.4)], ease.out); if (u >= 1) { d.root.position.set(0, 0, 0.4); d.root.rotation.y = PI; } d.expr = "smile"; d.neck.rotation.y = Math.sin(t * 1.4) * 0.5 * smooth(T.welche, T.welche + 0.3, t); }
    if (k === 4 || k === 12) { d.neck.rotation.y = Math.sin(t * 5) * 0.6; d.expr = "fear"; d.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? -0.3 : 0.3)); }
    if (k === 5 || k === 6) { const u = smooth(T.richtig - 0.3, T.richtig + 0.3, t); d.neck.rotation.set(0, 0.0, 0); d.expr = t > T.richtig ? "laugh" : "squint"; if (t > T.richtig) d.arms.forEach((a, i) => a.rotation.set(-2.7 * backOut(clamp((t - T.richtig) / 0.3)), 0, i ? -0.4 : 0.4)); }
    if (k === 9) { d.expr = "fear"; d.neck.rotation.set(0.1, 0, 0); d.closed = 0.2; }
    if (k === 13) { d.expr = "squint"; d.arms[0].rotation.set(-1.6, 0, 0.6); }
    if (k === 18) { d.root.rotation.y = 0; d.expr = "smile"; d.arms[1].rotation.set(-1.6, 0, -0.3); }
    if (k === 19) { d.root.rotation.y = PI; d.expr = "shock"; d.neck.rotation.set(-0.2, 0, 0); d.arms.forEach((a, i) => a.rotation.set(-0.6, 0, i ? -0.7 : 0.7)); }
    if (k === 20) { d.root.rotation.y = 0; POSE.wave(d, t); } }
  if (set === "path") {
    if (k === 7) { const u = clamp((t - T.s7) / (T.s8 - T.s7)); const d = at(DU, PATH.x + 1.6, 0.18, PATH.z + 1.2 - u * 6.5, PI); walkPose(d, t * 5, 0.6); d.root.position.y = 0.34; d.expr = "smile"; d.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.9 : 0.9)); }
    if (k === 8) { const u = clamp((t - T.s8) / (T.s9 - T.s8)); const d = at(DU2, PATH.x - 1.6, 0.25, PATH.z + 1.0 - u * 5, PI); d.root.position.y = 0.25 + Math.abs(Math.sin(t * 9)) * 0.35; d.legs[0].rotation.x = Math.sin(t * 9) * 0.9; d.legs[1].rotation.x = -Math.sin(t * 9) * 0.9; d.arms.forEach((a, i) => a.rotation.set(-2.6 + Math.sin(t * 12 + i) * 0.4, 0, i ? -0.5 : 0.5)); d.expr = "fear"; d.talk = 0.4 + Math.sin(t * 20) * 0.2; } }
  if (set === "ring") { const y = RH + 0.06;
    const a = at(ALI, RING.x + 0.4, y, RING.z - 0.6, 0.1); a.expr = "smile"; jab(a, t, 6); a.neck.rotation.set(0.1, 0, 0);
    const d = at(DU, RING.x - 1.6, y, RING.z + 1.6, PI * 0.85); d.gloves.forEach((g) => (g.visible = true)); d.expr = "fear"; d.arms.forEach((q, i) => q.rotation.set(-2.2, 0, i ? -0.5 : 0.5)); d.root.position.x += Math.sin(t * 30) * 0.01;
    if (k === 14) { const tp = T.haut + 0.2; d.root.position.set(RING.x - 1.25, y, RING.z + 1.15); a.root.position.set(RING.x - 0.45, y, RING.z + 0.35); a.root.rotation.y = -0.785; if (t > tp - 0.3 && t < tp + 0.3) a.arms[1].rotation.set(-1.6 - 0.6 * Math.sin(clamp((t - tp + 0.3) / 0.6) * PI), 0, -0.1);
      if (t > tp) { const f = ease.out(clamp((t - tp) / 0.5)); d.root.rotation.x = -1.5 * f; d.root.position.y = y + 0.1 * f; d.root.position.z += 0.4 * f; d.expr = "shock"; d.closed = f; d.arms.forEach((q, i) => q.rotation.set(-2.8 * f, 0, (i ? -1 : 1) * 0.9 * f)); }
      if (t > T.schluss - 0.2) { const r = at(REF, RING.x - 2.0, y, RING.z + 0.1, 0.9); const u = pop(t, T.schluss - 0.2); r.root.position.x -= 0.6 * (1 - u); r.arms.forEach((q, i) => q.rotation.set(-1.6, 0, (i ? -1 : 1) * (0.4 + 0.9 * Math.abs(Math.sin(t * 6))))); r.expr = "angry"; r.talk = 0.3 + Math.sin(t * 14) * 0.15; } } }
  if (set === "zoo") { const d = at(DU, ZOO.x, 0, ZOO.z, 0); d.expr = "fear"; d.arms.forEach((q, i) => q.rotation.set(-0.4, 0, i ? -0.8 : 0.8)); d.root.position.x += Math.sin(t * 34) * 0.012; d.neck.rotation.y = Math.sin(t * 2.2) * 0.6;
    if (k === 17) { d.arms.forEach((q, i) => q.rotation.set(-2.9, 0, i ? -0.3 : 0.3)); d.expr = "shock"; } }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, c.root.position.y > 0.5 ? RH + 0.07 : 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  const k = segAt(t), set = SET(k);
  hallL.intensity = set === "hall" ? 14 : 0; pathL.forEach((l) => (l.intensity = set === "path" ? (l === pathL[0] ? 18 + Math.sin(t * 9) * 3 : 10) : 0)); ringL.intensity = set === "ring" ? 70 : 0;
  // Türen: Beschriftung je Runde, Öffnen, Licht
  const tex = k < 2 ? DTEX.q : k < 9 ? DTEX.r1 : DTEX.r2; const op = doorOpen(k, t);
  DOORS.forEach((D, i) => { if (D.d.material.map !== tex[i]) { D.d.material.map = tex[i]; D.d.material.needsUpdate = true; } D.piv.rotation.y = -1.7 * ease.out(op[i]); D.lamp.intensity = set === "hall" ? (op[i] * 10 + ((k === 4 || k === 12) ? 2 + 2 * Math.max(0, Math.sin(t * 8 + i * PI)) : 1)) : 0; });
  DOOR3.visible = set === "hall" && k >= 19; DOOR3.position.y = k >= 19 ? lerp(-2.6, 0, ease.out(clamp((t - T.drei19) / 0.8))) : -3;
  // Abstimmung
  VOTE.visible = false;
  if (k === 5 || k === 13) { const t0 = k === 5 ? T.meisten5 : T.meisten13; const u = ease.out(clamp((t - t0 - 0.2) / 0.9)); if (k === 5) voteDraw(0.35 * u, 0.65 * u, "🔥 Steine", "📌 Nägel", "#ff7a2a", "#8ab0ff", u >= 1 ? 1 : -1); else voteDraw(0.8 * u, 0.2 * u, "🥊 Ali", "🦁 Löwen", "#3a8aff", "#f2b020", u >= 1 ? 0 : -1);
    if (t > t0 - 0.1) camSign(VOTE, 0, -0.12, 0.88, (t - t0 + 0.1) / 0.3); }
  // Steine: Rauch
  SMOKE.forEach((s, i) => { const u = ((t * 0.5 + i / SMOKE.length) % 1); s.material.opacity = set === "path" ? 0.35 * Math.sin(u * PI) : 0; s.position.set(PATH.x - 1.6 + Math.sin(i * 2.3) * 0.8, 0.3 + u * 2.2, PATH.z + 1 - (i % 8) * 1.4); s.scale.setScalar(0.6 + u * 1.2); });
  if (k === 8) { STARS.forEach((s) => (s.visible = false)); }
  // Löwen
  LIONS.forEach((L, i) => { let a = t * 0.45 + i * PI, R = 3.4; if (k === 15) R = lerp(3.4, 2.6, clamp((t - T.s15) / (T.s16 - T.s15))); if (k >= 16) R = 2.4; const P = V(ZOO.x + Math.cos(a) * R, 0, ZOO.z + Math.sin(a) * R * 0.8 - 0.3); const dir = V(-Math.sin(a), 0, Math.cos(a) * 0.8);
    L.g.position.copy(P); L.g.rotation.y = Math.atan2(dir.x, dir.z); let mode = "walk"; if (k === 16 && i === 0 && t < T.schneller) { L.g.position.set(ZOO.x + 1.6, 0, ZOO.z + 1.6); L.g.rotation.y = -2.3; mode = t > T.wiegt - 0.2 ? "roar" : "stand"; } lionPose(L, t, mode, i); L.g.visible = set === "zoo"; });
  TIMER.visible = false;
  if (k === 14) { const tp = T.haut + 0.2; DU.root.updateMatrixWorld(true); starsAt(headW(DU).add(V(0, 0.3, 0)), t, tp + 0.3, 3.5, 0.35); } else if (k !== 8) STARS.forEach((s) => (s.visible = false));
}
// =====================================================================
// Shots
// =====================================================================
const DOORC = () => LK(0, 1.4, -2.8);
// 0) Hook: du läufst auf zwei Türen zu
shot(0, T.s1, (lt, t, d) => camSpline(lt, d, [LK(0, 1.9, 9.5), LK(0.3, 1.7, 7.0)], [LK(0, 1.2, -1.8)], ease.out, 56, 52));
shot(T.s1, T.s2, (lt, t, d) => { orbit(lt, d, LK(0, 1.3, -1.6), 0.2, -0.2, 7.6, 7, 0.08, 52); sg("q", t, T.eher, 0.4, 0.2); });
// 2–3) Steine / Nägel
shot(T.s2, T.s3, (lt, t, d) => { camSpline(lt, d, [LK(PATH.x - 0.6, 1.4, PATH.z + 3.2), LK(PATH.x - 1.0, 1.1, PATH.z + 0.6)], [LK(PATH.x - 1.6, 0.2, PATH.z - 3)], ease.io, 54, 50); sg("r1", t, T.s2, 0.7, 0.45); });
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [LK(PATH.x + 2.4, 1.2, PATH.z + 2.6), LK(PATH.x + 2.0, 0.8, PATH.z + 0.4)], [LK(PATH.x + 1.6, 0.25, PATH.z - 3)], ease.io, 54, 50));
// 4) Countdown
const countdown = (t, a, b, c, go) => { if (t > a) sg("n3", t, a, 0.45, 0.25); if (t > b) { SIGNS.n3.visible = false; sg("n2", t, b, 0.45, 0.25); } if (t > c) { SIGNS.n2.visible = false; sg("n1", t, c, 0.45, 0.25); } if (go != null && t > go) { SIGNS.n1.visible = false; sg("go", t, go, 0.45, 0.7); } };
shot(T.s4, T.s5, (lt, t, d) => { orbit(lt, d, LK(0, 1.2, -1.2), 0.35, -0.35, 6.6, 6.0, 0.12, 50); countdown(t, T.drei4, T.zwei4, T.eins4, T.entscheide); });
// 5–6) Abstimmung + richtig
shot(T.s5, T.s6, (lt, t, d) => camSpline(lt, d, [LK(0, 2.4, 5.6), LK(0, 2.2, 5.0)], [DOORC()], ease.sine, 54, 52));
shot(T.s6, T.s7, (lt, t, d) => { camSpline(lt, d, [LK(2.6, 1.7, 2.8), LK(2.0, 1.6, 2.2)], [LK(0.6, 1.2, -2.6)], ease.io, 52, 50); sg("richtig", t, T.richtig, 0.66, 0.5); });
// 7–8) Nägel laufen / Steine hüpfen
shot(T.s7, T.s8, (lt, t, d) => { const z = DU.root.position.z; look(LK(PATH.x + 4.4, 1.7, z + 3.4), LK(PATH.x + 1.6, 0.8, z), 50); sg("verteilt", t, T.verteilt, 0.66, 0.6); });
shot(T.s8, T.s9, (lt, t, d) => { const z = DU2.root.position.z; look(LK(PATH.x - 4.6, 1.7, z + 3.4), LK(PATH.x - 1.6, 0.8, z), 50); hand(t, 0.01); sg("brand", t, T.brand, 0.66, 0.6); });
// 9) Runde 2
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [LK(0, 1.5, 7.0), LK(0, 1.6, 5.4)], [DOORC()], ease.io, 54, 50); sg("r2", t, T.s9, 0.7, 0.45); if (t > T.heikel) { SIGNS.r2.visible = false; sg("heikel", t, T.heikel, 0.7, 0.45); } });
// 10) Ring mit Ali
shot(T.s10, T.s11, (lt, t, d) => { orbit(lt, d, LK(RING.x, RH + 1.0, RING.z), 0.9, 0.3, 7.5, 6.5, 0.2, 50); sg("ali", t, T.ali10, 0.7, 0.55); if (t > T.zeit10) { SIGNS.ali.visible = false; sg("prime", t, T.zeit10, 0.7, 0.6); } });
// 11) Löwengehege
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [LK(ZOO.x + 2, 2.4, ZOO.z + 9.5), LK(ZOO.x + 0.6, 2.0, ZOO.z + 7.5)], [LK(ZOO.x, 0.9, ZOO.z)], ease.io, 52, 50); sg("loewen", t, T.loewen, 0.7, 0.6); });
shot(T.s12, T.s13, (lt, t, d) => { orbit(lt, d, LK(0, 1.2, -1.2), -0.35, 0.35, 6.6, 6.0, 0.12, 50); countdown(t, T.drei12, T.zwei12, T.eins12, null); });
shot(T.s13, T.s14, (lt, t, d) => camSpline(lt, d, [LK(0, 2.4, 5.6), LK(0, 2.2, 5.0)], [DOORC()], ease.sine, 54, 52));
// 14) K.o. + Ringrichter
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [LK(RING.x + 2.6, RH + 2.4, RING.z + 6.4), LK(RING.x + 1.8, RH + 2.4, RING.z + 6.4)], [LK(RING.x - 1.2, RH + 0.5, RING.z + 1.1)], ease.io, 54, 52); punch(t, T.haut + 0.2, 5); if (IN(T.haut + 0.2, T.haut + 0.5, t)) shakeCam(t, 0.03); sg("ko", t, T.schluss, 0.7, 0.65); });
// 15–17) Löwen
shot(T.s15, T.s16, (lt, t, d) => { orbit(lt, d, LK(ZOO.x, 0.9, ZOO.z), -0.6, -0.2, 7, 6, 0.25, 50); sg("kein", t, T.keinen, 0.7, 0.6); });
shot(T.s16, T.s17, (lt, t, d) => { if (t < T.schneller) camSpline(t - T.s16, T.schneller - T.s16, [LK(ZOO.x + 4.6, 1.6, ZOO.z + 6.4), LK(ZOO.x + 4.2, 1.5, ZOO.z + 5.6)], [LK(ZOO.x + 1.0, 1.0, ZOO.z + 0.8)], ease.out, 52, 48); else orbit(t - T.schneller, T.s17 - T.schneller, LK(ZOO.x, 0.9, ZOO.z), 0.3, 0.8, 6.5, 6, 0.2, 52);
  if (IN(T.wiegt - 0.2, T.wiegt + 0.6, t)) shakeCam(t, 0.012); sg("kg", t, T.wiegt + 0.4, 0.7, 0.5); if (t > T.schneller) { SIGNS.kg.visible = false; sg("schnell", t, T.schneller, 0.7, 0.65); } });
shot(T.s17, T.s18, (lt, t, d) => { orbit(lt, d, LK(ZOO.x, 1.0, ZOO.z), 1.2, 1.7, 7.5, 7, 0.35, 52); TIMER.visible = true; camSign(TIMER, 0, 0.6, 0.6, (t - T.s17) / 0.3); });
// 18–20) Halle
shot(T.s18, T.s19, (lt, t, d) => camSpline(lt, d, [LK(0.4, 1.3, 4.0), LK(0.2, 1.2, 3.4)], [LK(0, 0.9, 0.4)], ease.sine, 50, 48));
shot(T.s19, T.s20, (lt, t, d) => { camSpline(lt, d, [LK(0, 1.5, 6.4), LK(0, 1.4, 4.8)], [LK(0, 1.2, -3.0)], ease.io, 54, 50); sg("t3", t, T.heftiger, 0.7, 0.5); });
shot(T.s20, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(0.6, 1.4, 4.2), LK(1.6, 2.6, 5.6)], [LK(0, 0.9, 0.4)], ease.io, 52, 58));
