// =====================================================================
// Video 134 „Fortnite-Rang“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, REZ, ENEMY, ...RES.map((r) => r.c), ...SLUM.map((r) => r.c), ...FANS];
const GSEG = [10, 11, 13, 15, 16, 17];
const SET = (k) => k === 9 ? "school" : GSEG.includes(k) ? "game" : "city";
const SC = { city: V(HOMEX + 20, 0, 0), school: SCHOOL, game: GAME };
const ENVS = { city: { bg: "#8ec8f0", fog: "#bcdcf4", fd: 0.006, sun: 3.0, sunC: "#fff0d8", hemi: 0.8, sat: 1.12, warm: 0.06, vig: 0.35, r: 45, bloom: 0.25, thr: 0.9 },
  school: { bg: "#8ec8f0", fog: "#bcdcf4", fd: 0.006, sun: 3.0, sunC: "#fff0d8", hemi: 0.8, sat: 1.1, warm: 0.06, vig: 0.4, r: 14, bloom: 0.2, thr: 0.9 },
  game: { bg: "#9ad4ff", fog: "#c8e8ff", fd: 0.007, sun: 3.2, sunC: "#ffffff", hemi: 0.85, sat: 1.18, warm: 0.0, vig: 0.35, r: 22, bloom: 0.3, thr: 0.88 } };
const FLASH = [[T.schuss, "#fff2a0", 0.3], [T.sieg, "#ffffff", 0.4], [T.unreal17, "#c88aff", 0.45], [T.grau, "#888888", 0.3], [T.silber, "#ffffff", 0.2], [T.gold11, "#ffe14a", 0.25], [T.diamant13, "#8ad8ff", 0.25]];
// Rang von DU über die Zeit (Index in RANKS)
const RUP = [[T.silber, 1], [T.gold11, 2], [T.diamant13, 4], [T.champion, 6], [T.unreal17, 7]];
const rk = (t) => { let r = 0; for (const [a, v] of RUP) if (t >= a) r = v; return t >= T.grau ? 0 : r; };
// Hausvariante: 0 Hütte · 1 Dach · 2 Reihenhaus · 3 Villa · 4 Penthouse
const HUP = [[T.s12 + 0.5, 1], [T.s14 + 0.3, 2], [T.villa, 3], [T.penthouse, 4], [T.huette20 - 0.6, 0]];
const hv = (t) => { let v = 0, t0 = -9; for (const [a, x] of HUP) if (t >= a) { v = x; t0 = a; } return [v, t0]; };
const DUH = V(HOMEX + 0.5, 0, 0.7);   // DU vor dem Haus
const ENP = V(GAME.x, 0, -6);
// Spielablauf: Rampen-Positionen (DU läuft nach oben)
const RAMP = (i, x = 0) => V(GAME.x + x, 0.85 + i * 1.7, 2.2 - i * 2.4);
const climb = (t, t0, t1, n) => clamp((t - t0) / (t1 - t0)) * n;   // 0..n Rampen
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); BIGB.visible = false; const k = segAt(t), set = SET(k);
  if (set === "city") {
    const d = at(DU, DUH.x, 0, DUH.z, 0); d.expr = k === 1 ? "squint" : k >= 18 && k <= 19 ? "laugh" : k === 20 ? "fear" : "smile";
    if (k === 1) d.neck.rotation.set(-0.1, 0, 0);
    if (k === 12 || k === 14 || k === 18) { d.root.rotation.y = PI * 0.85; d.expr = "laugh"; d.arms.forEach((a, i) => a.rotation.set(-2.6, 0, (i ? -1 : 1) * 0.4)); }
    if (k === 19) { d.expr = t > T.reset ? "shock" : "squint"; d.arms[1].rotation.set(-1.5, 0, -0.5); d.neck.rotation.set(0.35, 0, 0); }
    if (k === 20) { d.arms.forEach((a, i) => a.rotation.set(-0.2, 0, (i ? -1 : 1) * 0.15)); d.neck.rotation.set(0.2, 0, 0); }
    if (k === 21) { d.expr = "smile"; d.arms.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? -1 : 1) * 0.9)); }
    if (k === 22) { const u = smooth(T.s22 + 0.9, T.s22 + 1.3, t); d.root.rotation.y = lerp(0, PI, u); if (u < 0.5) POSE.wave(d, t); }
    if (k === 0 || k >= 3 && k <= 8) d.root.visible = k === 0;
    // Bewohner + Slum
    RES.forEach(({ c, i }, j) => { const p = at(c, LOTX(i) + 1.6, 0, 0.9, -0.25); p.expr = "smile"; if (i === 3 && k === 5) { const u = smooth(T.s5, T.diamant5, t); p.root.position.set(LOTX(3) + 2.6 + u * 7, 0.18, -0.8); p.root.rotation.y = PI / 2; } });
    SLUM.forEach(({ c }, j) => { const p = at(c, j ? -20 + 1.2 : -11, 0, j ? 0.4 : -1.2, j ? -0.4 : 0.3); p.expr = j === 0 && t > T.eimer && k === 3 ? "squint" : "neutral"; if (j === 0) p.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.3)); });
    // RezonAy auf dem roten Teppich, Fans verbeugen sich
    if (k === 8 || k === 7) { const u = clamp((t - T.s8) / (T.s9 - T.s8)); const r = at(REZ, LOTX(7), 0, lerp(-0.4, 3.0, u), 0); if (k === 8) walkPose(r, t * 5, 0.5); r.expr = "smile";
      FANS.forEach((f, i) => { const s = i % 2 ? 1 : -1, z = 0.8 + Math.floor(i / 2) * 1.0; const p = at(f, LOTX(7) + s * 1.7, 0, z, s > 0 ? -PI / 2 : PI / 2); const b = k === 8 ? smooth(T.verbeugen, T.verbeugen + 0.4, t + i * 0.05) : 0; p.root.rotation.x = 0.7 * b; p.expr = "smile"; }); }
    if (k === 18) { const r = at(REZ, HOMEX + 3.0, 0, 1.6, -PI * 0.7); r.expr = "laugh"; const c = t > T.klatscht ? Math.abs(Math.sin((t - T.klatscht) * 9)) : 0; r.arms.forEach((a, i) => a.rotation.set(-1.4, 0, (i ? 1 : -1) * (0.2 + 0.5 * c))); }
  }
  if (set === "school") { const d = at(DU, SCHOOL.x - 3, 0, -0.9, PI); d.expr = t > T.gewinner ? "laugh" : "shock"; d.neck.rotation.set(-0.15, 0, 0); }
  if (set === "game") {
    const d = at(DU, GAME.x, 0, 4, PI); d.expr = "angry"; d.arms[1].rotation.set(-1.45, 0, -0.1); d.arms[0].rotation.set(-1.2, 0, 0.5);
    if (k === 11) { const n = climb(t, T.oben - 0.3, T.gold11, 4); const i = Math.min(3, Math.floor(n)), f = n - i; const a = RAMP(i), b = RAMP(i + 1); const p = V(lerp(a.x, b.x, f), lerp(a.y - 0.85, b.y - 0.85, f) + 0.1, lerp(a.z + 1.2, b.z + 1.2, f));
      if (t < T.oben - 0.3) p.set(GAME.x, 0, 4); d.root.position.copy(p); walkPose(d, t * 7, 0.6); }
    if (k === 13) { const n = climb(t, T.s13 + 0.2, T.diamant13, 2); const p = RAMP(n, -1.2); d.root.position.set(p.x, p.y - 0.75, p.z + 1.2); walkPose(d, t * 8, 0.6); }
    if (k >= 15) { d.root.position.set(GAME.x - 1.2, 0, 3); d.expr = k === 15 ? "fear" : k === 16 ? "squint" : "laugh"; }
    if (k === 17) { d.arms.forEach((a, i) => a.rotation.set(-2.9, 0, (i ? -1 : 1) * 0.4)); d.root.position.y = Math.max(0, Math.sin((t - T.s17) * 6)) * 0.2 * (t < T.s17 + 2 ? 1 : 0); }
    // Gegner: Runde 1/2 Statisten, Finale Unreal-Gegner
    if (k === 10) { const f = at(FANS[5], GAME.x + 0.3, 0, -3.5, 0); f.expr = t > T.shotgun ? "shock" : "angry"; const u = smooth(T.shotgun + 0.1, T.shotgun + 0.5, t); f.root.rotation.x = -1.4 * u; }
    if (k >= 15 && k <= 17) { const n = Math.min(8, Math.floor(clamp((t - T.s15 - 0.3) / (T.schneller - T.s15 + 0.4)) * 8)); const e = at(ENEMY, ENP.x, Math.floor(n / 2) * 2.4 + 0.08, ENP.z, 0); e.expr = k === 15 ? "laugh" : "angry"; e.arms[1].rotation.set(-1.4, 0, -0.1);
      if (t > T.schuss + 0.08) { const u = smooth(T.schuss + 0.08, T.schuss + 0.6, t); e.root.rotation.x = -1.5 * u; e.root.position.z += 0.6 * u; if (t > T.schuss + 1.2) e.root.visible = false; } }
  }
  ALL.forEach((c) => { c.blob.visible = c.root.visible && c.root.position.y < 0.3; c.blob.position.set(c.root.position.x, 0.03, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
const BIGT = [[T.silber, 1], [T.gold11, 2], [T.diamant13, 4], [T.champion, 6], [T.unreal17, 7]];
function fx(t) {
  const k = segAt(t), set = SET(k), grey = t >= T.grau;
  // Abzeichen
  BADGES.forEach((b) => { b.visible = false; b.material.map = (grey ? RGREY : RTEX)[b.userData.r]; });
  BADGES.forEach((b) => (b.visible = set === "city"));
  RES.forEach(({ c, b }) => { b.visible = c.root.visible; b.position.copy(c.root.position).add(V(0, 1.6, 0)); });
  SLUM.forEach(({ c, b }) => { b.visible = c.root.visible; b.position.copy(c.root.position).add(V(0, 1.6, 0)); });
  DUB.userData.r = rk(t); DUB.material.map = (grey ? RGREY : RTEX)[DUB.userData.r]; DUB.visible = DU.root.visible && set !== "school"; DUB.position.copy(DU.root.position).add(V(0, 1.65, 0)); DUB.scale.setScalar(0.8 * (k === 1 ? pop(t, T.bronze1, 0.4) : 1));
  ENB.visible = ENEMY.root.visible; ENB.position.copy(ENEMY.root.position).add(V(0, 1.65, 0));
  // Haus von DU
  const [v, t0] = hv(t); HOMES.forEach((h, i) => { h.visible = i === v; h.scale.set(1, i === v ? Math.max(0.05, pop(t, t0, 0.45)) : 1, 1); });
  // Eimer-Dusche
  DROPS.forEach((d, i) => { d.visible = k === 3 && t > T.eimer - 0.3; const u = ((t * 1.6 + i / 16) % 1); d.position.set(-11 + Math.sin(i * 2.3) * 0.15, 2.2 - u * 2.0, -1.2 + Math.cos(i * 1.7) * 0.15); });
  // Spiel: Sturm, Bauteile, Schuss
  STORM.visible = set === "game"; const R = k <= 10 ? 40 : k === 11 ? lerp(40, 16, smooth(T.sturm - 0.3, T.s12, t)) : k === 13 ? 14 : 11; STORM.scale.set(R, 1, R); STORM.material.opacity = 0.28 + 0.06 * Math.sin(t * 3);
  [...DUW, ...DUW2, ...ENW].forEach((p) => (p.visible = false)); TRACER.visible = false; MUZZ.visible = false;
  if (k === 10) { const wallOn = t > T.wand, win = t > T.fenster; const sc = (a) => Math.min(1, pop(t, a, 0.25));
    if (wallOn && !win) { DUW[0].visible = true; DUW[0].position.set(GAME.x, 1.2, 2.6); DUW[0].rotation.set(0, 0, 0); DUW[0].scale.set(1, sc(T.wand), 1); }
    if (win) { [[DUW[1], -0.85, 1.2], [DUW[2], 0.85, 1.2], [DUW2[0], 0, 2.15], [DUW2[1], 0, 0.25]].forEach(([m, x, y]) => { m.visible = true; m.position.set(GAME.x + x, y, 2.6); m.rotation.set(0, 0, 0); }); } }
  if (k === 11) { const n = climb(t, T.oben - 0.3, T.gold11, 4); for (let i = 0; i < 4; i++) if (n > i - 0.4) { const m = DUW[3 + i], p = RAMP(i); m.visible = true; m.position.copy(p); m.rotation.set(0.616, 0, 0); m.scale.set(1, 1, Math.min(1, pop(t, T.oben - 0.3 + i * (T.gold11 - T.oben + 0.3) / 4 - 0.1, 0.2))); } }
  if (k === 13) { const n = climb(t, T.s13 + 0.2, T.diamant13, 2); for (let i = 0; i < 3; i++) for (const [j, x] of [[0, -1.2], [1, 1.2]]) { if (n <= i - 0.4) continue; const m = [DUW[3], DUW[4], DUW[5], DUW[6], DUW[7], DUW[8]][i * 2 + j]; m.visible = true; m.position.copy(RAMP(i, x)); m.rotation.set(0.616, 0, 0); m.scale.set(1, 1, 1); } }
  if (k >= 15 && k <= 17) { const n = Math.min(8, Math.floor(clamp((t - T.s15 - 0.3) / (T.schneller - T.s15 + 0.4)) * 8)); for (let i = 0; i < n; i++) { const m = ENW[i], l = Math.floor(i / 2); m.visible = true; if (i % 2 === 0) { m.position.set(ENP.x, l * 2.4 + 1.2, ENP.z + 1.2); m.rotation.set(0, 0, 0); } else { m.position.set(ENP.x, (l + 1) * 2.4, ENP.z); m.rotation.set(PI / 2, 0, 0); } m.scale.setScalar(Math.min(1, pop(t, T.s15 + 0.3 + i * (T.schneller - T.s15 + 0.4) / 8, 0.2))); } }
  const shots = k === 10 ? [T.shotgun] : k === 16 ? [T.schuss] : [];
  for (const s of shots) if (IN(s, s + 0.12, t)) { DU.root.updateMatrixWorld(true); const a = GUN.localToWorld(V(0, 0, 0.85)); const tg = k === 10 ? V(GAME.x + 0.3, 1.0, -3.5) : ENEMY.root.position.clone().add(V(0, 0.9, 0)); TRACER.visible = true; TRACER.position.copy(a).lerp(tg, 0.5); TRACER.lookAt(tg); TRACER.scale.set(1, 1, a.distanceTo(tg)); MUZZ.visible = true; MUZZ.position.copy(a); }
  CONF.forEach((c, i) => { c.visible = false; if (k === 17 || (k === 16 && t > T.sieg)) { const t0 = T.sieg, u = ((t - t0) * 0.3 + (i * 0.618) % 1) % 1; c.visible = true; c.position.set(GAME.x - 1.2 + Math.sin(i * 3.7) * 3, 5 - u * 5, 3 + Math.cos(i * 2.1) * 2.4); c.rotation.set(t * 4 + i, t * 3 + i * 0.5, 0); } });
  // großes Abzeichen beim Aufstieg
  for (const [a, r] of BIGT) if (IN(a, a + 1.3, t)) { BIGB.material.map = RTEX[r]; camSign(BIGB, 0, 0.3, 0.34, (t - a) / 0.3); }
  if (SCOOTER) SCOOTER.position.x = 2.6 + (k === 5 ? smooth(T.s5, T.diamant5, t) * 7 : 0);
}
const POST = (t, g, set, k) => { if (t >= T.grau && t < T.s21) g.sat.value = lerp(g.sat.value, 0.25, smooth(T.grau, T.grau + 0.6, t)); };
// =====================================================================
// Shots
// =====================================================================
const L7 = LOTX(7), DUF = () => LK(DUH.x, 0.85, DUH.z);
shot(0, T.s1, (lt, t, d) => camSpline(lt, d, [LK(L7 + 22, 34, 30), LK(36, 16, 22), LK(HOMEX + 6, 3.2, 10)], [LK(L7, 20, -4), LK(20, 4, -2), DUF()], ease.io, 54, 50));
shot(T.s1, T.s2, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 4.2, 1.8, 6.4), LK(HOMEX + 3.0, 1.5, 5.0)], [DUF()], ease.out, 50, 48));
shot(T.s2, T.s3, (lt, t, d) => orbit(lt, d, LK(DUH.x, 1.0, DUH.z), 0.7, -0.2, 4.8, 4.4, 0.04, 52));
shot(T.s3, T.s4, (lt, t, d) => { camSpline(lt, d, [LK(-24, 2.4, 6.5), LK(-14.5, 2.0, 4.6)], [LK(-20, 1.2, -2), LK(-11, 1.3, -1.2)], ease.io, 52, 50); sg("eimer", t, T.eimer - 0.2, 0.7, 0.6); });
shot(T.s4, T.s5, (lt, t, d) => { camSpline(lt, d, [LK(LOTX(1) + 2, 2.4, 9), LK(LOTX(2) + 2.5, 3.4, 12)], [LK(LOTX(1), 1.6, -2), LK(LOTX(2), 3, -2)], ease.io, 52, 52); sg("zimmer", t, T.s4 + 0.2, 0.7, 0.4); if (t > T.gold4) { SIGNS.zimmer.visible = false; sg("balkon", t, T.gold4, 0.7, 0.6); } });
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [LK(LOTX(3) + 3, 2.0, 8.5), LK(LOTX(4) + 2, 3.0, 11)], [LK(LOTX(3) + 2, 1.0, 0), LK(LOTX(4), 2.5, -2)], ease.io, 52, 52); sg("scooter", t, T.s5 + 0.2, 0.7, 0.5); if (t > T.diamant5) { SIGNS.scooter.visible = false; sg("reihe", t, T.diamant5, 0.7, 0.62); } });
shot(T.s6, T.s7, (lt, t, d) => { camSpline(lt, d, [LK(LOTX(5) - 3, 8, 13), LK(LOTX(6) + 3, 6.5, 12)], [LK(LOTX(5), 1.5, -1), LK(LOTX(6) + 1, 1.5, -1)], ease.io, 52, 52); sg("pool", t, T.pool - 0.2, 0.7, 0.66); });
shot(T.s7, T.s8, (lt, t, d) => { camSpline(lt, d, [LK(L7 + 3, 0.8, 9.5), LK(L7 + 5, 1.6, 13)], [LK(L7, 3, 0), LK(L7, 22, -3.5)], ease.io, 58, 60); sg("unreal", t, T.unreal7, 0.7, 0.5); });
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [LK(L7 + 1.2, 1.5, 8.2), LK(L7 + 0.6, 1.3, 7.0)], [LK(L7, 0.9, 1.6), LK(L7, 0.9, 2.6)], ease.io, 52, 50); sg("rez", t, T.rez - 0.1, 0.7, 0.5); });
shot(T.s9, T.s10, (lt, t, d) => camSpline(lt, d, [LK(SCHOOL.x - 0.4, 1.8, 4.2), LK(SCHOOL.x - 1.2, 1.6, 3.2)], [LK(SCHOOL.x - 3, 1.3, -2.2)], ease.io, 52, 50));
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [LK(GAME.x + 5.5, 1.9, 8), LK(GAME.x + 4.2, 1.7, 6.6)], [LK(GAME.x, 1.1, 2.2)], ease.io, 52, 50); sg("r1", t, T.s10, 0.7, 0.4); if (IN(T.shotgun, T.shotgun + 0.3, t)) shakeCam(t, 0.02); });
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [LK(GAME.x + 8, 4.5, 9.5), LK(GAME.x + 6, 6.5, 7.5)], [LK(GAME.x, 2, 1), LK(GAME.x, 4.5, -2)], ease.io, 54, 52); sg("r2", t, T.s11, 0.7, 0.4); if (t > T.sturm) { SIGNS.r2.visible = false; sg("sturm", t, T.sturm, 0.7, 0.45); } });
shot(T.s12, T.s13, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 6, 2.6, 8.5), LK(HOMEX + 4.6, 2.4, 7.2)], [LK(HOMEX, 1.8, -1.5)], ease.io, 52, 50));
shot(T.s13, T.s14, (lt, t, d) => { orbit(lt, d, LK(GAME.x, 2.6, 1.0), 1.0, 0.3, 10, 9, 0.22, 52); sg("halb", t, T.s13, 0.7, 0.5); });
shot(T.s14, T.s15, (lt, t, d) => camSpline(lt, d, [LK(HOMEX - 6, 3.2, 10), LK(HOMEX - 4, 2.8, 8.4)], [LK(HOMEX, 2.4, -2)], ease.io, 52, 50));
shot(T.s15, T.s16, (lt, t, d) => { camSpline(lt, d, [LK(GAME.x + 4.2, 0.9, 7.4), LK(GAME.x + 3.2, 1.1, 6.4)], [LK(GAME.x - 0.6, 3.0, -2), LK(GAME.x - 0.4, 6, -4)], ease.io, 56, 58); sg("fin", t, T.s15, 0.7, 0.4); });
shot(T.s16, T.s17, (lt, t, d) => { camSpline(lt, d, [LK(GAME.x - 4.6, 1.7, 7.2), LK(GAME.x - 3.8, 1.6, 6.2)], [LK(GAME.x - 0.8, 1.6, 1.2), LK(GAME.x - 0.4, 2.4, -1)], ease.io, 52, 50); punch(t, T.schuss, 8); if (IN(T.schuss, T.schuss + 0.3, t)) shakeCam(t, 0.025); if (t > T.sieg) sg("sieg", t, T.sieg, 0.7, 0.55); });
shot(T.s17, T.s18, (lt, t, d) => orbit(lt, d, LK(GAME.x - 1.2, 0.9, 3), 0.5, -0.5, 4.8, 4.4, 0.12, 52));
shot(T.s18, T.s19, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 8, 2.2, 13), LK(HOMEX + 9, 7, 19)], [LK(HOMEX + 1, 2, 0), LK(HOMEX, 14, -3)], ease.io, 54, 58));
shot(T.s19, T.s20, (lt, t, d) => { camSpline(lt, d, [LK(HOMEX + 3.0, 1.6, 5.6), LK(HOMEX + 2.3, 1.45, 4.6)], [DUF()], ease.io, 50, 48); if (t > T.handy) camSign(SIGNS.phone, 0, 0.6, 0.7, (t - T.handy) / 0.3); });
shot(T.s20, T.s21, (lt, t, d) => { camSpline(lt, d, [LK(HOMEX + 14, 9, 17), LK(HOMEX + 7, 5, 12)], [LK(HOMEX + 8, 1, -2), LK(HOMEX + 2, 1, -1)], ease.io, 52, 50); sg("grau", t, T.grau, 0.7, 0.45); });
shot(T.s21, T.s22, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 2.2, 1.4, 5.2), LK(HOMEX + 1.7, 1.3, 4.4)], [DUF()], ease.sine, 50, 48));
shot(T.s22, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 1.7, 1.3, 4.4), LK(36, 16, 22), LK(L7 + 22, 34, 30)], [DUF(), LK(L7, 20, -4)], ease.io, 48, 54));
