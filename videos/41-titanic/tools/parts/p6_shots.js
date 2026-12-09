
// =====================================================================
// Zustand der Welt (reine Funktion von t)
// =====================================================================
const TC = T.schramm - 0.25;          // Kontakt mit dem Eisberg
const TB = T.bricht + 0.7;            // Bruch
const KB = 5.5 / (T.heck + 0.4 - TB); const UH = (T.heck - TB) * KB;
const uOf = (t) => (t < T.heck ? (t - TB) * KB : UH + 0.5 * clamp((t - T.heck) / (T.weg - T.heck)) + (11.5 - UH - 0.5) * smooth(T.weg - 0.2, T.weg + 1.2, t));    // Zeitraffer des Untergangs passend zum Sprechtempo
const shipZ = (t) => (t < TC ? -11 * (t - TC) : -60 * (1 - Math.exp(-(t - TC) * 11 / 60)));
const pitchAt = (t) => (t < T.sinkt - 0.05 ? 0 : lerp(0.035, 0.09, smooth(T.sinkt, T.schraeg, t)) + 0.1 * smooth(T.schraeg, TB, t));
const sinkAt = (t) => (t < T.sinkt - 0.05 ? 0 : lerp(-4, -9, smooth(T.sinkt, T.schraeg, t)) - 3 * smooth(T.schraeg, TB, t));
const listAt = (t) => (t < T.sinkt - 0.05 ? 0 : 0.012 + 0.03 * smooth(T.boote, TB, t));
function placeHalf(G, pz, pitch, roll, pw) { G.quaternion.setFromEuler(_e.set(-pitch, 0, roll)); G.position.copy(pw).sub(V(0, 0, pz).applyQuaternion(G.quaternion)); G.updateMatrixWorld(true); }
const Pb = V(0, 0, 0); let P0 = 0, R0 = 0;
function shipAt(t) {
  const bob = Math.sin(t * 0.5) * 0.04;
  if (t < TB) { const p = pitchAt(t), r = listAt(t), pw = V(0, sinkAt(t) + bob, shipZ(t)); placeHalf(F, 0, p, r, pw); placeHalf(A, 0, p, r, pw); F.visible = A.visible = true; return; }
  P0 = pitchAt(TB); R0 = listAt(TB); placeHalf(F, 0, P0, R0, V(0, sinkAt(TB) + Math.sin(TB * 0.5) * 0.04, shipZ(TB))); Pb.copy(F.localToWorld(V(0, 0, ZB)));
  const u = uOf(t);
  placeHalf(F, ZB, P0 + 0.55 * smooth(0, 3.5, u), R0, Pb.clone().add(V(0, -3 * smooth(0, 1, u) - 45 * smooth(0.8, 5, u), -5 * smooth(0, 4, u))));
  placeHalf(A, ZB, P0 - 0.1 * smooth(0, 1.2, u) + 1.42 * smooth(1, 5.5, u), R0 * (1 - smooth(0, 3, u)), Pb.clone().add(V(0, -50 * smooth(1, 6, u) - 130 * smooth(7, 11.5, u), 2 * smooth(0, 3, u))));
  F.visible = u < 6.5; A.visible = u < 12.5; }
const bergLocalZ = (t) => BERG0.z - shipZ(t);
function bergAt(t) { BERG.visible = t > T.eisberg - 0.5; if (t < T.sinkt - 0.05) BERG.position.set(BERG0.x + 18 * smooth(TC + 2.5, T.sinkt, t), BERG0.y, BERG0.z); else BERG.position.set(420, 2.5, -460); BERG.rotation.y = 0.3; }
const lightK = (t) => (t < TB - 0.55 ? 1 : t > TB + 0.15 ? 0 : (Math.sin(t * 57) > -0.2 ? 1 : 0.12) * (1 - smooth(TB - 0.2, TB + 0.15, t)));
const SHIPG = []; for (const G of [F, A]) G.traverse((o) => { if (o.isSprite) { SHIPG.push(o); o.userData.op = o.material.opacity; } });
for (const m of LITM) m.userData.ei = m.emissiveIntensity;
function lightsAt(t) { const k = lightK(t); for (const m of LITM) m.emissiveIntensity = m.userData.ei * k; for (const L of SHIPL) L.intensity = L.userData.i * k; for (const g of SHIPG) g.material.opacity = g.userData.op * k; }
// Sprung- und Wasserpunkte (deterministisch aus dem Schiffszustand)
const JT0 = T.spring + 0.35; shipAt(JT0);
const JUMP0 = A.localToWorld(V(11.75, BD + 1.62, 50)); const W0 = V(JUMP0.x + 6, 0, JUMP0.z + 1);
for (const R of ROCKETS) { shipAt(R.t0); R.base = F.localToWorld(V(12, BD + 3, -58)); }
const PP = W0.clone().add(V(26, 0, 8.5)); const CC = PP;
const PK = [[T.wasser, W0.x, W0.z], [lerp(T.wasser, T.messer, 0.55), W0.x + 22, W0.z + 7], [T.messer + 0.6, PP.x, PP.z]];
function PXZ(t) { let x = PK[0][1], z = PK[0][2]; for (let i = 0; i < PK.length - 1; i++) if (t >= PK[i][0]) { const u = smooth(PK[i][0], PK[i + 1][0], t); x = lerp(PK[i][1], PK[i + 1][1], u); z = lerp(PK[i][2], PK[i + 1][2], u); } return [x + Math.sin(t * 0.7) * 0.12, z + Math.cos(t * 0.53) * 0.1]; }
const talking = (who, t) => TALK.some((q) => q.who === who && t >= q.s && t <= q.e + 0.05);
const headW = (c) => { c.neck.updateMatrixWorld(true); return c.neck.localToWorld(V(0, 0.66, 0)); };
function deckPose(c, G, lp, yaw) { G.updateMatrixWorld(true); c.root.position.copy(G.localToWorld(lp.clone())); c.root.quaternion.copy(G.quaternion).multiply(QY(yaw)); }
// =====================================================================
// Spieler
// =====================================================================
const HANDICE = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), iceM); HANDICE.position.set(0, -1.15, 0.2); PL.arms[1].add(HANDICE);
const RAIL_P = V(11.55, BD, -34);
function playerAt(t) {
  const vest = t > T.sinkt - 0.05; const c = vest ? PLV : PL; PL.root.visible = !vest; PLV.root.visible = vest;
  resetPose(c); c.expr = "neutral"; c.talk = 0; c.closed = 0; HANDICE.visible = false;
  if (t < T.lachen) { deckPose(c, F, RAIL_P, Math.PI / 2); c.arms.forEach((a, i) => a.rotation.set(-1.0, 0, (i ? 1 : -1) * 0.12)); c.neck.rotation.x = 0.12;
    c.expr = t < T.kalt ? "smile" : t < T.eisberg ? "squint" : "shock"; if (t > T.kalt && t < T.eisberg) c.root.position.x += Math.sin(t * 50) * 0.008; if (t > T.eisberg) c.neck.rotation.y = 0.9; }
  else if (t < T.sinkt) { deckPose(c, F, V(3.2, 12, -97.5), -Math.PI / 2); c.expr = "laugh"; c.arms[1].rotation.set(-1.4, 0, -0.1); HANDICE.visible = true; c.arms[0].rotation.set(-0.4, 0, -0.3); }
  else if (t < T.bricht) { let p = V(11.35, BD, -36.2), yaw = Math.PI * 0.75; c.expr = "fear";
    if (t > T.frauen && t < T.schraeg) { yaw = Math.PI; c.arms[1].rotation.set(-1.5, 0, 0.1); c.expr = "shock"; }
    if (t > T.schraeg) { yaw = Math.PI / 2; c.arms.forEach((a) => a.rotation.set(-1.05, 0, 0)); }
    if (t > T.band) { p = V(9.6, BD, -23.5); yaw = -Math.PI / 2 - 0.3; c.expr = "neutral"; }
    deckPose(c, F, p, yaw); }
  else if (t < T.wasser) { deckPose(c, A, V(11.6, BD, 50), Math.PI / 2); c.arms.forEach((a) => a.rotation.set(-1.0, 0, 0)); c.expr = "fear"; }
  else { const [x, z] = PXZ(t); const h = waveH(x, z, t); let y = h - 1.2; if (t < T.wasser + 1.3) y = lerp(-2.8, h - 1.2, smooth(T.wasser, T.wasser + 1.3, t));
    const k = 1 - smooth(T.haende, T.still, t); // Kraft lässt nach
    c.root.position.set(x, y, z); c.root.rotation.order = "YXZ"; c.root.rotation.set(-0.12 - 0.75 * smooth(T.still + 0.8, T.einer, t), 0.6 + Math.sin(t * 0.2) * 0.05, 0); const w = t * 5.5;
    c.arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(lerp(-0.4, -0.9 + Math.sin(w + i) * 0.35, k), 0, s * lerp(1.0, 1.15 + Math.sin(w + i * 1.3) * 0.35, k)); });
    c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 8 + i * Math.PI) * 0.5 * k)); c.expr = t < T.haende ? "shock" : "fear"; c.talk = k * (0.15 + Math.abs(Math.sin(t * 7)) * 0.2);
    if (t > T.hilfe && t < T.umdreh) { c.expr = "shock"; c.talk = 0.5 + Math.abs(Math.sin(t * 9)) * 0.5; c.arms[1].rotation.set(-2.7 + Math.sin(t * 8) * 0.2, 0, -0.2); }
    c.root.position.x += Math.sin(t * 45) * 0.012 * smooth(T.messer, T.haende, t) * k; // Zittern
    c.closed = smooth(T.still + 0.4, T.tote - 0.1, t); if (c.closed > 0.5) { c.expr = "neutral"; c.talk = 0; } c.neck.rotation.x = -0.45 * smooth(T.tote, T.einer, t); c.neck.rotation.z = 0.2 * c.closed; c.root.position.y += 0.45 * smooth(T.still + 0.8, T.einer, t); }
  faceUpdate(c, t); return c; }
// POV-Arme (marineblaue Mantelärmel)
const POVA = new THREE.Group(); SEA.add(POVA);
const povArm = [-1, 1].map((s) => { const sh = new THREE.Group(); sh.position.set(s * 0.21, -0.27, 0.02); POVA.add(sh); const sl = mm(cap(0.065, 0.5), M("#22304e", { roughness: 0.8 }), 0, 0, -0.3); sl.rotation.x = Math.PI / 2; sh.add(sl);
  const hd = mm(ell(0.085, 0.07, 0.09), PSKIN, 0, 0, -0.66); sh.add(hd); return { sh, hd, s }; });
const POVICE = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), iceM); POVICE.position.set(0, 0.05, -0.76); povArm[1].sh.add(POVICE);
function povArms(mode, t) { POVA.visible = !!mode; POVICE.visible = mode === "ice"; if (!mode) return; POVA.position.copy(camera.position); POVA.quaternion.copy(camera.quaternion); POVA.updateMatrixWorld(true);
  for (const { sh, s } of povArm) { sh.rotation.set(0, 0, 0); sh.position.set(s * 0.21, -0.27, 0.02);
    if (mode === "tread") sh.rotation.set(-0.22 + Math.sin(t * 5.5 + s) * 0.12, s * (0.35 + Math.sin(t * 5.5 + s * 1.3) * 0.3), 0);
    if (mode === "rail") sh.rotation.set(0.02 + Math.sin(t * 1.3 + s) * 0.02, s * 0.12, 0);
    if (mode === "rub") { sh.rotation.set(0.1 + Math.sin(t * 9 + s) * 0.05, s * 0.28, 0); sh.position.z += Math.sin(t * 15 + s * 1.7) * 0.035; sh.position.y += Math.sin(t * 11 + s) * 0.01; }
    if (mode === "ice") { if (s > 0) sh.rotation.set(0.02 + Math.sin(t * 2) * 0.03, 0.22, 0); else sh.rotation.set(-0.5, 0.2, 0); }
    if (mode === "reach") { if (s > 0) sh.rotation.set(-0.12 + Math.sin(t * 9) * 0.03, 0.14 + Math.sin(t * 7) * 0.04, 0); else sh.rotation.set(-0.45, 0.25, 0); }
    if (mode === "fall") sh.rotation.set(0.8 + Math.sin(t * 13 + s) * 0.45, -s * (0.5 + Math.sin(t * 11 + s) * 0.2), 0);
    if (mode === "pale") { sh.rotation.set(0.24 + Math.sin(t * 1.1 + s) * 0.03, s * 0.12, 0); sh.position.y += 0.03; sh.position.x += Math.sin(t * 47 + s) * 0.004; sh.position.y += Math.sin(t * 53 + s * 2) * 0.004; }
    if (mode === "climb") { const ph = t * 4 + (s > 0 ? 1.6 : 0); sh.rotation.set(-0.02 + Math.sin(ph) * 0.2, s * 0.14, 0); sh.position.z -= Math.max(0, Math.sin(ph)) * 0.06; } } }
// =====================================================================
// Nebenfiguren
// =====================================================================
function lookoutAt(t) { const c = LOOKOUT; resetPose(c); c.root.position.set(0.35, 37.26, FM_Z - 1.6); c.root.rotation.y = Math.PI; c.expr = "neutral"; c.root.visible = t < T.sinkt;
  if (t > T.eisberg - 0.15) { c.expr = "shock"; c.arms[1].rotation.set(-2.55 + Math.sin(t * 9) * 0.06, 0, -0.1); c.arms[0].rotation.set(-1.6, 0, 0.2); c.neck.rotation.x = -0.1; }
  c.talk = talking("W", t) ? 0.35 + Math.abs(Math.sin(t * 13)) * 0.45 : 0; BELL.rotation.z = t > T.eisberg - 0.2 && t < T.zuspaet + 1 ? Math.sin(t * 17) * 0.55 : 0; faceUpdate(c, t); }
const CZ = -129.6, CY = dk(CZ) + 3.4;
const CZ2 = -112, CY2 = dk(CZ2) + 3.4;
function coupleAt(t) { const late = t > T.paar - 0.2 && t < T.platz; const vis = t < T.eisberg - 0.3 || late; COUPLE.forEach((c, i) => { c.root.visible = vis; if (!vis) return; resetPose(c); c.root.position.set(-0.08, late ? CY2 : CY, (late ? CZ2 : CZ) + i * 0.5); c.root.rotation.y = Math.PI; c.expr = "smile";
    if (i === 0) { c.arms.forEach((a, k) => a.rotation.set(-0.1, 0, (k ? 1 : -1) * (1.45 + Math.sin(t * 1.3 + k) * 0.05))); c.neck.rotation.x = -0.12; }
    else { c.arms.forEach((a, k) => a.rotation.set(-0.95, 0, (k ? -1 : 1) * 0.42)); c.neck.rotation.x = 0.05; c.neck.rotation.y = 0.25; c.root.position.x = 0.32; }
    faceUpdate(c, t); }); }
function officerAt(t) { const c = OFFICER; c.root.visible = t > T.sinkt - 0.05 && t < T.bricht + 0.4; if (!c.root.visible) return; resetPose(c); c.root.position.set(10.9, BD, -45.6); c.root.rotation.y = 0; c.expr = "fear";
  if (t > T.frauen - 0.2) { c.expr = "shock"; c.arms[1].rotation.set(0, 0, 1.45 + Math.sin(t * 6) * 0.06); c.arms[0].rotation.set(-1.6, 0, -0.7); c.neck.rotation.y = 0.15; }
  c.talk = talking("O", t) ? 0.35 + Math.abs(Math.sin(t * 12)) * 0.5 : 0; faceUpdate(c, t); }
function bandAt(t) { const vis = t > T.sinkt - 0.05 && t < T.bricht + 0.6; BAND.forEach((c, i) => { c.root.visible = vis; if (!vis) return; resetPose(c); const z = -22.6 + i * 1.6; c.root.position.set(6.3 - (i === 2 ? 0.4 : 0), BD, z); c.root.rotation.y = Math.PI / 2 - 0.08 * (i - 1.5); c.expr = i === 0 ? "neutral" : "smile";
    if (c.inst === "violin") { c.arms[0].rotation.set(-1.25, -0.2, -0.35); c.arms[1].rotation.set(-1.2 + Math.sin(t * 5.5 + i) * 0.22, 0, 0.75 + Math.sin(t * 5.5 + i) * 0.3); c.neck.rotation.z = 0.22; c.neck.rotation.x = 0.12; }
    else { c.root.position.y -= 0.3 * c.sc; c.legs.forEach((l, k) => l.rotation.set(-1.0, 0, (k ? -1 : 1) * 0.35)); c.arms[0].rotation.set(-1.9, 0, -0.15); c.arms[1].rotation.set(-0.9, 0, 0.5 + Math.sin(t * 4.2) * 0.35); c.neck.rotation.x = 0.25; }
    c.root.position.y += Math.abs(Math.sin(t * 2.2 + i)) * 0.01; faceUpdate(c, t); }); }
function wellAt(t) { const vis = t < T.sinkt - 0.05; for (const w of WELL) { const c = w.c; c.root.visible = vis; if (!vis) continue; resetPose(c); c.root.position.set(w.x, 12, w.z); c.root.rotation.y = w.yaw; c.expr = "neutral";
    if (t > T.lachen - 0.6) { const k = w.i % 3; c.expr = k === 1 ? "smile" : "laugh"; if (k === 0) POSE.laugh(c, t + w.i); if (k === 1) { c.legs[1].rotation.x = -0.9 * Math.max(0, Math.sin(t * 4 + w.i)); c.arms[0].rotation.set(-0.5, 0, -0.4); c.arms[1].rotation.set(-0.5, 0, 0.4); }
      if (k === 2) { c.arms.forEach((a, i) => a.rotation.set(-2.7 + Math.sin(t * 5 + i) * 0.15, 0, (i ? 1 : -1) * 0.25)); } } faceUpdate(c, t); } }
function crowdAt(t) { const vis = t > T.sinkt - 0.05 && t < T.bricht + 0.5; for (const w of CROWD) { const c = w.c; c.root.visible = vis; if (!vis) continue; resetPose(c); let x = w.x, z = w.z, yaw = w.yaw; c.expr = w.i % 3 ? "fear" : "shock";
    if (w.i % 4 === 1) POSE.talk(c, t); if (w.k === "kid") { c.arms[1].rotation.set(-2.2, 0, 0.3); }
    if (w.i < 2 && t > T.frauen) { const u = smooth(T.frauen, T.platz, t); x = lerp(w.x, 12.3, u); z = lerp(w.z, -40, u); walkPose(c, t * 7, 0.6 * (1 - u)); c.root.visible = t < T.platz - 0.1; }
    if (t > T.schraeg) { yaw = Math.PI / 2; c.arms.forEach((a) => a.rotation.set(-1.1, 0, 0)); x = Math.max(x, 11.4 - (w.i % 3) * 0.2); c.root.rotation.z = 0; }
    c.root.position.set(x, BD, z); c.root.rotation.y = yaw; faceUpdate(c, t); } }
function sternAt(t) { for (const w of STERNP) { const c = w.c; resetPose(c); c.root.position.set(w.x, 15.5, w.z); c.root.rotation.y = Math.PI; c.expr = "fear"; c.arms.forEach((a) => a.rotation.set(-2.6 + Math.sin(t * 3 + w.i) * 0.2, 0, 0)); faceUpdate(c, t); } }
function floatAt(t) { const vis = t > T.wasser - 0.2; const k = 1 - smooth(T.schreie, T.still, t); for (const q of FLOAT) { const c = q.c; c.root.visible = vis; if (!vis) continue; resetPose(c); c.root.rotation.order = "YXZ";
    const x = CC.x + Math.cos(q.a) * q.d, z = CC.z + Math.sin(q.a) * q.d; const h = waveH(x, z, t); const dead = q.i % 3 === 0 ? 1 : 1 - k;
    c.root.position.set(x + Math.sin(t * 0.3 + q.s) * 0.2, h - lerp(1.12 * c.sc / 0.62, 0.42, dead), z); c.root.rotation.set(-0.1 - 1.3 * dead, q.yaw + t * 0.01, Math.sin(t * 0.5 + q.s) * 0.06);
    const w = t * 5 + q.s; c.arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(lerp(-0.3, -1.6 + Math.sin(w + i) * 0.4, 1 - dead), 0, s * lerp(1.1, 1.3, 1 - dead)); });
    c.closed = dead; c.expr = dead > 0.5 ? "neutral" : "fear"; c.talk = (1 - dead) * Math.abs(Math.sin(t * 8 + q.s)) * 0.4; c.neck.rotation.x = -0.4 * dead; c.neck.rotation.z = (q.i % 2 ? 0.25 : -0.25) * dead; faceUpdate(c, t); } }
// Boote, Eis, Leck, Raketen, Trümmer
function boatsAt(t) { for (const q of BOATS) { let vis = true; if (t > T.sinkt - 0.05) vis = q === LB || (q.s > 0 && q.z === -51 && t < T.platz) || (q.s < 0 && q.z === -41); q.b.visible = vis; q.b.position.y = q.y0; }
  const low = 10.5 * ease.io(smooth(T.platz + 0.1, T.schraeg - 0.05, t)); LB.b.position.y = LB.y0 - low; LB.b.position.x = lerp(12.35, 15.6, smooth(T.platz - 0.5, T.platz + 0.1, t)); LB.b.visible = t < T.band; LB.b.occ.forEach((p, i) => { p.visible = t > T.frauen - 0.3 + i * 0.12; p.rotation.x = t > T.platz ? -0.35 : 0; });
  for (const { r, dz } of ROPE) { r.visible = LB.b.visible; const a = V(12.75, BD + 2.85, LB.z + dz), b = V(LB.b.position.x, LB.b.position.y + 0.5, LB.z + dz); r.position.copy(a).add(b).multiplyScalar(0.5); r.scale.y = Math.max(0.01, a.distanceTo(b)); r.rotation.z = Math.atan2(b.x - a.x, a.y - b.y); }
  const rr = smooth(T.sinkt - 0.1, T.bricht + 3, t); ROWB[0].visible = ROWB[1].visible = t > T.sinkt - 0.05;
  if (t < T.wasser) { ROWB[0].position.set(lerp(36, 95, rr), waveH(36, -40, t) + 0.05, lerp(-60, -10, rr)); ROWB[0].rotation.y = 0.9; ROWB[1].position.set(lerp(-34, -90, rr), 0.05, lerp(-30, 10, rr)); ROWB[1].rotation.y = -0.7; }
  else ROWB.forEach((b, i) => { const a = [0.35, -0.55][i], dd = [lerp(26, 62, smooth(T.hilfe - 2, T.ende, t)), lerp(48, 90, smooth(T.wasser, T.ende, t))][i]; const x = PP.x + Math.cos(a) * dd, z = PP.z + Math.sin(a) * dd; b.position.set(x, waveH(x, z, t) + 0.05, z); b.rotation.set(0, Math.atan2(Math.cos(a), Math.sin(a)), Math.sin(t * 0.9 + i) * 0.03); });
  ROWB.forEach((b) => b.occ.forEach((p) => (p.visible = true))); }
function iceAt(t) { for (const q of ICE) { const t0 = TC + 0.2 + q.d * 0.7; q.m.visible = t > t0; if (!q.m.visible) continue; const u = clamp((t - t0) / 0.55); q.m.position.y = q.y0 + 9 * (1 - u) * (1 - u); }
  drops.visible = t > TC && t < TC + 4 && t < T.lachen; if (drops.visible) { const r = mulberry32(17); for (let i = 0; i < DROP_N; i++) { const ts = TC + i * 0.09, dt = t - ts; const x = BERG.position.x - 9 + r() * 3, z = BERG.position.z + (r() - 0.5) * 16, y0 = 6 + r() * 12; const y = y0 - 4.9 * dt * dt; const s = 0.25 + r() * 0.5;
      _s.setScalar(dt > 0 && y > -1 ? s : 0); _p.set(x - dt * 1.5, y, z); _q2.setFromEuler(_e.set(dt * 3 + i, i, 0)); _m.compose(_p, _q2, _s); drops.setMatrixAt(i, _m); } _s.set(1, 1, 1); drops.instanceMatrix.needsUpdate = true; }
  const bz = bergLocalZ(t); for (const g of GASH) g.g.visible = t > TC && g.z < Math.min(bz, -74); }
function rocketsAt(t) { rocketL.intensity = 0; for (const R of ROCKETS) { const dt = t - R.t0; const on = dt > 0 && dt < 3.6 && t < TB; R.trail.visible = on && dt < 1.1; R.stars.forEach((s) => (s.visible = on && dt >= 1.1)); if (!on) continue;
    const base = R.base;
    const rise = 62 * ease.out(clamp(dt / 1.1)); R.trail.position.set(base.x + dt * 3, base.y + rise, base.z); R.trail.scale.setScalar(3 + Math.sin(t * 40) * 0.6);
    if (dt >= 1.1) { const b = dt - 1.1; const c = V(base.x + 3.3, base.y + 62, base.z); const r = mulberry32(R.seed); const fade = 1 - smooth(0.6, 2.5, b);
      R.stars.forEach((s) => { const a = r() * 6.283, el = (r() - 0.3) * 1.6, sp = 10 + r() * 8; const k = 1 - Math.exp(-b * 2.6); s.position.set(c.x + Math.cos(a) * Math.cos(el) * sp * k, c.y + Math.sin(el) * sp * k - 2.5 * b * b, c.z + Math.sin(a) * Math.cos(el) * sp * k); s.material.opacity = 0.95 * fade; s.scale.setScalar(3.2 * (0.6 + fade * 0.4)); });
      rocketL.position.copy(c); rocketL.intensity = Math.max(rocketL.intensity, 260 * fade * (b < 0.15 ? b / 0.15 : 1)); } } }

function debrisAt(t) { const vis = t > T.wasser - 0.2; for (const q of DEBRIS) { q.m.visible = vis; if (!vis) continue; const x = CC.x + Math.cos(q.a) * q.d, z = CC.z + Math.sin(q.a) * q.d; const h = waveH(x, z, t);
    if (Math.hypot(x - PP.x, z - PP.z) < 2.6) { q.m.visible = false; continue; } q.m.position.set(x + Math.sin(t * 0.3 + q.s) * 0.3, h + (q.chair ? -0.25 : 0.02), z); q.m.rotation.set(Math.sin(t * 0.8 + q.s) * 0.08 + (q.chair ? 1.2 : 0), q.ry + t * 0.02, Math.cos(t * 0.6 + q.s) * 0.08); }
  VIOLIN.visible = vis; const vx = CC.x + 1.2, vz = CC.z + 0.6; VIOLIN.position.set(vx, waveH(vx, vz, t) + 0.04, vz); VIOLIN.rotation.set(Math.sin(t) * 0.05, 0.8 + t * 0.03, 0); }
// =====================================================================
// Kamera-Helfer
// =====================================================================
const UPW = V(0, 1, 0);
function camLocal(G, pos, tgt, fov, worldUp = false, roll = 0) { G.updateMatrixWorld(true); camera.position.copy(G.localToWorld(pos.clone())); camera.up.copy(worldUp ? UPW : V(0, 1, 0).applyQuaternion(G.quaternion)); camera.lookAt(tgt.isWorld ? tgt : G.localToWorld(tgt.clone())); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
const Wd = (v) => { v.isWorld = true; return v; };
function splineLocal(G, lt, d, pts, tgts, e, fov0, fov1, worldUp = false) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal").getPoint(u); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal").getPoint(u) : tgts[0].clone(); if (tgts[0].isWorld) Tt.isWorld = true; camLocal(G, P, Tt, lerp(fov0, fov1, u), worldUp); }
function povLocal(G, lp, yaw, pitch, fov, roll = 0) { const dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); camLocal(G, lp, lp.clone().add(dir), fov, false, roll); st.pov = true; }
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); camera.position.copy(new THREE.CatmullRomCurve3(pts, false, "centripetal").getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal").getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
function look(pos, tgt, fov) { camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(tgt); camera.fov = fov; camera.updateProjectionMatrix(); }
const EYE = BD + 1.62;
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f) => S.push({ s, e, f });
const ST0 = { gash: false, pov: false, arms: null, uw: null, dark: 0, vig: 0.5, sat: 1, warm: 0, breath: 0, fill: 0, fog: null, lit: false, star: 1 };
const st = { ...ST0 };
// 1) Luftaufnahme: die leuchtende Titanic auf dem schwarzen, spiegelglatten Meer – Sturzflug zur Reling
shot(0, T.deck, (lt, t, d) => splineLocal(F, lt, d, [V(150, 95, -300), V(72, 50, -150), V(27, 25, -54), V(15.6, 22.2, -37.5)], [V(0, 14, -60), V(4, 18, -50), V(10, 20.5, -38), V(11.6, 21.1, -34)], ease.io, 54, 46, true));
// 2) Du an der Reling (Gesicht, Lichter hinter dir)
shot(T.deck, T.bord, (lt, t, d) => { st.fill = 2.4; { const hw2 = headW(PL); splineLocal(F, lt, d, [V(15.0, 21.95, -32.0), V(14.3, 21.75, -32.7)], [Wd(hw2.clone().add(V(0, 0.05, 0)))], ease.sine, 40, 38, true); hand(t, 0.015); }; });
// 3) Ego: über die Reling aufs spiegelglatte Meer
shot(T.glatt, lerp(T.glatt, T.kalt, 0.45), (lt, t, d) => { povLocal(F, V(11.6, EYE, -34), Math.PI / 2 - 0.3 + lt * 0.06, lerp(-0.45, -0.1, ease.sine(clamp(lt / d))), 62); st.arms = "rail"; st.breath = 0.5; hand(t, 0.01); });
// 4) Ganz vorne am Bug: ein Liebespaar breitet die Arme aus – über ihnen nur Sterne, kein Mond
shot(lerp(T.glatt, T.kalt, 0.45), T.kalt, (lt, t, d) => { st.fill = 2.4; const u = ease.sine(clamp(lt / d)); const a = lerp(-0.5, 0.35, u); camLocal(F, V(Math.sin(a) * 4.6, CY + lerp(1.0, 1.3, u), CZ - Math.cos(a) * 4.6), V(0, CY + 1.25, CZ + 0.3), 50, true); hand(t, 0.01); });
// 5) Ego: eiskalt – Hände reiben, Atemwolken
shot(T.kalt, T.warn, (lt, t, d) => { povLocal(F, V(11.6, EYE, -34), Math.PI / 2 - 0.12, -0.22, 60); st.arms = "rub"; st.breath = 1; hand(t, 0.012); });
// 6) Krähennest: der Ausguck schreit und läutet
shot(T.eisberg, T.voraus + 0.75, (lt, t, d) => { st.fill = 2.4; { const h = headW(LOOKOUT); splineLocal(F, lt, d, [V(2.6, 37.9, FM_Z - 6.4), V(2.1, 38.1, FM_Z - 5.6)], [Wd(h.clone().add(V(0, -0.35, 0)))], ease.sine, 46, 42, true); hand(t, 0.02); }; });
// 7) Ego vom Ausguck: der Eisberg taucht aus der Dunkelheit auf
shot(T.voraus + 0.75, T.zuspaet, (lt, t, d) => { const bl = F.worldToLocal(BERG.position.clone()); const e = V(0.35, 38.85, FM_Z - 1.9); povLocal(F, e, Math.atan2(bl.x - e.x, bl.z - e.z), Math.atan2(bl.y + 4 - e.y, Math.hypot(bl.x - e.x, bl.z - e.z)), lerp(62, 40, ease.out(clamp(lt / d)))); hand(t, 0.03); });
// 8) Luft: zu spät – der Bug läuft auf den Eisberg zu
shot(T.zuspaet, T.schramm, (lt, t, d) => { camSpline(lt, d, [V(78, 50, -182), V(68, 42, -172)], [V(10, 2, -130)], ease.sine, 50, 46); });
// 9) Wasserlinie: das Eis schrammt am Rumpf entlang
shot(T.schramm, T.reisst, (lt, t, d) => { look(V(20.6, 2.7, -169), V(14, 4.5, -140 + lt * 2), 54); shakeCam(t, 0.05 + 0.04 * smooth(0, 0.3, lt)); });
// 10) Unter Wasser: der Rumpf reißt auf
shot(T.reisst, T.kessel, (lt, t, d) => { splineLocal(F, lt, d, [V(8.5, -3.4, -143), V(9.6, -3.8, -139)], [V(12.8, -4.4, -112)], ease.sine, 62, 58, true); st.uw = true; st.fog = 0.03; st.fill = 60; st.gash = true; shakeCam(t, 0.025); });
// 11) Vorderdeck: die Leute lachen und spielen mit dem Eis
shot(T.lachen, lerp(T.lachen, T.sinkt, 0.55), (lt, t, d) => { st.fill = 2.4; { const a = lerp(-0.55, 0.55, ease.sine(clamp(lt / d))); camLocal(F, V(3 + 6.2 * Math.cos(a), 14.3, -98 + 6.2 * Math.sin(a)), V(1.5, 12.9, -98.5), 52, true); hand(t, 0.02); }; });
// 12) Ego: du hältst einen Eisbrocken
shot(lerp(T.lachen, T.sinkt, 0.55), T.sinkt, (lt, t, d) => { povLocal(F, V(3.2, 12 + 1.62, -97.5), -Math.PI / 2 + 0.12 + lt * 0.05, -0.12, 60); st.arms = "ice"; hand(t, 0.012); });
// 13) Eine Stunde später: Bug sackt ab, Notrakete
shot(T.sinkt, lerp(T.sinkt, T.boote, 0.5), (lt, t, d) => { camSpline(lt, d, [V(-72, 3.2, -215), V(-66, 3.6, -208)], [V(0, 12, -120)], ease.sine, 48, 46); });
// 14) Ego: Blick nach oben – Notrakete über den Schornsteinen
shot(lerp(T.sinkt, T.boote, 0.5), T.boote, (lt, t, d) => { povLocal(F, V(10.6, EYE, -37.5), 3.05 + lt * 0.05, lerp(0.85, 0.98, lt / d), 66); hand(t, 0.012); });
// 15) Von oben: zu wenige Rettungsboote, Menschen mit Schwimmwesten
shot(T.boote, T.sos, (lt, t, d) => { st.fill = 2.4; splineLocal(F, lt, d, [V(18.8, 29.5, -21), V(18.2, 27.2, -30)], [V(9.5, 20, -38), V(10, 20, -44)], ease.sine, 50, 46, true); });
// 16) Offizier: „Frauen und Kinder zuerst!“
shot(T.frauen, T.paar, (lt, t, d) => { st.fill = 2.4; { const h = headW(OFFICER); splineLocal(F, lt, d, [V(9.9, BD + 1.8, -42.8), V(10.15, BD + 1.72, -43.35)], [Wd(h.clone().add(V(0, -0.05, 0)))], ease.sine, 44, 40, true); hand(t, 0.015); }; });
// 17) Ego: das Boot wird ohne dich heruntergelassen
shot(T.platz, T.schraeg, (lt, t, d) => { povLocal(F, V(12.8, EYE - 0.3, -40.2), Math.PI / 2 + 0.15, lerp(-1.15, -1.3, lt / d), 66); st.arms = "reach"; hand(t, 0.01); });
// 18) Das Deck wird immer schräger (Horizont gerade, Deck kippt)
shot(T.schraeg, T.band, (lt, t, d) => { splineLocal(F, lt, d, [V(-9.6, BD + 1.1, -22), V(-10.0, BD + 1.0, -25)], [V(-12.5, BD - 2.5, -88)], ease.sine, 60, 58, true); hand(t, 0.012); });
// 19) Die Kapelle spielt weiter
shot(T.band, T.bricht, (lt, t, d) => { st.fill = 2.4; { const a = lerp(-0.6, 0.45, ease.sine(clamp(lt / d))); camLocal(F, V(6.2 + 4.3 * Math.cos(a), BD + 1.75, -20.2 + 4.3 * Math.sin(a)), V(6.0, BD + 1.35, -20.2), 48, true); hand(t, 0.012); }; });
// 20) Totale: Lichter gehen aus, die Titanic bricht in zwei Teile
shot(T.bricht, T.spring, (lt, t, d) => { camSpline(lt, d, [V(125, 9, 30), V(116, 10, 32)], [V(0, 8, -30)], ease.sine, 48, 46); if (t > TB) shakeCam(t, 0.25 * (1 - smooth(TB, TB + 1.6, t))); });
// 21) Ego: du springst
shot(T.spring, T.wasser, (lt, t, d) => { if (t < JT0) { povLocal(A, V(11.75, EYE, 50), Math.PI / 2, -0.7 + Math.sin(t * 3) * 0.03, 64); st.arms = "rail"; shakeCam(t, 0.006); return; }
  const u = clamp((t - JT0) / (T.wasser - JT0)); const p = V(lerp(JUMP0.x, W0.x, ease.out(u)), lerp(JUMP0.y, 0.25, ease.in(u)), lerp(JUMP0.z, W0.z, u)); const pitch = lerp(-0.55, -1.25, u);
  camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(p.clone().add(V(Math.cos(pitch), Math.sin(pitch), 0.1))); camera.rotateZ(Math.sin(u * 3) * 0.25); camera.fov = 70; camera.updateProjectionMatrix(); st.pov = true; st.arms = "fall"; });
// 22) Unter Wasser: minus zwei Grad
shot(T.wasser, lerp(T.wasser, T.messer, 0.5), (lt, t, d) => { const u = lt / d; camera.position.set(W0.x, lerp(-2.6, -0.8, u), W0.z); camera.up.set(0, 1, 0); camera.lookAt(W0.x + 1.2 + Math.sin(t * 3) * 0.4, 1.5, W0.z + 0.6); camera.fov = 72; camera.updateProjectionMatrix(); camera.rotateZ(Math.sin(t * 4) * 0.2); st.pov = true; st.uw = true; st.arms = "tread"; st.fill = 0.6; });
// 23) Ego: das Heck steht senkrecht in der Nacht
shot(lerp(T.wasser, T.messer, 0.5), T.messer + 0.1, (lt, t, d) => { const [x, z] = PXZ(t); const h = waveH(x, z, t); camera.position.set(x, h + 0.32 + Math.sin(t * 2.2) * 0.05, z); A.updateMatrixWorld(true); const tg = A.localToWorld(V(0, 10, 100)); const yaw = Math.atan2(tg.x - x, tg.z - z);
  camera.up.set(0, 1, 0); camera.lookAt(x + Math.sin(yaw), camera.position.y + 0.62, z + Math.cos(yaw)); camera.fov = 70; camera.updateProjectionMatrix(); camera.rotateZ(Math.sin(t * 2.6) * 0.05); st.pov = true; st.arms = "tread"; st.breath = 1; hand(t, 0.02); });
// 24) Nah: es sticht wie tausend Messer
shot(T.messer + 0.1, T.heck, (lt, t, d) => { st.fill = 2.4; const h = headW(PLV); const yaw = PLV.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(fw.z, 0, -fw.x); const c = h.clone().add(fw.multiplyScalar(lerp(2.7, 2.2, lt / d))).add(sd.multiplyScalar(0.55)); c.y = Math.max(waveH(c.x, c.z, t) + 0.25, h.y + 0.1); look(c, h.clone().add(V(0, 0.02, 0)), 44); shakeCam(t, 0.006); st.breath = 1; });
// 25) Froschperspektive knapp über dem Wasser: du schreist um Hilfe
shot(T.hilfe, T.umdreh, (lt, t, d) => { st.fill = 2.4; const h = headW(PLV); const yaw = PLV.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(fw.z, 0, -fw.x); const c = h.clone().add(fw.multiplyScalar(lerp(3.3, 2.8, lt / d))).add(sd.multiplyScalar(-1.0)); c.y = waveH(c.x, c.z, t) + 0.22; look(c, h.clone().add(V(0, 0.15, 0)), 46); shakeCam(t, 0.008); st.breath = 1; });
// 26) Ego: die Laternen der Rettungsboote entfernen sich
shot(T.umdreh, T.haende, (lt, t, d) => { const [x, z] = PXZ(t); const h = waveH(x, z, t); camera.position.set(x, h + 0.3 + Math.sin(t * 2) * 0.04, z); const b = ROWB[0].position; camera.up.set(0, 1, 0); camera.lookAt(b.x, b.y + 1.0, b.z); camera.fov = lerp(60, 48, ease.sine(clamp(lt / d))); camera.updateProjectionMatrix(); camera.rotateZ(Math.sin(t * 2.4) * 0.04); st.pov = true; st.arms = "reach"; st.breath = 0.8; hand(t, 0.015); });
// 27) Ego: deine Hände – weiß, zitternd, gefühllos
shot(T.haende, T.schreie, (lt, t, d) => { const [x, z] = PXZ(t); const h = waveH(x, z, t); camera.position.set(x, h + 0.62, z); camera.up.set(0, 1, 0); camera.lookAt(x + Math.sin(0.6) * 1, h + 0.62 - lerp(0.5, 0.6, lt / d), z + Math.cos(0.6) * 1); camera.fov = 70; camera.updateProjectionMatrix(); st.pov = true; st.arms = "pale"; st.breath = 0.6; st.lit = true; st.fill = 1.2; st.sat = 0.6; st.vig = 0.8; hand(t, 0.006); });
// 28) Hohe Totale: hunderte treibende Menschen, die Boote weit weg
shot(T.schreie, T.carp, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); camSpline(lt, d, [PP.clone().add(V(-22, 9, -18)), PP.clone().add(V(-26, 12, -14))], [PP.clone().add(V(10, 0, 6))], ease.sine, 50, 48); st.sat = 0.7; st.vig = 0.7; });
// 29) Nah: deine Augen fallen zu
shot(T.still, T.tote, (lt, t, d) => { st.fill = 2.0; const h = headW(PLV); const yaw = PLV.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(fw.z, 0, -fw.x); const c = h.clone().add(fw.multiplyScalar(lerp(3.0, 2.5, ease.sine(clamp(lt / d))))).add(V(0, lerp(0.1, 0.45, ease.sine(clamp(lt / d))), 0)); look(c, h.clone().add(V(0, -0.02, 0)), 42); st.sat = 0.6; st.vig = 0.85; });
// 30) Vogelperspektive: Drohne steigt über das Feld der Schwimmwesten
shot(T.tote, T.einer, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); const p = V(CC.x + 2, lerp(9, 42, u), CC.z + 1); camera.position.copy(p); camera.up.set(Math.sin(0.4 + u * 0.3), 0, -Math.cos(0.4 + u * 0.3)); camera.lookAt(p.x, 0, p.z - 0.01); camera.fov = 52; camera.updateProjectionMatrix(); st.sat = 0.4; st.vig = 0.8; st.star = 0.2; });
// 31) Von oben auf dich: einer von ihnen – Kamera zieht langsam hoch
shot(T.einer, T.frage, (lt, t, d) => { st.star = 0.2; const h = headW(PLV); const u = ease.sine(clamp(lt / d)); const yaw = PLV.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(fw.z, 0, -fw.x); const c = h.clone().add(fw.multiplyScalar(0.6)).add(V(0, lerp(2.2, 6.5, u), 0)); camera.position.copy(c); camera.up.copy(fw); camera.lookAt(h); camera.fov = 44; camera.updateProjectionMatrix(); st.sat = 0.45; st.vig = 0.85; });
// 32) Leeres, stilles Meer unter den Sternen
shot(T.frage, DURATION + 1, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); const p = PP.clone().add(V(-60, 1.4 + u * 0.6, 40)); look(p, p.clone().add(V(-Math.cos(0.4), lerp(0.03, 0.28, u), Math.sin(0.4))), 56); st.sat = 0.6; st.vig = 0.7; });

// ===== Verlängerung (> 1 min) =====
const CARPL = new THREE.Group(); for (let i = 0; i < 11; i++) { const g = glow(i % 4 ? "#ffd9a0" : "#ff6a4a", i % 4 ? 7 : 9, 0.95); g.position.set((i - 5) * 6, i % 3 ? 4 : 9, 0); CARPL.add(g); } CARPL.position.copy(PP.clone().add(V(-640, 0, -560))); SEA.add(CARPL); CARPL.visible = false;
const WM = (lt, d) => lerp(0, 1, ease.sine(clamp(lt / d)));
shot(T.bord, T.glatt, (lt, t, d) => { st.fill = 2.4; splineLocal(F, lt, d, [V(-58, 24, -125), V(-50, 19, -45)], [V(0, 12, -95), V(0, 12, -25)], ease.sine, 50, 50); });
const WM1 = lerp(T.warn, T.eisberg, 0.5);
shot(T.warn, WM1, (lt, t, d) => { splineLocal(F, lt, d, [V(-16, 4.5, -182), V(-11, 5.5, -170)], [V(0, 11, -120)], ease.sine, 54, 52); hand(t, 0.03); });
shot(WM1, T.eisberg, (lt, t, d) => { st.fill = 2.4; splineLocal(F, lt, d, [V(22, 44, -40), V(16, 40, -62)], [V(0, 12, -105), V(0, 12, -118)], ease.sine, 54, 52); });
shot(T.kessel, T.lachen, (lt, t, d) => { splineLocal(F, lt, d, [V(15.5, -6.5, -96), V(14.6, -5.8, -104)], [V(12.6, -4.4, -126)], ease.sine, 56, 52); hand(t, 0.02); });
shot(T.sos, T.rak, (lt, t, d) => { camSpline(lt, d, [V(-86, 5, -120), V(-80, 5.6, -112)], [V(0, 12, -70)], ease.sine, 46, 44); });
shot(T.rak, T.fern, (lt, t, d) => { camSpline(lt, d, [V(-62, 4, -58), V(-57, 4.4, -62)], [V(8, 32, -110)], ease.sine, 56, 54); });
shot(T.fern, T.frauen, (lt, t, d) => { povLocal(F, V(12.6, EYE, -44), Math.PI / 2 + 0.25 - lt * 0.05, -0.02, 58); hand(t, 0.01); });
shot(T.paar, T.platz, (lt, t, d) => { st.fill = 2.4; const a = lerp(-2.3, -1.2, ease.sine(clamp(lt / d))); camLocal(F, V(-0.08 + 4.6 * Math.cos(a), CY2 + 1.4, CZ2 + 0.25 + 4.6 * Math.sin(a)), V(-0.08, CY2 + 1.05, CZ2 + 0.25), 50, true); });
shot(T.heck, T.weg, (lt, t, d) => { camSpline(lt, d, [V(98, 3.5, 42), V(92, 3.8, 38)], [V(0, 24, -25)], ease.sine, 50, 48); st.sat = 0.8; });
shot(T.weg, T.hilfe, (lt, t, d) => { camSpline(lt, d, [V(72, 2.2, 66), V(68, 2.0, 62)], [V(0, 10, -15)], ease.sine, 46, 44); st.sat = 0.75; });
shot(T.carp, T.spaet, (lt, t, d) => { const c = PP.clone().add(V(-6, 1.1 + Math.sin(t * 1.2) * 0.12, 8)); look(c, CARPL.position.clone().add(V(0, 30 - lt * 2, 0)), lerp(40, 34, WM(lt, d))); st.sat = 0.6; st.vig = 0.7; });
shot(T.spaet, T.still, (lt, t, d) => { camSpline(lt, d, [PP.clone().add(V(16, 7, 14)), PP.clone().add(V(12, 6, 10))], [PP.clone()], ease.sine, 50, 48); st.sat = 0.55; st.vig = 0.75; });
// =====================================================================
// Rendern
// =====================================================================
function gashBubbles(t) { const r = mulberry32(8); const bz = Math.min(bergLocalZ(t), -74); for (let i = 0; i < BUB_N; i++) { const z = -127 + r() * (bz + 127); const ph = (r() + t * (0.8 + r())) % 1; const x = hw(z) + 0.1 + (1 - ph) * (1.5 + r() * 2.5); const y = -4 + (r() - 0.5) * 1.6 + Math.sin(t * 5 + i) * 0.1;
    _p.copy(F.localToWorld(V(x, y, z + (r() - 0.5)))); _s.setScalar((0.03 + r() * 0.06) * (0.4 + ph)); _m.compose(_p, _qi, _s); bubbles.setMatrixAt(i, _m); } _s.set(1, 1, 1); bubbles.instanceMatrix.needsUpdate = true; }
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  Object.assign(st, ST0);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.5;
  oceanM.envMapIntensity = t > T.wasser - 0.1 ? 0 : 0.12; seaU.uT.value = t; shipAt(t); bergAt(t); lightsAt(t);
  const pc = playerAt(t); coupleAt(t); lookoutAt(t); officerAt(t); bandAt(t); wellAt(t); crowdAt(t); sternAt(t); floatAt(t); boatsAt(t); iceAt(t); rocketsAt(t); debrisAt(t); CARPL.visible = t > T.carp - 0.2;
  CHAIRS.forEach((q, i) => { q.c.position.z = q.z - (t > T.schraeg ? (i < 2 ? 3.5 : 1.5) * ease.in(smooth(T.schraeg, T.bricht, t)) : 0); });
  PSKIN.color.set("#efc2a1").lerp(new THREE.Color("#a8b4c4"), 0.75 * smooth(T.haende - 0.5, T.tote, t));
  SEA.updateMatrixWorld(true);
  s.f(lt, t, d);
  SEA.updateMatrixWorld(true);
  const cp = camera.position; const under = st.uw ?? cp.y < waveH(cp.x, cp.z, t) - 0.03;
  // Spieler im POV ausblenden
  if (st.pov) { PL.root.visible = false; PLV.root.visible = false; } povArms(st.pov ? st.arms : null, t);
  // Splash beim Sprung
  splash.visible = false; if (t > T.wasser - 0.05 && t < T.wasser + 1.7 && !under) { splash.visible = true; updateSplash(V(W0.x, 0, W0.z), t - T.wasser + 0.05, 1.2); }
  // Funken beim Bruch
  sparks.visible = t > TB - 0.1 && t < TB + 2; if (sparks.visible) updateSparks(Pb.clone().add(V(13, 10, 0)), t - TB + 0.1);
  // Atem
  breath.visible = st.breath > 0; if (breath.visible) { const fw = new THREE.Vector3(); camera.getWorldDirection(fw); const ph = (t * 0.55) % 1; const pos = st.pov ? cp.clone().add(fw.clone().multiplyScalar(0.45 + ph * 0.5)).add(V(0, -0.1 + ph * 0.12, 0)) : headW(pc).add(V(0, -0.15 + ph * 0.25, 0)).add(V(Math.sin(pc.root.rotation.y), 0, Math.cos(pc.root.rotation.y)).multiplyScalar(0.45 + ph * 0.4));
    breath.position.copy(pos); breath.scale.setScalar((st.pov ? 0.35 : 0.5) + ph * 0.6); breath.material.opacity = 0.13 * st.breath * Math.sin(ph * Math.PI); }
  // Morgengrauen
  const dawn = 0; skyU.dawn.value = dawn; seaU.uDawn.value = dawn; skyU.time.value = t;
  sHemi.color.set("#4a5a86").lerp(new THREE.Color("#c8a8bc"), dawn); sHemi.groundColor.set("#04070c").lerp(new THREE.Color("#3a3040"), dawn); sHemi.intensity = lerp(0.42, 1.0, dawn); starL.intensity = 0.32 * st.star; dawnL.intensity = 1.6 * dawn;
  // Nebel/Unterwasser
  if (under) { SEA.fog.color.copy(FOG_UNDER); SEA.fog.density = st.fog ?? 0.09; skyU.fogC.value.copy(FOG_UNDER); g.sat.value = 0.75; g.vig.value = 0.8; bubbles.visible = true; const fw = new THREE.Vector3(); camera.getWorldDirection(fw); if (st.gash) gashBubbles(t); else updateBubbles(t, cp, fw); camFill.decay = 1; } else camFill.decay = 1.4; if (under) {
  } else { SEA.fog.color.copy(FOG_AIR).lerp(FOG_DAWN, dawn); SEA.fog.density = lerp(0.0011, 0.00055, dawn); skyU.fogC.value.copy(SEA.fog.color); bubbles.visible = false; }
  // Licht an der Kamera
  camFill.position.copy(cp).add(under ? V(0, -0.6, 0.3) : V(0, 1.0, 0.3)); camFill.intensity = st.pov && !under && !st.lit ? 0 : st.fill * (1 - dawn * 0.6); camFill.distance = under ? 30 : 14;
  g.dark.value = st.dark; g.vig.value = Math.max(g.vig.value, st.vig); if (st.pov && !under) g.vig.value = Math.max(g.vig.value, 0.6); g.sat.value = Math.min(g.sat.value, st.sat); g.warm.value = st.warm;
  camera.near = st.pov ? 0.04 : 0.08; camera.far = 9000; camera.updateProjectionMatrix();
  seaU.uOff.value.set(Math.round(cp.x * 4) / 4, Math.round(cp.z * 4) / 4);
  bloom.strength = 0.6; bloom.threshold = 0.82;
  rpass.scene = SEA; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(SEA, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
