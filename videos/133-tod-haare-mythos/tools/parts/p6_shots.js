// =====================================================================
// Video 133 „Haare nach dem Tod“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [OPA, DU];
const OPAQ = new THREE.Matrix4().makeBasis(V(0, 0.51, -0.86), V(-1, 0, 0), V(0, 0.86, 0.51));
const SET = (k) => [4, 5, 6, 7].includes(k) ? "cell" : [9, 10, 11, 12].includes(k) ? "hand" : "cem";
const SC = { cem: CEM, cell: CELL, hand: HND };
const ENVS = { cem: { bg: "#0a0e1c", fog: "#141a30", fd: 0.035, sun: 1.1, sunC: "#a8b8ff", hemi: 0.45, sat: 1.1, warm: -0.05, vig: 0.55, r: 9, bloom: 0.45, thr: 0.8 },
  cell: { bg: "#1a0a14", fog: "#1a0a14", fd: 0.03, sun: 1.8, sunC: "#ffe0e8", hemi: 0.55, sat: 1.15, warm: 0.05, vig: 0.45, r: 9, bloom: 0.4, thr: 0.85 },
  hand: { bg: "#161a24", fog: "#161a24", fd: 0.03, sun: 2.4, sunC: "#ffffff", hemi: 0.6, sat: 1.1, warm: 0.05, vig: 0.45, r: 10 } };
const FLASH = [[T.falsch, "#ff6060", 0.45], [T.hoert, "#ff4a4a", 0.3]];
// Mythos-Wachstum (0 normal … 1 riesig), nach „falsch“ schnurrt alles zurück
const grow = (t) => clamp((t - 0.6) / (T.s2 - 0.6)) * (1 - smooth(T.falsch, T.falsch + 0.5, t));
function cast(t) {
  STAMP.visible = false;  // vor den Shots zurücksetzen (Shots blenden Stempel/Lupe ein, fx läuft danach)
  ALL.forEach((c) => (c.root.visible = false)); const k = segAt(t), set = SET(k);
  if (set === "cem") { const o = at(OPA, 1.15, -2.95, -1.2, 0); o.root.quaternion.setFromRotationMatrix(OPAQ);  // liegt auf dem Rücken, Kopf Richtung Kissen (−x), Gesicht leicht zur Kamera o.closed = 1; o.expr = "smile"; o.arms.forEach((a, i) => a.rotation.set(-0.5, 0, (i ? -1 : 1) * 0.1));
    const g = grow(t); OHAIR.forEach((h, i) => h.scale.set(1, 0.04 + g * (0.8 + 0.3 * Math.sin(i * 3.1)), 1)); OBEARD.forEach((h, i) => h.scale.set(1, 0.03 + g * (0.6 + 0.2 * Math.sin(i * 2.3)), 1)); NAILS.forEach((n) => n.scale.set(1, 0.05 + g * 1.4, 1));
    const d = at(DU, 2.6, 0, -0.2, -0.9); d.expr = "neutral"; d.arms[1].rotation.set(-0.4, 0, -0.15);
    if (k === 1) { d.expr = "shock"; d.arms[0].rotation.set(-2.6, 0, 0.5); d.neck.rotation.set(0.4, 0, 0); }
    if (k === 2 || k === 3 || k === 8) { d.expr = "fear"; d.neck.rotation.set(0.35, 0, 0); }
    if (k === 13) { d.expr = t > T.falsch + 0.4 ? "smile" : "shock"; d.neck.rotation.set(0.35, 0, 0); }
    if (k === 14) { d.root.rotation.y = -0.3; d.expr = "smile"; d.arms[0].rotation.set(-0.6, 0, 0.9); }
    if (k === 15) { d.root.rotation.y = -0.3; POSE.wave(d, t); } }
  ALL.forEach((c) => { c.blob.visible = c === DU && c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  const k = segAt(t), set = SET(k); RULER.visible = false;
  graveL.intensity = set === "cem" ? 1.0 : 0; cemL.intensity = set === "cem" ? 6 : 0; cellL.intensity = set === "cell" ? 12 : 0; hndL.intensity = set === "hand" ? 10 : 0;
  FOG.forEach((s, i) => { s.visible = set === "cem"; s.position.set(Math.sin(i * 2.3 + t * 0.1) * 9, 0.3 + (i % 3) * 0.3, -3 - (i % 6) * 1.5); });
  // Zellen: Blutfluss + Haarbau, ab „hört“ (Satz 6) alles still
  const alive = 1 - smooth(T.hoert, T.hoert + 0.8, t), flowT = k < 6 ? t : T.hoert + Math.min(t - T.hoert, 0.8) * 0.5;
  RBC.forEach((s, i) => { const u = ((flowT * 0.25 + i / RBC.length) % 1); s.position.set(CELL.x - 4.3 + u * 8.6, 0.7 + Math.sin(i * 2.1) * 0.25, CELL.z + 1.6 + Math.cos(i * 1.7) * 0.25); s.rotation.set(flowT + i, 0, 0.3); });
  O2.forEach((s, i) => { const u = ((flowT * 0.25 + i / O2.length + 0.03) % 1); s.position.set(CELL.x - 4.3 + u * 8.6, 0.95 + Math.sin(i * 2.1) * 0.25, CELL.z + 1.6 + Math.cos(i * 1.7) * 0.25); s.material.opacity = (k === 5 || k === 4 ? 0.9 : 0.6) * alive; });
  CELLS.forEach((s, i) => { const u = ((flowT * 0.3 + i / CELLS.length) % 1); s.position.set(CELL.x - 1.2 + Math.sin(i * 3) * 0.08, 1.0 + u * 1.8, CELL.z + 1.35); s.material.color.set(alive > 0.5 ? "#ffd0d8" : "#9a9aa4"); });
  HAIR1.scale.y = 0.6 + 0.25 * ((Math.min(t, T.hoert) - T.s4) * 0.15); HAIR1.position.y = 2.6 + HAIR1.scale.y * 0.5;
  const beat = alive * Math.pow(Math.max(0, Math.sin(t * 7)), 6); HEART.scale.setScalar(1 + 0.12 * beat); HEART.children.forEach((c) => c.material && c.material.color && c.material.color.set(alive > 0.5 ? "#e3262b" : "#8a5a5e")); ekgDraw(t, t > T.hoert);
  // Finger + Kinn: Haut trocknet und zieht sich zurück
  const dry = k >= 9 ? smooth(k === 9 ? T.trocknet : T.s9, (k === 9 ? T.trocknet : T.s9) + 1.6, t) : 0; skinM.color.set("#f0c0a0").lerp(new THREE.Color("#c8a890"), dry);
  const ret = k >= 11 ? smooth(T.s11 + 0.6, T.s11 + 2.2, t) : 0; TIP.scale.set(1 - 0.35 * ret, 1 - 0.08 * ret, 1 - 0.08 * ret); TIP.position.x = HND.x - 0.2 * ret; CUT.position.x = HND.x - 0.55 - 0.35 * ret; FING.scale.set(1 - 0.06 * ret, 1, 1 - 0.06 * ret);
  const low = k >= 10 ? smooth(T.s10 + 0.6, T.s10 + 2.2, t) : 0; CHIN.scale.y = 1 - 0.3 * low; CHIN.position.y = 0.7 * (1 - 0.3 * low);
}
// =====================================================================
// Shots
// =====================================================================
const GRV = () => LK(0.2, -2.85, -1.2);
// 0–3) Friedhof: Haare und Nägel wachsen im Grab (Querschnitt)
shot(0, T.s1, (lt, t, d) => camSpline(lt, d, [LK(-1.2, 0.8, 5.2), LK(-0.6, -1.4, 3.6), LK(0, -1.9, 2.9)], [LK(0, 0.6, -2), GRV()], ease.io, 50, 52));
shot(T.s1, T.s2, (lt, t, d) => { camSpline(lt, d, [LK(0.7, -1.9, 2.2), LK(0.3, -2.0, 1.8)], [LK(-0.15, -2.8, -1.2)], ease.sine, 52, 50); sg("waechst", t, T.nach1, 0.7, 0.8); });
shot(T.s2, T.s3, (lt, t, d) => camSpline(lt, d, [LK(0.4, -1.9, 3.0), LK(1.5, 1.2, 5.6), LK(1.8, 1.8, 6.4)], [GRV(), LK(0.8, 0.8, -2)], ease.io, 52, 56));
shot(T.s3, T.s4, (lt, t, d) => { orbit(lt, d, LK(1.0, -0.6, -1.2), 0.5, 0.1, 6.4, 5.8, 0.12, 52); sg("trick", t, T.trick, 0.7, 0.5); });
// 4–7) Zellen, Blut, Herz
shot(T.s4, T.s5, (lt, t, d) => { camSpline(lt, d, [LK(CELL.x - 3.2, 3.4, CELL.z + 6.4), LK(CELL.x - 1.9, 2.8, CELL.z + 5.2)], [LK(CELL.x - 1.2, 2.2, CELL.z + 1.2)], ease.io, 52, 50); sg("zellen", t, T.zellen, 0.7, 0.55); });
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [LK(CELL.x + 2.0, 1.6, CELL.z + 6.4), LK(CELL.x + 0.6, 1.3, CELL.z + 5.4)], [LK(CELL.x, 0.9, CELL.z + 1.6)], ease.io, 52, 50); sg("energie", t, T.energie, 0.7, 0.8); });
shot(T.s6, T.s7, (lt, t, d) => { camSpline(lt, d, [LK(CELL.x + 3.4, 4.4, CELL.z + 6.4), LK(CELL.x + 2.9, 4.1, CELL.z + 5.2)], [LK(CELL.x + 2.6, 4.0, CELL.z + 1.0)], ease.io, 50, 48); sg("herz", t, T.hoert, 0.7, 0.5); });
shot(T.s7, T.s8, (lt, t, d) => { orbit(lt, d, LK(CELL.x - 0.6, 2.0, CELL.z + 1.2), 0.3, -0.3, 7.2, 6.6, 0.15, 52); sg("null", t, T.millimeter - 0.4, 0.7, 0.6); });
// 8) zurück am Grab
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [LK(-1.4, -1.9, 2.8), LK(-0.8, -2.0, 2.4)], [GRV()], ease.io, 54, 52); sg("warum", t, T.warum, 0.7, 0.6); });
// 9–12) Finger + Kinn
shot(T.s9, T.s10, (lt, t, d) => { orbit(lt, d, LK(HND.x - 0.6, 1.8, HND.z), 0.6, 0.2, 6.0, 5.4, 0.25, 50); sg("trocken", t, T.trocknet, 0.7, 0.6); });
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [LK(HND.x + 2.4, 2.0, HND.z - 1.8), LK(HND.x + 1.8, 1.7, HND.z - 2.4)], [LK(HND.x, 1.0, HND.z - 6)], ease.io, 52, 50); sg("stoppeln", t, T.stoppeln, 0.7, 0.7); });
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [LK(HND.x + 0.8, 3.4, HND.z + 4.2), LK(HND.x + 0.4, 3.2, HND.z + 3.4)], [LK(HND.x - 0.3, 1.9, HND.z)], ease.io, 50, 48); sg("nagel", t, T.naegeln + 0.4, 0.7, 0.65); });
shot(T.s12, T.s13, (lt, t, d) => { orbit(lt, d, LK(HND.x - 0.2, 1.4, HND.z - 3), 1.2, 0.6, 9.0, 8.4, 0.25, 52); sg("geschrumpft", t, T.geschrumpft - 0.3, 0.7, 0.65); });
// 13–15) Urteil, Kommentare, Outro (endet wie der Anfang)
shot(T.s13, T.s14, (lt, t, d) => { camSpline(lt, d, [LK(1.4, -1.9, 3.0), LK(0.8, -2.0, 2.6)], [GRV()], ease.io, 54, 52); punch(t, T.falsch, 9); if (IN(T.falsch, T.falsch + 0.3, t)) shakeCam(t, 0.02); if (t > T.falsch) camSign(STAMP, 0, 0.62, 0.8, (t - T.falsch) / 0.25); });
shot(T.s14, T.s15, (lt, t, d) => camSpline(lt, d, [LK(3.6, 1.2, 3.4), LK(3.2, 1.1, 2.9)], [LK(2.4, 0.9, -0.3)], ease.sine, 50, 48));
shot(T.s15, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(3.2, 1.1, 2.9), LK(0.4, 1.0, 4.8), LK(-1.2, 0.8, 5.2)], [LK(2.4, 0.9, -0.3), LK(0, 0.6, -2)], ease.io, 48, 50));
