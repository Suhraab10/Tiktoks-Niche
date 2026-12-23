// =====================================================================
// Video 128 „Goldfisch-Mythos“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, BRUDER];
const SET = (k) => [0, 1, 12, 13, 17, 18, 19].includes(k) ? "room" : [14, 15, 16].includes(k) ? "big" : "aq";
const SC = { room: V(0, 0, 0), aq: AQ, big: BIG };
const ENVS = { room: { bg: "#2a1e18", fog: "#3a2a20", fd: 0.02, sun: 2.4, sunC: "#ffb070", hemi: 0.55, sat: 1.12, warm: 0.14, vig: 0.42, r: 7 },
  aq: { bg: "#18222e", fog: "#18222e", fd: 0.03, sun: 2.2, sunC: "#dff0ff", hemi: 0.55, sat: 1.15, warm: 0.0, vig: 0.45, r: 8, bloom: 0.4, thr: 0.85 },
  big: { bg: "#1a6aa8", fog: "#2a7ab8", fd: 0.035, sun: 2.4, sunC: "#cfefff", hemi: 0.7, sat: 1.15, warm: -0.05, vig: 0.45, r: 14, bloom: 0.45, thr: 0.8 } };
const FLASH = [[T.durch + 0.1, "#ff6060", 0.45], [T.tor, "#ffffff", 0.35]];
function cast(t) {
  STAMP.visible = false;  // vor den Shots zurücksetzen (Shots blenden den Stempel ein, fx läuft danach)
  ALL.forEach((c) => (c.root.visible = false)); const k = segAt(t), set = SET(k); if (set !== "room") return;
  const b = at(BRUDER, BOWLP.x - 0.15, 0, BOWLP.z + 0.75, PI * 0.95); b.expr = "smile"; b.neck.rotation.set(0.15, 0, 0);
  const d = at(DU, BOWLP.x + 1.0, 0, BOWLP.z + 1.1, -2.3); d.expr = "squint"; d.neck.rotation.set(0.05, 0.2, 0);
  if (k === 0) { const u = pop(t, T.s0 + 0.2); b.arms[1].rotation.set(-1.9 * u, 0, -0.3); b.talk = speaking("B", t) ? 0.25 + Math.abs(Math.sin(t * 12)) * 0.4 : 0; b.expr = "laugh"; b.neck.rotation.set(-0.1, 0.4, 0); b.root.rotation.y = -0.35; b.root.position.x -= 0.55; }
  if (k === 1) { b.arms[0].rotation.set(-1.4, 0, 0.3); b.neck.rotation.set(0.35, 0, 0); if (t > T.oder) { d.root.rotation.y = 0.3; d.expr = "squint"; d.arms[1].rotation.set(-2.0, 0, -0.5); d.neck.rotation.set(-0.1, 0.4, 0.15); } }
  if (k === 12 || k === 13) { d.expr = k === 13 ? "angry" : "squint"; b.expr = k === 13 ? "fear" : "neutral"; b.neck.rotation.set(0.3, 0, 0); if (k === 13) { d.arms[1].rotation.set(-1.8, 0, -0.3); } }
  if (k === 17) { d.root.rotation.y = -0.6; d.neck.rotation.set(0, 0.4, 0); d.expr = "smile"; d.arms[1].rotation.set(-1.6, 0, -0.3); }
  if (k === 18) { b.expr = "shock"; b.neck.rotation.set(0.25, 0, 0); b.arms.forEach((a, i) => a.rotation.set(-1.2, 0, i ? -0.4 : 0.4)); }
  if (k === 19) { POSE.wave(d, t); POSE.wave(b, t + 1); }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
const wander = (i, t) => V(AQ.x + Math.sin(t * 0.35 + i * 1.7) * 2.2, 2.6 + Math.sin(t * 0.5 + i * 2.3) * 0.8, AQ.z + Math.sin(t * 0.27 + i * 0.9) * 1.0);
const rush = (k, t) => k === 5 ? smooth(T.ton5 + 1.0, T.ton5 + 1.8, t) : k === 6 ? smooth(T.tagen + 0.1, T.tagen + 0.8, t) : k === 7 ? smooth(T.immer - 0.3, T.immer + 0.4, t) : k === 8 ? smooth(T.uhrzeit, T.uhrzeit + 0.6, t) : 0;
function fx(t) {
  const k = segAt(t), set = SET(k); CLOCKS.visible = false;
  aqL.intensity = set === "aq" ? 30 : 0; bigL.intensity = set === "big" ? 40 : 0;
  // kleines Glas
  { const P = BOWLP.clone().add(V(Math.sin(t * 1.3) * 0.08, 0.17 + Math.sin(t * 2) * 0.02, Math.cos(t * 1.3) * 0.08)); swim(BFISH, t, P, V(Math.cos(t * 1.3), 0, -Math.sin(t * 1.3))); }
  BOWLW.material.color.set(k === 13 && t > T.giftig - 0.3 ? "#6a8a2a" : "#5ab8e8"); BOWLW.material.opacity = k === 13 && t > T.giftig - 0.3 ? 0.6 : 0.35;
  // Forschungsbecken: Fische
  const ru = rush(k, t);
  FISHES.forEach((F, i) => { const w = wander(i, t), w2 = wander(i, t + 0.05); const tgt = FEED.clone().add(V(Math.sin(i * 2.1) * 0.35, -0.3 - (i % 2) * 0.25, Math.cos(i * 1.3) * 0.35)); const P = w.clone().lerp(tgt, ru); const dir = ru > 0.5 ? V(0, 0, 1).applyAxisAngle(V(0, 1, 0), i * 1.57 + t) : w2.sub(w);
    if (k === 9 && i === 0) { const u = clamp((t - T.reifen) / 1.6); const a = lerp(-1.2, 1.2, ease.io(u)); P.set(AQ.x + a * 1.8, 2.6 + Math.sin(u * PI) * 0.0, AQ.z); dir.set(1, 0, 0); }
    if (k === 10 && i === 0) { const u = clamp((t - T.ball + 0.6) / 1.4); P.set(lerp(AQ.x - 0.8, AQ.x + 1.6, ease.io(u)), 1.55, AQ.z); dir.set(1, 0, 0); }
    swim(F, t + i, P, dir, i); });
  RINGS.forEach((r, i) => { let t0 = null; if (k === 5) t0 = T.ton5; if (k === 6) t0 = T.tagen; if (k === 7) t0 = T.tonan; const u = t0 == null ? -1 : (t - t0 - i * 0.18) / 1.2; r.visible = u > 0 && u < 1; if (!r.visible) return; r.position.set(SPK.position.x + 0.4 + u * 1.6, SPK.position.y + 0.1, SPK.position.z); r.scale.setScalar(0.2 + u * 1.4); r.material.opacity = 1 - u; });
  PELLETS.forEach((p, i) => { const t0 = T.ton5 + 0.8 + i * 0.05; const u = t - t0; p.visible = k === 5 && u > 0; p.position.set(FEED.x + Math.sin(i * 2.4) * 0.3, Math.max(1.4, FEED.y + 0.3 - u * 0.9 - (i % 3) * 0.1), FEED.z + Math.cos(i * 1.7) * 0.3); });
  HOOP.visible = k === 9; GOAL.visible = BALL.visible = k === 10;
  { const u = clamp((t - T.tor + 0.25) / 0.6); BALL.position.set(lerp(AQ.x + 0.95, AQ.x + 2.4, ease.out(u)), 1.51, AQ.z); BALL.rotation.z = -u * 8; if (t < T.tor - 0.25) BALL.position.x = AQ.x + 0.95; }
  if (k === 8) { CLOCKS.visible = true; CLOCKS.position.set(AQ.x - 1.6, 4.6, AQ.z + 1.8); CLOCKS.quaternion.copy(camera.quaternion); CLOCKS.scale.setScalar(pop(t, T.uhrzeit - 0.3)); }
  // Großes Becken
  BIGF.forEach((F, i) => { const a = t * 0.25 + i * 1.05, R = 3 + (i % 3) * 1.2; const P = V(BIG.x + Math.cos(a) * R, 2.2 + Math.sin(t * 0.6 + i) * 0.8, BIG.z + Math.sin(a) * R * 0.6); if (k === 14 && i === 0) { P.set(BIG.x, 2.4, BIG.z + 2.5); } swim(F, t + i, P, k === 14 && i === 0 ? V(1, 0, 0) : V(-Math.sin(a), 0, Math.cos(a) * 0.6), i); });
  RULER.visible = k === 14; RULER.position.set(BIG.x, 1.55, BIG.z + 2.5); RULER.scale.setScalar(pop(t, T.zentimeter - 0.3));
}
// =====================================================================
// Shots
// =====================================================================
const BWC = () => LK(BOWLP.x, 0.65, BOWLP.z); const AQC = () => LK(AQ.x, 2.5, AQ.z);
shot(0, T.s1, (lt, t, d) => { camSpline(lt, d, [LK(BOWLP.x - 1.5, 1.2, BOWLP.z + 3.5), LK(BOWLP.x - 1.2, 1.0, BOWLP.z + 3.0)], [LK(BOWLP.x - 0.4, 0.75, BOWLP.z + 0.5)], ease.out, 54, 50); sg("drei", t, T.drei0, 0.66, 0.6); });
shot(T.s1, T.s2, (lt, t, d) => { if (t < T.oder) camSpline(t - T.s1, T.oder - T.s1, [LK(BOWLP.x - 0.85, 0.88, BOWLP.z - 0.25), LK(BOWLP.x - 0.7, 0.84, BOWLP.z - 0.2)], [LK(BOWLP.x, 0.68, BOWLP.z)], ease.sine, 46, 42); else camSpline(t - T.oder, T.s2 - T.oder, [LK(BOWLP.x + 1.6, 1.1, BOWLP.z + 3.9), LK(BOWLP.x + 1.4, 1.05, BOWLP.z + 3.5)], [LK(BOWLP.x + 1.0, 0.85, BOWLP.z + 1.1)], ease.out, 48, 46); });
shot(T.s2, T.s3, (lt, t, d) => camSpline(lt, d, [LK(AQ.x + 5, 4.5, AQ.z + 11), LK(AQ.x + 2.5, 3.4, AQ.z + 8.5)], [AQC()], ease.io, 54, 50));
shot(T.s3, T.s4, (lt, t, d) => { orbit(lt, d, AQC(), 0.4, -0.2, 7.6, 6.8, 0.1, 50); sg("check", t, T.check, 0.66, 0.6); });
shot(T.s4, T.s5, (lt, t, d) => orbit(lt, d, AQC(), -0.5, -0.1, 7.2, 6.4, 0.15, 50));
shot(T.s5, T.s6, (lt, t, d) => { orbit(lt, d, LK(AQ.x - 0.5, 2.4, AQ.z), -0.3, 0.2, 7.2, 6.6, 0.12, 50); sg("ton", t, T.ton5, 0.66, 0.6); });
shot(T.s6, T.s7, (lt, t, d) => { orbit(lt, d, LK(AQ.x + 1.2, 2.6, AQ.z), 0.5, 0.2, 6.0, 5.4, 0.15, 50); sg("tage", t, T.tagen - 0.3, 0.66, 0.6); });
shot(T.s7, T.s8, (lt, t, d) => { orbit(lt, d, AQC(), -0.2, 0.3, 7.2, 6.4, 0.12, 50); sg("wochen", t, T.pause, 0.66, 0.6); if (t > T.immer) { SIGNS.wochen.visible = false; sg("immer", t, T.immer, 0.66, 0.6); } });
shot(T.s8, T.s9, (lt, t, d) => { orbit(lt, d, AQC(), 0.6, 0.3, 6.8, 6.2, 0.2, 50); sg("uhr", t, T.uhrzeit, 0.66, 0.6); });
shot(T.s9, T.s10, (lt, t, d) => { orbit(lt, d, LK(AQ.x, 2.6, AQ.z), 0.15, -0.15, 5.2, 4.6, 0.05, 48); sg("reifen", t, T.reifen, 0.66, 0.6); });
shot(T.s10, T.s11, (lt, t, d) => { orbit(lt, d, LK(AQ.x + 1.2, 1.7, AQ.z), -0.2, 0.15, 4.8, 4.3, 0.1, 48); punch(t, T.tor, 8); sg("tor", t, T.tor, 0.66, 0.45); });
shot(T.s11, T.s12, (lt, t, d) => { orbit(lt, d, AQC(), 0.8, -0.4, 8.0, 7.2, 0.18, 52); sg("monate", t, T.monate, 0.66, 0.7); });
shot(T.s12, T.s13, (lt, t, d) => camSpline(lt, d, [LK(BOWLP.x - 0.95, 0.92, BOWLP.z - 0.3), LK(BOWLP.x - 0.75, 0.85, BOWLP.z - 0.22)], [LK(BOWLP.x, 0.68, BOWLP.z)], ease.io, 48, 44));
shot(T.s13, T.s14, (lt, t, d) => { orbit(lt, d, LK(BOWLP.x + 0.3, 0.8, BOWLP.z + 0.7), -1.7, -1.4, 3.8, 3.4, 0.18, 50); sg("tier", t, T.tier, 0.66, 0.6); if (t > T.giftig - 0.3) { SIGNS.tier.visible = false; sg("gift", t, T.giftig - 0.3, 0.66, 0.6); } });
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [LK(BIG.x + 1.0, 2.6, BIG.z + 7.5), LK(BIG.x + 0.4, 2.5, BIG.z + 6.2)], [LK(BIG.x, 2.2, BIG.z + 2.5)], ease.io, 50, 46); sg("jahre", t, T.jahre, 0.66, 0.6); });
shot(T.s15, T.s16, (lt, t, d) => { orbit(lt, d, LK(BIG.x, 2.2, BIG.z), 0, 1.0, 11, 10, 0.18, 56); sg("freunde", t, T.pflanzen, 0.66, 0.7); });
shot(T.s16, T.s17, (lt, t, d) => { orbit(lt, d, LK(BIG.x, 2.4, BIG.z), 1.2, 1.4, 9, 8.5, 0.12, 52); punch(t, T.durch + 0.1, 10); if (IN(T.durch + 0.1, T.durch + 0.4, t)) shakeCam(t, 0.03); if (t > T.durch + 0.1) camSign(STAMP, 0, 0.62, 0.8, (t - T.durch - 0.1) / 0.25); });
shot(T.s17, T.s18, (lt, t, d) => camSpline(lt, d, [LK(BOWLP.x - 0.4, 1.3, BOWLP.z + 3.6), LK(BOWLP.x - 0.2, 1.2, BOWLP.z + 3.1)], [LK(BOWLP.x + 0.8, 0.85, BOWLP.z + 1.1)], ease.sine, 50, 48));
shot(T.s18, T.s19, (lt, t, d) => { if (t < T.erinnert) camSpline(t - T.s18, T.erinnert - T.s18, [LK(BOWLP.x + 0.6, 0.8, BOWLP.z - 0.55), LK(BOWLP.x + 0.45, 0.76, BOWLP.z - 0.45)], [LK(BOWLP.x, 0.7, BOWLP.z)], ease.sine, 44, 40); else orbit(t - T.erinnert, T.s19 - T.erinnert, LK(BOWLP.x, 0.7, BOWLP.z), 2.4, 2.6, 0.75, 0.6, 0.05, 42); });
shot(T.s19, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(BOWLP.x + 1.2, 1.4, BOWLP.z + 3.2), LK(BOWLP.x + 2.0, 2.4, BOWLP.z + 4.4)], [LK(BOWLP.x + 0.4, 0.8, BOWLP.z + 0.8)], ease.io, 52, 56));
