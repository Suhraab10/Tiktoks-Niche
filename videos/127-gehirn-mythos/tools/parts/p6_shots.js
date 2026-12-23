// =====================================================================
// Video 127 „10 % Gehirn“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, KUMPEL];
const SET = (k) => [0, 1, 18, 19, 20].includes(k) ? "room" : [10, 11, 12].includes(k) ? "energy" : "lab";
const SC = { room: V(0, 0, 0), lab: LAB, energy: EN };
const ENVS = { room: { bg: "#2a1e18", fog: "#3a2a20", fd: 0.02, sun: 2.4, sunC: "#ffb070", hemi: 0.55, sat: 1.12, warm: 0.14, vig: 0.42, r: 7 },
  lab: { bg: "#060a16", fog: "#060a16", fd: 0.03, sun: 0.9, sunC: "#a8c8ff", hemi: 0.3, sat: 1.15, warm: -0.08, vig: 0.55, r: 8, bloom: 0.55, thr: 0.8, rim: 2.0 },
  energy: { bg: "#f8d8c0", fog: "#f8d8c0", fd: 0.02, sun: 3.0, sunC: "#fff0d8", hemi: 0.6, sat: 1.1, warm: 0.06, vig: 0.38, r: 8 } };
const FLASH = [[T.zehn0, "#ffffff", 0.3], [T.hand, "#7af0ff", 0.25], [T.durch + 0.1, "#ff6060", 0.45], [T.hundert, "#7aff9a", 0.3]];
const CENTER = V(-0.4, 0, 0.6);
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); const k = segAt(t), set = SET(k);
  if (set === "room") {
    const kp = at(KUMPEL, CENTER.x, 0, CENTER.z, 0.25); kp.expr = "smile";
    const du = sit(DU, 0.3, -3.45, 0); du.root.position.y = 0.66 - 0.8 * du.sc; du.arms.forEach((a) => a.rotation.set(-0.8, 0, 0)); du.neck.rotation.set(0, -0.35, 0); du.expr = "neutral";
    if (k === 0 || (k === 19 && t > T.sagt + 0.4)) { const u = pop(t, k === 0 ? T.s0 : T.sagt + 0.4); kp.arms[1].rotation.set(-2.9 * u, 0, -0.6); kp.arms[0].rotation.set(-0.4, 0, 0.6 * u); kp.expr = "laugh"; kp.talk = speaking("B", t) ? 0.25 + Math.abs(Math.sin(t * 12)) * 0.4 : 0.3; kp.neck.rotation.set(-0.15, 0, 0.1); kp.root.position.y += 0.05 * Math.abs(Math.sin(t * 6)); }
    if (k === 1) { du.expr = "squint"; du.closed = 0.45; du.neck.rotation.set(-0.2, -0.35 + Math.sin(t * 1.3) * 0.2, 0); if (t > T.tiktok && t < T.kumpel) POSE.phoneLook(du, t); if (t > T.kumpel) { kp.expr = "smile"; POSE.pockets(kp); kp.neck.rotation.set(-0.1, 0, 0.12); } }
    if (k === 18) { du.neck.rotation.set(0, 0, 0); du.expr = "smile"; du.arms[1].rotation.set(-1.6, 0, -0.3); kp.neck.rotation.set(0, -0.5, 0); POSE.pockets(kp); }
    if (k === 19) { du.expr = t > T.sagt + 0.4 ? "angry" : "squint"; if (t > T.sagt + 0.6) { du.arms[1].rotation.set(-2.6, 0, -0.9); du.neck.rotation.set(0.35, -0.35, 0); du.closed = 0.8; } }
    if (k === 20) { POSE.wave(du, t); POSE.wave(kp, t + 1); du.neck.rotation.set(0, 0, 0); }
  }
  if (set === "energy") { const d = at(DU, EN.x - 0.2, 0, EN.z + 1.4, 0); d.expr = k === 12 ? "squint" : "smile"; if (k === 10) POSE.point(d, t), d.expr = "smile", d.neck.rotation.set(-0.2, -0.5, 0); if (k === 11) { d.arms[1].rotation.set(-2.5, 0, 0.3); d.neck.rotation.set(-0.2, 0.5, 0); d.expr = "shock"; } if (k === 12) { d.neck.rotation.y = Math.sin(t * 9) * 0.35; d.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? -0.6 : 0.6)); } }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
const reg = (key, t, t0, t1 = 99, a = 1) => { const u = smooth(t0, t0 + 0.3, t) * (1 - smooth(t1, t1 + 0.4, t)); PATCH[key].material.opacity = Math.max(PATCH[key].material.opacity, Math.min(1, u * a * 1.3 * (0.8 + 0.2 * Math.sin(t * 7)))); PATCH[key].scale.setScalar(0.7 + 0.3 * u); };
function fx(t) {
  const k = segAt(t), set = SET(k);
  STAMP.visible = false; labL.intensity = set === "lab" ? 25 : 0; enL.intensity = set === "energy" ? 30 : 0; TV.material.emissiveIntensity = set === "room" ? 1.2 : 0;
  BR.g.rotation.y = -PI / 2 + t * 0.25; BR.g.position.y = 2.4 + Math.sin(t * 1.2) * 0.06; BR.mat.emissive.set("#000000"); BR.g.position.x = LAB.x;
  for (const key in PATCH) { PATCH[key].material.opacity = 0; PATCH[key].material.color.set("#7af0ff"); }
  if (k === 5) reg("hand", t, T.hand); if (k === 6) { reg("musik", t, T.musik); reg("musik2", t, T.musik); } if (k === 7) { reg("sehen", t, T.hier7); reg("sprache", t, T.hier7 + 0.6); }
  if (k === 8) for (const [i, key] of Object.keys(REG).entries()) reg(key, t, T.s8 + i * 0.14, 99, 0.9);
  if (k === 9) { for (const [i, key] of Object.keys(REG).entries()) reg(key, t, T.s9 + 0.3 + i * 0.2, 99, 0.45 + 0.3 * Math.sin(t * 2 + i)); }
  if (k === 16) for (const [i, key] of Object.keys(REG).entries()) { const ph = (t * 1.6 + i * 0.63) % (Object.keys(REG).length * 0.63 / 1.6 * 1.6); reg(key, t, T.s16 - 1, 99, Math.max(0, Math.sin(t * 3.2 + i * 1.1)) * 0.9); }
  if (k === 17) { const u = smooth(T.feuern, T.krampf, t); for (const key in PATCH) { PATCH[key].material.color.set("#ff4a3a"); PATCH[key].material.opacity = u * 0.8; PATCH[key].scale.setScalar(1.0); } BR.mat.emissive.set("#ff2a1a").multiplyScalar(0.35 * u); BR.g.position.x = LAB.x + Math.sin(t * 50) * 0.02 * u; }
  if (k === 15 && t > T.durch) { BR.mat.emissive.set("#ff2a1a").multiplyScalar(0.12); }
  HURT.material.opacity = k === 13 && t > T.verletzt ? 0.6 + 0.4 * Math.sin(t * 10) : 0;
  MOON.visible = k === 9; MEM.forEach((b, i) => { const u = clamp((t - T.sortiert - i * 0.12) / 0.9); b.visible = k === 9 && t > T.s9 + 0.2; const a = i * 0.45 + t * 1.2, R = lerp(3.2, 0.2, ease.in(u)); b.position.set(LAB.x + Math.cos(a) * R, 2.4 + Math.sin(i * 1.7) * 1.2 * (1 - u), LAB.z + Math.sin(a) * R); b.rotation.set(t + i, t * 1.3, 0); b.scale.setScalar(1 - u * 0.9); });
  BOOKS.forEach((b, i) => { const u = pop(t, T.mythos14 + i * 0.1, 0.5); b.visible = k === 14; const a = i * 0.785 + t * 0.6; b.position.set(LAB.x + Math.cos(a) * 3.0, 2.0 + Math.sin(t * 1.5 + i) * 0.5, LAB.z + Math.sin(a) * 3.0); b.rotation.set(0, -a + PI / 2, Math.sin(t + i) * 0.2); b.scale.setScalar(Math.max(0.001, u)); });
  // Energie: Waage + Akku
  const tilt = k === 10 ? lerp(0, -0.32, ease.out(clamp((t - T.zwei) / 0.6))) : -0.32; BEAM.rotation.z = tilt + Math.sin(t * 2) * 0.01; PANS.forEach((p) => (p.rotation.z = -BEAM.rotation.z));
  CELLS.forEach((c, i) => { c.visible = set === "energy"; const on = !(k === 11 && i < 2 && t > T.zwanzig) || Math.sin(t * 8) > 0; c.material.color.set(i < 2 ? "#ff6ad8" : "#5aff8a").multiplyScalar(on ? 1.4 : 0.3); });
  ZAP.forEach((g, i) => { const on = k >= 11 && set === "energy" && t > T.zwanzig; const u = ((t * 0.9 + i / 6) % 1); SBR.g.updateMatrixWorld(true); const A = V(BATT.position.x, 0.8, BATT.position.z), B = SBR.g.getWorldPosition(V(0, 0, 0)); g.position.lerpVectors(A, B, u); g.position.y += Math.sin(u * PI) * 1.4; g.material.opacity = on ? Math.sin(u * PI) : 0; });
  SBR.mat.emissive.set(k >= 11 && t > T.zwanzig ? "#ff6ad8" : "#000000").multiplyScalar(0.3);
}
// =====================================================================
// Shots
// =====================================================================
const BRC = () => LK(LAB.x, 2.4, LAB.z);
// 0) Hook: Kumpel ruft es, Kamera schießt auf ihn zu
shot(0, T.s1, (lt, t, d) => { camSpline(lt, d, [LK(1.8, 1.6, 4.4), LK(0.6, 1.2, 3.0)], [LK(CENTER.x, 1.0, CENTER.z)], ease.out, 54, 50); punch(t, T.zehn0, 8); sg("hundert0", t, T.zehn0, 0.64, 0.4); });
// 1) Du verdrehst die Augen auf dem Sofa
shot(T.s1, T.s2, (lt, t, d) => { if (t < T.kumpel) camSpline(t - T.s1, T.kumpel - T.s1, [LK(2.4, 1.5, 0.8), LK(2.0, 1.4, 0.4)], [LK(0.3, 0.8, -3.45)], ease.sine, 50, 46); else orbit(t - T.kumpel, T.s2 - T.kumpel, LK(CENTER.x, 0.95, CENTER.z), 0.6, 0.35, 3.0, 2.7, 0.15, 50); });
// 2) Frage: Kamera fährt im dunklen Labor auf das Gehirn zu
shot(T.s2, T.s3, (lt, t, d) => camSpline(lt, d, [LK(LAB.x + 6, 4.5, LAB.z + 9), LK(LAB.x + 3, 3.4, LAB.z + 6)], [BRC()], ease.io, 54, 50));
shot(T.s3, T.s4, (lt, t, d) => { orbit(lt, d, BRC(), 0.6, -0.2, 10.1, 9.3, 0.12, 50); sg("check", t, T.check, 0.66, 0.6); });
shot(T.s4, T.s5, (lt, t, d) => { orbit(lt, d, BRC(), -0.4, 0.3, 8.1, 7.1, 0.3, 48); sg("scan", t, T.scan, 0.66, 0.55); });
shot(T.s5, T.s6, (lt, t, d) => { orbit(lt, d, BRC(), 0.2, 0.6, 7.1, 6.5, 0.45, 48); sg("hand", t, T.hand, 0.66, 0.5); });
shot(T.s6, T.s7, (lt, t, d) => { orbit(lt, d, BRC(), 1.4, 1.1, 7.1, 6.5, 0.12, 48); sg("musik", t, T.musik, 0.66, 0.5); });
shot(T.s7, T.s8, (lt, t, d) => { orbit(lt, d, BRC(), 2.6, 2.2, 7.1, 6.5, 0.2, 48); sg("lesen", t, T.satz, 0.66, 0.5); });
shot(T.s8, T.s9, (lt, t, d) => { orbit(lt, d, BRC(), -0.6, 0.6, 10.1, 8.5, 0.35, 52); sg("alles", t, T.alles, 0.66, 0.6); });
shot(T.s9, T.s10, (lt, t, d) => { orbit(lt, d, BRC(), 0.8, 0.2, 10.8, 9.6, 0.25, 52); sg("schlaf", t, T.sortiert, 0.66, 0.6); });
// 10–12) Energie-Studio
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [LK(EN.x - 1.4, 2.0, EN.z + 9.5), LK(EN.x - 2.0, 2.1, EN.z + 8.4)], [LK(EN.x - 2.0, 1.6, EN.z)], ease.io, 54, 52); sg("zwei", t, T.zwei, 0.66, 0.6); });
shot(T.s11, T.s12, (lt, t, d) => { orbit(lt, d, LK(EN.x + 0.3, 1.8, EN.z), 0.4, 0.1, 7.5, 7, 0.15, 54); sg("zwanzig", t, T.zwanzig, 0.66, 0.6); });
shot(T.s12, T.s13, (lt, t, d) => { orbit(lt, d, LK(EN.x - 0.2, 1.0, EN.z + 1.4), -0.3, 0.1, 3.4, 3.0, 0.15, 50); sg("teuer", t, T.bezahlen, 0.66, 0.6); });
// 13–17) Labor
shot(T.s13, T.s14, (lt, t, d) => { orbit(lt, d, BRC(), 1.0, 1.5, 7.4, 6.5, 0.35, 48); sg("jede", t, T.merkst, 0.66, 0.6); });
shot(T.s14, T.s15, (lt, t, d) => { orbit(lt, d, BRC(), 0, 0.9, 12.4, 10.8, 0.25, 54); sg("ratgeber", t, T.zitaten, 0.66, 0.7); });
shot(T.s15, T.s16, (lt, t, d) => { orbit(lt, d, BRC(), 0.2, 0.0, 9.3, 8.7, 0.15, 50); punch(t, T.durch + 0.1, 10); if (IN(T.durch + 0.1, T.durch + 0.4, t)) shakeCam(t, 0.03); if (t > T.durch + 0.1) camSign(STAMP, 0, 0.62, 0.8, (t - T.durch - 0.1) / 0.25); });
shot(T.s16, T.s17, (lt, t, d) => { orbit(lt, d, BRC(), -0.8, -0.2, 9.3, 8.1, 0.3, 50); sg("hundert", t, T.hundert, 0.66, 0.4); if (t > T.gleichzeitig) { SIGNS.hundert.visible = false; sg("nicht", t, T.gleichzeitig, 0.66, 0.6); } });
shot(T.s17, T.s18, (lt, t, d) => { orbit(lt, d, BRC(), 0.4, 0.7, 8.5, 7.4, 0.2, 50); sg("krampf", t, T.krampf, 0.66, 0.6); });
// 18–20) Wohnzimmer
shot(T.s18, T.s19, (lt, t, d) => camSpline(lt, d, [LK(1.9, 1.5, 0.9), LK(1.6, 1.4, 0.5)], [LK(0.3, 0.8, -3.45)], ease.sine, 50, 46));
shot(T.s19, T.s20, (lt, t, d) => camSpline(lt, d, [LK(2.2, 1.5, 2.4), LK(1.6, 1.4, 1.6)], [LK(-0.1, 0.9, -1.4)], ease.io, 54, 52));
shot(T.s20, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(1.4, 1.4, 3.4), LK(2.4, 2.6, 4.4)], [LK(-0.1, 0.8, -1.0)], ease.io, 52, 58));
