// =====================================================================
// Video 132 „Nasse Haare“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, MAMA, BIG, ...P];
const SET = (k) => [3, 4, 5, 10].includes(k) ? "nose" : k === 6 ? "ant" : [8, 9].includes(k) ? "exp" : "home";
const SC = { home: HOME, nose: NOSE, ant: ANT, exp: EXP };
const ENVS = { home: { bg: "#2a2018", fog: "#3a2a20", fd: 0.015, sun: 2.2, sunC: "#cfe0ff", hemi: 0.6, sat: 1.12, warm: 0.1, vig: 0.42, r: 9 },
  nose: { bg: "#0e1a26", fog: "#0e1a26", fd: 0.03, sun: 2.0, sunC: "#e0f0ff", hemi: 0.55, sat: 1.15, warm: 0.0, vig: 0.45, r: 9, bloom: 0.4, thr: 0.85 },
  ant: { bg: "#bcd8f0", fog: "#dceaf8", fd: 0.01, sun: 3.0, sunC: "#ffffff", hemi: 0.8, sat: 1.1, warm: -0.05, vig: 0.35, r: 14 },
  exp: { bg: "#dce4ec", fog: "#dce4ec", fd: 0.015, sun: 2.4, sunC: "#ffffff", hemi: 0.75, sat: 1.08, warm: 0.0, vig: 0.38, r: 9 } };
const FLASH = [[T.halb, "#ffb040", 0.45], [T.viren4, "#7aff6a", 0.25]];
const DUP = V(0.3, 0, -1.0), MAP = V(-1.3, 0, 0.3);
function cast(t) {
  STAMP.visible = false;  // vor den Shots zurücksetzen (Shots blenden den Stempel ein, fx läuft danach)
  ALL.forEach((c) => (c.root.visible = false)); const k = segAt(t), set = SET(k); TOWEL.visible = false;
  if (set === "home" && k !== 11) { const d = at(DU, DUP.x, 0, DUP.z, PI * 0.82); TOWEL.visible = true; d.expr = "smile"; const m = at(MAMA, MAP.x, 0, MAP.z, Math.atan2(DUP.x - MAP.x, DUP.z - MAP.z)); m.expr = "angry";
    if (k === 0) { const u = clamp((t - 0.2) / 1.6); d.root.position.z = DUP.z - 0.5 * ease.out(u); walkPose(d, t * 8, 1 - u); m.arms[1].rotation.set(-2.4, 0, -0.2 + 0.25 * Math.sin(t * 10)); }
    if (k === 1 || k === 2) { d.root.rotation.y = lerp(PI * 0.82, -0.9, smooth(T.s1, T.s1 + 0.4, t)); d.expr = "squint"; m.arms[1].rotation.set(-2.4, 0, -0.2 + 0.25 * Math.sin(t * 10)); m.arms[0].rotation.set(-0.3, 0, 0.9); m.talk = k === 1 ? 0.2 + Math.abs(Math.sin(t * 13)) * 0.3 : 0; }
    if (k === 7) { d.root.rotation.y = -0.9; d.expr = "squint"; m.expr = "smile"; m.arms.forEach((a, i) => a.rotation.set(-1.3, 0, (i ? -1 : 1) * 0.9)); m.neck.rotation.set(-0.15, 0, 0); }
    if (k === 12) { d.root.rotation.y = -0.6; d.expr = "shock"; m.expr = "smile"; }
    if (k === 13) { d.root.rotation.y = 0.2; d.expr = "smile"; d.arms.forEach((a, i) => a.rotation.set(-0.6, 0, (i ? -1 : 1) * 0.9)); m.expr = "neutral"; }
    if (k === 14) { d.root.rotation.y = 0.2; POSE.wave(d, t); m.expr = "smile"; } }
  if (k === 11) P.slice(0, 5).forEach((c, i) => { sit(c, 8.6 + i * 0.7, -1.45, 0); c.expr = i === 2 ? "fear" : "smile"; c.root.position.y += 0.0; c.neck.rotation.set(0, Math.sin(t * 1.5 + i) * 0.25, 0); c.arms.forEach((a, j) => a.rotation.set(-0.6, 0, (j ? -1 : 1) * 0.1)); });
  if (set === "nose") { const b = at(BIG, NOSE.x, 0, NOSE.z, 0); b.expr = k === 10 ? "squint" : k === 5 ? "smile" : "neutral"; b.neck.rotation.set(-0.05, 0, 0); if (k === 5) b.arms[1].rotation.set(-2.6, 0, -0.3); }
  if (set === "ant") P.slice(0, 3).forEach((c, i) => { const p = at(c, ANT.x - 1.2 + i * 1.2, 0, ANT.z + 0.6, 0.15 - i * 0.15); p.expr = "smile"; if (t > T.neue + 0.6 && i === 1) { const s = Math.max(0, Math.sin((t - T.neue) * 5)); p.expr = s > 0.6 ? "shock" : "squint"; p.neck.rotation.set(-0.3 + 0.6 * s, 0, 0); } });
  if (set === "exp") P.forEach((c, i) => { const x = EXP.x - 3.75 + i * 1.5; sit(c, x, EXP.z - 1.25, 0); c.arms.forEach((a, j) => a.rotation.set(-0.5, 0, (j ? -1 : 1) * 0.1)); c.expr = i < 3 ? "fear" : "neutral"; if (i < 3) { c.legs.forEach((l) => (l.rotation.x = -0.9)); c.root.position.x += Math.sin(t * 30 + i) * 0.006; }
    if (k === 9 && (i === 1 || i === 4 && t > T.zehnte)) { const s = Math.max(0, Math.sin((t - T.s9) * 4 + i)); c.expr = s > 0.7 ? "shock" : "squint"; c.neck.rotation.set(-0.3 + 0.6 * s, 0, 0); c.arms[1].rotation.set(-2.2, 0, -0.4); } });
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  const k = segAt(t), set = SET(k);
  homeL.forEach((l) => (l.intensity = set === "home" ? 11 : 0)); noseL.intensity = set === "nose" ? 7 : 0; antL.intensity = set === "ant" ? 6 : 0; expL.intensity = set === "exp" ? 8 : 0;
  SNOW.forEach((s, i) => { const u = ((t * 0.12 + i * 0.137) % 1); s.visible = set === "home" || set === "ant"; const C = set === "ant" ? ANT : V(0, 0, -6); s.position.set(C.x + Math.sin(i * 7.1) * 7 + Math.sin(t * 0.8 + i) * 0.2, 4.5 - u * 4.5, C.z + Math.cos(i * 3.3) * 4); });
  // Tropfen aus den nassen Haaren
  const wet = set === "home" && k !== 11, hd = wet ? headW(DU) : null; DRIPS.forEach((s, i) => { s.visible = wet; if (!wet) return; const u = ((t * 1.3 + i * 0.37) % 1); s.position.set(hd.x + Math.sin(i * 2.7) * 0.22, hd.y + 0.15 - u * 1.4, hd.z + Math.cos(i * 1.9) * 0.2); });
  // Viren
  VIR.forEach((v) => (v.visible = false)); DEF.forEach((d) => (d.visible = false));
  if (set === "nose") { const nz = BIG.neck.localToWorld(V(0, HC - 0.06, HR + 0.08));
    VIR.slice(0, 10).forEach((v, i) => { let vis = k !== 5 || t < T.kein5 + 0.3; const ph = t * 0.6 + i * 0.63; let p = V(nz.x + Math.sin(ph) * (1.6 + (i % 3) * 0.5), nz.y + Math.cos(ph * 1.3) * 1.2, nz.z + 1.2 + Math.cos(ph) * 0.8);
      if (k === 4 || k === 10) { const t0 = (k === 4 ? T.nase4 - 0.6 : T.langsamer) + i * 0.18; const u = clamp((t - t0) / 0.8); p.lerp(nz, ease.io(u)); if (u >= 1) vis = false; }
      if (k === 5) { const u = clamp((t - T.kein5) / 0.3); v.scale.setScalar((0.9 + (i % 3) * 0.15) * (1 - u)); } else v.scale.setScalar(0.9 + (i % 3) * 0.15);
      v.visible = vis; v.position.copy(p); v.rotation.set(t * 0.7 + i, t * 1.1, 0); });
    if (k === 10) DEF.forEach((d, i) => { d.visible = true; const a = i * 1.57 + t * 0.25; d.position.set(nz.x + Math.sin(a) * 1.6, nz.y - 0.2 + Math.cos(a) * 1.2, nz.z + 0.3); d.scale.setScalar(0.75); }); }
  if (set === "ant" && t > T.neue) { const u = clamp((t - T.neue) / 1.2); VIR.slice(0, 5).forEach((v, i) => { v.visible = true; v.scale.setScalar(0.5); v.position.set(ANT.x - 1.2 + i * 0.6 + Math.sin(t * 2 + i) * 0.2, 2.2 + Math.sin(t * 3 + i) * 0.2, ANT.z + 0.6 + 4 * (1 - u)); v.rotation.y = t + i; }); }
  PLANE.visible = set === "ant"; { const u = clamp((t - T.neue + 1.6) / 1.8); PLANE.position.set(ANT.x + lerp(-30, 6, ease.out(u)), lerp(9, 0.75, ease.out(u)), ANT.z - 6); PLANE.rotation.set(0, 0, lerp(-0.18, 0, u)); }
  if (k === 11) { const S = P.slice(0, 5); VIR.slice(0, 4).forEach((v, i) => { v.visible = true; v.scale.setScalar(0.45); const ph = t * 0.9 + i * 1.3, a = Math.floor(ph) % 5, b = (a + 1) % 5, u = ph % 1; const A = headW(S[a]), B = headW(S[b]); v.position.lerpVectors(A, B, ease.io(u)); v.position.y += 0.35 + Math.sin(u * PI) * 0.4; v.rotation.y = t * 2; }); }
  TISS.forEach((s) => (s.visible = false)); if (k === 9) [1, 4].forEach((n, j) => { if (n === 4 && t < T.zehnte) return; const h = headW(P[n]); TISS[j].visible = true; TISS[j].position.set(h.x + 0.05, h.y - 0.25, h.z + 0.35); });
}
// =====================================================================
// Shots
// =====================================================================
// 0–2) Flur: Mama hält dich auf
shot(0, T.s1, (lt, t, d) => camSpline(lt, d, [LK(2.6, 1.6, 3.6), LK(1.9, 1.45, 2.9)], [LK(-0.3, 1.0, -1.4)], ease.out, 52, 50));
shot(T.s1, T.s2, (lt, t, d) => { camSpline(lt, d, [LK(-2.8, 1.4, 2.6), LK(-2.2, 1.35, 2.2)], [LK(-0.4, 1.0, -0.4)], ease.io, 52, 50); sg("mama", t, T.s1, 0.7, 0.5); });
shot(T.s2, T.s3, (lt, t, d) => orbit(lt, d, LK(-0.5, 1.0, -0.4), 0.3, -0.4, 4.6, 4.2, 0.12, 52));
// 3–5) Viren in der Nase
const NZ = () => LK(NOSE.x, 5.2, NOSE.z);
shot(T.s3, T.s4, (lt, t, d) => { camSpline(lt, d, [LK(NOSE.x + 3, 4.6, 12), LK(NOSE.x + 1.2, 4.8, 9.5)], [NZ()], ease.out, 52, 50); sg("nicht", t, T.wasser3 - 0.4, 0.7, 0.65); });
shot(T.s4, T.s5, (lt, t, d) => { orbit(lt, d, NZ(), -0.5, -0.1, 9.5, 8.5, 0.08, 50); sg("viren", t, T.viren4, 0.7, 0.5); });
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [LK(NOSE.x - 2, 4.0, 11), LK(NOSE.x - 1, 4.2, 9.8)], [NZ()], ease.io, 52, 50); sg("kein", t, T.kein5, 0.7, 0.8); });
// 6) Antarktis
shot(T.s6, T.s7, (lt, t, d) => { camSpline(lt, d, [LK(ANT.x + 5, 2.6, ANT.z + 9), LK(ANT.x + 2, 2.0, ANT.z + 7)], [LK(ANT.x, 1.2, ANT.z - 1)], ease.io, 54, 52); sg("kalt", t, T.eiskalt, 0.7, 0.8); if (t > T.neue) { SIGNS.kalt.visible = false; sg("neu", t, T.neue, 0.7, 0.8); } });
// 7) Aber …
shot(T.s7, T.s8, (lt, t, d) => { camSpline(lt, d, [LK(-3.2, 1.3, 2.0), LK(-2.6, 1.25, 1.6)], [LK(-0.6, 1.0, -0.3)], ease.io, 50, 48); sg("aber", t, T.aber, 0.7, 0.45); });
// 8–9) Versuch
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [LK(EXP.x - 4.5, 1.6, EXP.z + 4.2), LK(EXP.x - 3.0, 1.2, EXP.z + 3.0)], [LK(EXP.x - 2.2, 0.6, EXP.z - 0.9)], ease.io, 52, 50); sg("min20", t, T.zwanzig, 0.7, 0.55); });
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [LK(EXP.x - 2.2, 1.8, EXP.z + 4.6), LK(EXP.x + 2.2, 1.8, EXP.z + 4.6)], [LK(EXP.x - 2.2, 0.9, EXP.z - 1), LK(EXP.x + 2.2, 0.9, EXP.z - 1)], ease.sine, 52, 50); sg("drittel", t, T.dritte - 0.3, 0.7, 0.65); if (t > T.zehnte) { SIGNS.drittel.visible = false; sg("zehntel", t, T.zehnte, 0.7, 0.65); } });
// 10) Kälte bremst die Abwehr
shot(T.s10, T.s11, (lt, t, d) => { orbit(lt, d, NZ(), 0.5, 0.1, 9.0, 8.4, 0.1, 50); sg("langsam", t, T.langsamer - 0.2, 0.7, 0.75); });
// 11) Winter: eng zusammen auf dem Sofa
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [LK(12.8, 1.6, 2.0), LK(11.8, 1.45, 1.5)], [LK(10, 0.8, -1.6)], ease.io, 54, 52); sg("eng", t, T.eng, 0.7, 0.8); });
// 12–14) Urteil, Kommentare, Outro (endet wie der Anfang)
shot(T.s12, T.s13, (lt, t, d) => { orbit(lt, d, LK(-0.5, 1.0, -0.4), -0.5, -0.1, 4.6, 4.2, 0.1, 52); punch(t, T.halb, 9); if (IN(T.halb, T.halb + 0.3, t)) shakeCam(t, 0.02); if (t > T.halb) camSign(STAMP, 0, 0.62, 0.8, (t - T.halb) / 0.25); });
shot(T.s13, T.s14, (lt, t, d) => camSpline(lt, d, [LK(0.9, 1.3, 2.6), LK(0.7, 1.2, 2.1)], [LK(0, 0.9, -0.8)], ease.sine, 50, 48));
shot(T.s14, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(0.8, 1.25, 2.2), LK(1.9, 1.45, 2.9), LK(2.6, 1.6, 3.6)], [LK(0, 0.9, -0.8), LK(-0.3, 1.0, -1.4)], ease.io, 48, 52));
