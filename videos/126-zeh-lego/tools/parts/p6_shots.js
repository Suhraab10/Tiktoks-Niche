// =====================================================================
// Video 126 „Zeh vs. Lego“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU];
T.SZ = T.s18 + 0.35; T.PB = T.s21 - 0.3;   // Krone gleich bei „Sieger“, Loop-Stoß am Ende von Satz 20
const SET = (k) => [0, 2, 5, 19, 20, 21].includes(k) ? "room" : [3, 4, 6, 7, 8, 9].includes(k) ? "body" : [10, 11, 12, 13, 14].includes(k) ? "lego" : "arena";
const SC = { room: V(0, 0, 0), body: V(BODY.x, 0, BODY.z - 2), lego: LG, arena: AR };
const ENVS = { room: { bg: "#2a1e18", fog: "#3a2a20", fd: 0.02, sun: 2.4, sunC: "#ffb070", hemi: 0.55, sat: 1.12, warm: 0.14, vig: 0.42, r: 7 },
  body: { bg: "#0a0e24", fog: "#0a0e24", fd: 0.018, sun: 1.2, sunC: "#b0c0ff", hemi: 0.4, sat: 1.15, warm: -0.05, vig: 0.55, r: 16, bloom: 0.5, thr: 0.85 },
  lego: { bg: "#9ac0e0", fog: "#b8d0e8", fd: 0.012, sun: 3.2, sunC: "#fff0d8", hemi: 0.6, sat: 1.15, warm: 0.05, vig: 0.4, r: 14 },
  arena: { bg: "#08060e", fog: "#08060e", fd: 0.02, sun: 0.6, sunC: "#c0c8ff", hemi: 0.25, sat: 1.15, warm: 0.02, vig: 0.55, r: 9, bloom: 0.35, thr: 0.85, rim: 1.6 } };
const FLASH = [[T.bumm, "#ff6060", 0.5], [T.stich, "#fff6c0", 0.55], [T.ecke, "#ff6060", 0.5], [T.reisst, "#ffe14a", 0.4], [T.SZ, "#fff2b0", 0.6], [T.lego0 + 0.55, "#ff6060", 0.45], [T.tisch + 0.25, "#ff6060", 0.45]];
// Schmerz-Pose: ein Bein hoch, mit beiden Händen am Fuß, hüpfen
function hurt(c, t, t0, side = 0) { const u = t - t0; if (u < 0) return; const k = backOut(clamp(u / 0.25));
  c.legs[side].rotation.x = -1.3 * k; c.legs[1 - side].rotation.x = 0.1; c.arms.forEach((a, i) => a.rotation.set(-0.9 * k, 0, (i ? -0.5 : 0.5) * k)); c.root.rotation.x = 0.35 * k;
  c.root.position.y += Math.abs(Math.sin(u * 9)) * 0.1 * k; c.neck.rotation.x = 0.3 * k; c.expr = u < 0.6 ? "shock" : "fear"; c.closed = u > 0.6 ? 0.55 : 0; c.talk = u < 1.2 ? 0.35 + Math.sin(u * 30) * 0.1 : 0; }
const footW = (c, i = 0) => { c.root.updateMatrixWorld(true); return c.legs[i].localToWorld(V(0, -0.88, 0.2)); };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); ICE.visible = false; const k = segAt(t), set = SET(k); const d = DU;
  if (set !== "room") return;
  if (k === 0) { if (t < T.lego0) { const tb = T.tisch + 0.25; const u = walkTo(d, t, T.s0 - 0.3, tb, [V(-2.6, 0, TLEG.z - 0.05), V(-1.2, 0, TLEG.z), V(TLEG.x - 0.24, 0, TLEG.z)], ease.lin); d.expr = "smile"; if (t < tb) d.arms[1].rotation.set(-1.2, 0, -0.35); if (t >= tb) { d.root.position.set(TLEG.x - 0.24, 0, TLEG.z); d.root.rotation.y = PI / 2; hurt(d, t, tb, 1); } }
    else { const tl = T.lego0 + 0.55; walkTo(d, t, T.lego0 - 0.6, tl, [V(LSTEP.x - 1.4, 0, LSTEP.z + 0.3), V(LSTEP.x - 0.6, 0, LSTEP.z + 0.1), V(LSTEP.x - 0.12, 0, LSTEP.z)], ease.lin); d.expr = "smile"; if (t >= tl) { d.root.position.set(LSTEP.x - 0.12, 0, LSTEP.z); d.root.rotation.y = PI / 2; hurt(d, t, tl, 0); } } }
  if (k === 2) { at(d, TLEG.x - 0.5, 0, TLEG.z + 0.4, 0.4); hurt(d, t + 2, T.s2, 1); d.root.position.x += Math.sin((t - T.s2) * 2.2) * 0.35; d.root.rotation.y = 0.4 + Math.sin((t - T.s2) * 2.2) * 0.6; }
  if (k === 5) { const tb = T.ueberrascht; walkTo(d, t, T.s5 - 0.2, tb, [V(-2.4, 0, TLEG.z + 0.02), V(-1.3, 0, TLEG.z), V(TLEG.x - 0.24, 0, TLEG.z)], ease.lin); POSE.phoneLook(d, t); d.expr = "smile"; d.neck.rotation.x = 0.4;
    if (t >= tb) { d.root.position.set(TLEG.x - 0.24, 0, TLEG.z); d.root.rotation.y = PI / 2; d.phone.visible = t < tb + 0.4; d.phone.position.y += (t - tb) * 2; hurt(d, t, tb, 1); } }
  if (k === 19) { show(d); d.root.position.set(0.0, 0.66 - 0.8 * d.sc, -3.45); d.root.rotation.y = 0; d.legs[0].rotation.x = -1.42; d.legs[1].rotation.x = -0.9; d.arms[0].rotation.set(-0.5, 0, 0.3); d.arms[1].rotation.set(-1.9 + Math.sin(t * 2) * 0.1, 0, -0.3);
    d.expr = "squint"; d.neck.rotation.set(0.05, 0, 0.12); d.talk = 0; ICE.visible = true; ICE.position.copy(footW(d, 1)).add(V(0, 0.08, 0)); }
  if (k === 20) { const tb = T.PB; walkTo(d, t, T.s20 - 0.2, tb, [V(-2.6, 0, TLEG.z - 0.05), V(-1.2, 0, TLEG.z), V(TLEG.x - 0.24, 0, TLEG.z)], ease.lin); d.expr = "smile"; POSE.phoneLook(d, t); d.neck.rotation.x = 0.4; if (t >= tb) { d.root.position.set(TLEG.x - 0.24, 0, TLEG.z); d.root.rotation.y = PI / 2; d.phone.visible = false; hurt(d, t, tb, 1); } }
  if (k === 21) { at(d, -0.6, 0, 0.6, 0.3); POSE.wave(d, t); }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  const k = segAt(t), set = SET(k);
  STARS.forEach((s) => (s.visible = false)); STAMP.visible = false; SKNOCHEN.visible = SHAUT.visible = false;
  lampL.intensity = set === "room" ? 6 : 0; bodyL.intensity = set === "body" ? 12 : 0; lgL.intensity = set === "lego" ? 40 : 0; spots.forEach((l) => (l.intensity = set === "arena" ? 60 : 0)); SPINE.visible = k === 14;
  if (set === "room") { if (k === 0) { if (t < T.lego0) starsAt(footW(DU, 1).add(V(0, 0.25, 0)), t, T.tisch + 0.25, 1.8, 0.25); else starsAt(footW(DU, 0).add(V(0, 0.25, 0)), t, T.lego0 + 0.55, 1.8, 0.25); }
    if (k === 2) starsAt(headW(DU).add(V(0, 0.45, 0)), t, T.s2, 9, 0.3); if (k === 5) starsAt(footW(DU, 1).add(V(0, 0.25, 0)), t, T.ueberrascht, 2, 0.25); if (k === 20) starsAt(footW(DU, 1).add(V(0, 0.25, 0)), t, T.PB, 2, 0.25); }
  // Körper: Gehirn-Karte (Geister-Zeh), Bumm gegen das Riesen-Tischbein
  BFOOT.g.position.set(BODY.x, 0, BODY.z); GHOST.visible = false;
  if (k === 3 || k === 4) { const gp = BFOOT.toes[4].position; const off = smooth(T.genau, T.genau + 0.6, t); GHOST.visible = t > T.genau - 0.1; GHOST.position.set(gp.x - 0.16 * off, gp.y, gp.z - 0.22 * off); GHOST.material.opacity = 0.35 + 0.2 * Math.sin(t * 6);
    if (k === 4) { const hit = T.bumm; const u = ease.in(clamp((t - (hit - 0.5)) / 0.5)); BFOOT.g.position.z += 0.75 * u; if (t > hit) { BFOOT.g.position.z += Math.sin((t - hit) * 40) * 0.03 * clamp(1 - (t - hit)); starsAt(littleToe().add(V(0, 0.8, 0)), t, hit, 2.2, 0.8); } } }
  BFOOT.toes[4].scale.setScalar(k === 4 && t > T.bumm ? 1 + 0.25 * Math.sin(clamp((t - T.bumm) / 0.4) * PI) : 1);
  // Querschnitt: Tischkante rammt die Haut bis zum Knochen
  XEDGE.position.x = XT.x + 3.2 - (k === 6 ? 1.3 * backOut(smooth(T.knochen - 0.5, T.knochen, t)) : 0);
  if (k === 6) { SHAUT.visible = t > T.polster; SHAUT.position.set(XT.x - 1.4, 2.4, XT.z + 0.6); SHAUT.quaternion.copy(camera.quaternion); SKNOCHEN.visible = t > T.knochen - 0.2; SKNOCHEN.position.set(XT.x - 0.3, 0.2, XT.z + 1.6); SKNOCHEN.quaternion.copy(camera.quaternion); if (t > T.knochen) starsAt(V(XT.x + 1.1, 1.3, XT.z + 0.4), t, T.knochen, 2, 0.6); }
  // Nervensignale
  SIG1.material.opacity = 0; SIG1c.visible = false; SIG2.material.opacity = 0; SIG2c.visible = false; BRN.mat.emissive.set("#000000");
  if (k === 8 || k === 9) { const u1 = ease.in(clamp((t - T.rast) / 0.8)); if (t > T.rast - 0.1) { const p = NERVE.getPoint(u1); SIG1.position.copy(p); SIG1c.position.copy(p); SIG1.material.opacity = u1 < 1 ? 1 : 0; SIG1c.visible = u1 < 1; }
    if (u1 >= 1) { const b = Math.exp(-(t - T.rast - 0.8) * 2.5); BRN.mat.emissive.set("#fff2a0").multiplyScalar(0.6 * b); } }
  if (k === 9) { const u2 = clamp((t - T.langsamer) / 2.6); const p = NERVE.getPoint(ease.sine(u2)); const pul = 0.8 + 0.35 * Math.sin(t * 9); SIG2.position.copy(p); SIG2c.position.copy(p); SIG2.material.opacity = u2 < 1 ? pul : 0; SIG2.scale.setScalar(2.4 * pul); SIG2c.visible = u2 < 1;
    if (u2 >= 1) BRN.mat.emissive.set("#ff3a2a").multiplyScalar(0.35 + 0.3 * Math.max(0, Math.sin(t * 5.5))); }
  // Lego
  const fu = k === 10 ? 0 : k === 11 ? ease.in(clamp((t - T.gewicht) / (T.ecke - T.gewicht))) : k === 13 ? 1 : k === 14 ? 1 - backOut(clamp((t - T.reisst) / 0.35)) : 0;
  LFOOT.g.visible = k === 10 || k === 11 || k === 13 || k === 14; LFOOT.g.position.set(LG.x - 0.9, lerp(9, 1.28, fu) + (k === 11 && t > T.ecke ? Math.sin((t - T.ecke) * 40) * 0.04 * clamp(1 - (t - T.ecke)) : 0), LG.z + 0.2); LFOOT.g.rotation.set(0.12 * (1 - fu), 0.6, 0.05);
  BLEGO.scale.setScalar(2.4); if (k === 11 && t > T.ecke) BLEGO.scale.y = 2.4 * (1 - 0.03 * Math.sin(clamp((t - T.ecke) / 0.2) * PI));
  PLATES.forEach((p, i) => { const t0 = T.nach + i * 0.28; const u = clamp((t - t0) / 0.3); p.visible = k === 12 && t > t0 - 0.3; p.position.set(LG.x, lerp(9, 1.08 + i * 0.23, ease.in(u)), LG.z); p.rotation.y = i; });
  PLTXT.visible = k === 12 && t > T.kilo - 0.2; PLTXT.position.set(LG.x, 2.9, LG.z + 0.4); PLTXT.quaternion.copy(camera.quaternion); PLTXT.scale.setScalar(pop(t, T.kilo - 0.2));
  NDOTS.forEach((g, i) => { const r = mulberry32(i + 5); const a = r() * 6.28, rr = Math.sqrt(r()) * 1.5; const on = (k === 11 && t > T.ecke) || k === 13; const t0 = (k === 13 ? T.nerven : T.ecke) + rr * 0.25; g.position.set(LG.x - 0.6 + Math.cos(a) * rr * 0.6, 1.15 + r() * 0.1, LG.z + 0.3 + Math.sin(a) * rr * 1.3); g.material.opacity = on && t > t0 ? 0.6 + 0.4 * Math.sin(t * 14 + i) : 0; g.scale.setScalar(k === 13 && t > T.schreien ? 0.6 : 0.35); });
  RFXT.visible = k === 14 && t > T.reisst - 0.1; RFXT.material.color.set("#ffe14a").multiplyScalar(2.4 * (0.6 + 0.4 * Math.sin(t * 20)));
  // Arena: Schmerz-Balken, Krone, Stempel
  const legoBar = k < 16 ? 0.05 : k === 16 ? 2.6 * backOut(clamp((t - T.legokurz) / 0.3)) * (t > T.okay ? lerp(1, 0.3, smooth(T.okay, T.okay + 0.6, t)) : 1) : 0.8;
  const zehBar = k < 17 ? 0.05 : 2.4 * backOut(clamp((t - T.s17) / 0.5)) + (t > T.minuten ? 0.08 * Math.sin(t * 6) : 0);
  BARS[0].scale.y = Math.max(0.05, zehBar); BARS[1].scale.y = Math.max(0.05, legoBar);
  BANDAGE.visible = k >= 17 && set === "arena" && t > T.brechen; ATOE.toes[4].scale.setScalar(k >= 17 ? 1 + 0.12 * Math.max(0, Math.sin(t * 6)) : 1);
  const cu = k === 18 ? ease.out(clamp((t - T.SZ + 0.4) / 0.5)) : k > 18 ? 1 : 0; CROWN.visible = cu > 0; CROWN.position.set(AR.x - 2.4, lerp(7, 2.15, cu), AR.z); CROWN.rotation.y = t * 1.2;
  ALEGO.rotation.y = -0.5 + t * 0.4; ATOE.g.rotation.y = 0.5 + Math.sin(t * 0.8) * 0.2;
}
// =====================================================================
// Shots
// =====================================================================
const DUC = () => { DU.root.updateMatrixWorld(true); const p = DU.root.position; return LK(p.x, 0.65, p.z); };
const FOOTC = () => LK(BODY.x + 0.4, 0.8, BODY.z + 1.2);
// 0) Hook: Tischkante (Bodenkamera), dann Lego
shot(0, T.s1, (lt, t, d) => { if (t < T.lego0) { const p = DUC(); camSpline(t, T.lego0, [LK(TLEG.x + 2.1, 0.95, TLEG.z + 3.3), LK(TLEG.x + 1.7, 0.8, TLEG.z + 3.0)], [LK(p.x, 0.7, p.z)], ease.out, 52, 50); punch(t, T.tisch + 0.25, 8); if (IN(T.tisch + 0.25, T.tisch + 0.5, t)) shakeCam(t, 0.02); }
  else { const p = DUC(); camSpline(t - T.lego0, T.s1 - T.lego0, [LK(LSTEP.x + 2.2, 0.95, LSTEP.z + 2.9), LK(LSTEP.x + 1.8, 0.8, LSTEP.z + 2.6)], [LK(p.x, 0.7, p.z)], ease.out, 52, 50); punch(t, T.lego0 + 0.55, 8); if (IN(T.lego0 + 0.55, T.lego0 + 0.8, t)) shakeCam(t, 0.02); } });
// 1) Was tut mehr weh? Arena-Orbit
shot(T.s1, T.s2, (lt, t, d) => { orbit(lt, d, LK(AR.x, 1.6, AR.z), -0.25, 0.25, 9.5, 8.5, 0.22, 50); sg("q", t, T.mehr, 0.42, 0.18); });
// 2) Du hüpfst herum
shot(T.s2, T.s3, (lt, t, d) => orbit(lt, d, DUC(), 0.9, 0.4, 3.8, 3.4, 0.22, 50));
// 3) Gehirn-Karte: Riesenfuß von schräg oben
shot(T.s3, T.s4, (lt, t, d) => { camSpline(lt, d, [LK(BODY.x + 6.5, 3.6, BODY.z + 4.5), LK(BODY.x + 5.2, 2.6, BODY.z + 3.6)], [LK(BODY.x + 0.3, 0.6, BODY.z + 1.4)], ease.io, 50, 46); sg("eins", t, T.s3 + 0.2, 0.66, 0.6); });
// 4) Bumm gegen das Riesen-Tischbein
shot(T.s4, T.s5, (lt, t, d) => { camSpline(lt, d, [LK(BODY.x + 6.4, 1.8, BODY.z + 2.6), LK(BODY.x + 5.4, 1.5, BODY.z + 2.4)], [LK(BODY.x + 0.6, 0.7, BODY.z + 2.4)], ease.io, 50, 46); punch(t, T.bumm, 10); if (IN(T.bumm, T.bumm + 0.3, t)) shakeCam(t, 0.05); sg("bumm", t, T.bumm, 0.62, 0.5); });
// 5) Überraschung: du schaust aufs Handy (Zeitlupe-Push)
shot(T.s5, T.s6, (lt, t, d) => { const p = DUC(); orbit(lt, d, p, PI - 0.5, PI - 0.25, 2.8, 2.2, 0.15, 50); punch(t, T.ueberrascht, 10); sg("zwei", t, T.s5 + 0.2, 0.66, 0.6); });
// 6) Querschnitt Zeh
shot(T.s6, T.s7, (lt, t, d) => { orbit(lt, d, LK(XT.x + 0.4, 1.2, XT.z), 0.7, 0.35, 6.2, 5.4, 0.18, 46); punch(t, T.knochen, 8); sg("drei", t, T.s6 + 0.2, 0.66, 0.6); });
// 7) Zwei Signale: Totale Fuß → Nerv → Gehirn
shot(T.s7, T.s8, (lt, t, d) => camSpline(lt, d, [LK(BODY.x + 8, 3, BODY.z + 7), LK(BODY.x + 9, 7, BODY.z + 4)], [LK(BODY.x, 2, BODY.z), LK(BODY.x - 2, 6, BODY.z - 5)], ease.io, 56, 60));
// 8) Signal 1 rast hoch (Kamera folgt)
shot(T.s8, T.s9, (lt, t, d) => { const u = ease.in(clamp((t - T.rast) / 0.8)); const p = NERVE.getPoint(Math.min(1, u)); const c = p.clone().add(V(4.5, 1.6, 4.5)); look(c, p, 52); if (t > T.rast + 0.8) look(LK(BODY.x + 2, 9.5, BODY.z - 4), BRN.g.position, 50); sg("stich", t, T.stich, 0.66, 0.5); });
// 9) Signal 2 kriecht hoch (pochend)
shot(T.s9, T.s10, (lt, t, d) => { const u = clamp((t - T.langsamer) / 2.6); const p = NERVE.getPoint(ease.sine(u)); const c = p.clone().add(V(-5.5, 2.4, 6.0)); look(c, p, 50); hand(t, 0.02); sg("poch", t, T.pochen, 0.66, 0.6); });
// 10) Jetzt der Legostein: Bodenkamera, Fuß schwebt oben
shot(T.s10, T.s11, (lt, t, d) => camSpline(lt, d, [LK(LG.x + 6, 0.8, LG.z + 6), LK(LG.x + 4.5, 0.7, LG.z + 4.5)], [LK(LG.x, 2.5, LG.z), LK(LG.x, 4.5, LG.z)], ease.io, 56, 52));
// 11) Fuß kommt runter
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [LK(LG.x + 5.5, 1.2, LG.z + 5.5), LK(LG.x + 4.6, 1.0, LG.z + 4.4)], [LK(LG.x, 2.2, LG.z)], ease.io, 54, 50); punch(t, T.ecke, 10); if (IN(T.ecke, T.ecke + 0.3, t)) shakeCam(t, 0.05); });
// 12) 430 kg auf dem Stein
shot(T.s12, T.s13, (lt, t, d) => orbit(lt, d, LK(LG.x, 1.5, LG.z), 0.6, 1.1, 8.5, 7.5, 0.22, 50));
// 13) Nerven schreien: Fuß auf dem Stein, glühende Punkte
shot(T.s13, T.s14, (lt, t, d) => { orbit(lt, d, LK(LG.x - 0.4, 1.3, LG.z + 0.4), -0.6, -0.2, 7.5, 6.5, 0.12, 50); if (t > T.schreien) shakeCam(t, 0.008); });
// 14) Reflex: Fuß zuckt hoch, Leuchtbahn zur Wirbelsäule
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [LK(LG.x + 5, 3, LG.z + 9), LK(LG.x + 2, 3.5, LG.z + 9.5)], [LK(LG.x - 2.5, 2, LG.z - 1)], ease.io, 56, 54); sg("reflex", t, T.reisst, 0.66, 0.5); });
// 15–18) Arena
shot(T.s15, T.s16, (lt, t, d) => orbit(lt, d, LK(AR.x, 1.6, AR.z), 0.5, -0.1, 10, 9, 0.18, 50));
shot(T.s16, T.s17, (lt, t, d) => { orbit(lt, d, LK(AR.x + 2.8, 1.8, AR.z), 0.5, 0.25, 6.5, 6, 0.15, 48); sg("kurz", t, T.legokurz, 0.66, 0.6); if (t > T.okay) { SIGNS.kurz.visible = false; sg("ok", t, T.okay, 0.66, 0.5); } });
shot(T.s17, T.s18, (lt, t, d) => { orbit(lt, d, LK(AR.x - 2.8, 1.8, AR.z), -0.5, -0.25, 6.5, 6, 0.15, 48); sg("bricht", t, T.brechen, 0.66, 0.6); if (t > T.minuten) { SIGNS.bricht.visible = false; sg("min", t, T.minuten, 0.66, 0.6); } });
shot(T.s18, T.s19, (lt, t, d) => { orbit(lt, d, LK(AR.x - 2.4, 2.0, AR.z), -0.3, 0.1, 6.5, 5.5, 0.2, 50); punch(t, T.SZ + 0.1, 10); if (t > T.SZ + 0.1) { camSign(STAMP, 0, 0.62, 0.7, (t - T.SZ - 0.1) / 0.25); } });
// 19) Kommentarfrage: du auf dem Sofa mit Eis
shot(T.s19, T.s20, (lt, t, d) => camSpline(lt, d, [LK(0.5, 1.3, -0.6), LK(0.3, 1.2, -1.0)], [LK(0, 0.75, -3.45)], ease.sine, 50, 46));
// 20) Loop: du läufst wieder Richtung Tisch
shot(T.s20, T.s21, (lt, t, d) => { const p = DUC(); camSpline(lt, d, [LK(TLEG.x + 2.1, 0.95, TLEG.z + 3.3), LK(TLEG.x + 1.7, 0.8, TLEG.z + 3.0)], [LK(p.x, 0.7, p.z)], ease.io, 52, 50); });
// 21) Outro
shot(T.s21, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(1.2, 1.4, 2.8), LK(2.5, 2.6, 4.2)], [LK(-0.6, 0.8, 0.6)], ease.io, 50, 56));
