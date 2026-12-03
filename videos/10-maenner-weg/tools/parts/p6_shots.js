
// =====================================================================
// Zeitebenen + Figuren (alles reine Funktion von t)
// =====================================================================
const eraAt = (t) => (t < T.y1 ? 0 : t < T.y10 ? 1 : t < T.y25 ? 10 : 25);
let curEra = -1;
function setEra(e) {
  if (e === curEra) return; curEra = e;
  ERA1.visible = e === 1; ERA10.visible = e === 10; ERA25.visible = e === 25; ERA300.visible = false;
  RENT.visible = e === 1; GATE.rotation.y = e === 1 ? -1.9 : 0; NSIGN.visible = false; KSIGN.visible = true;
  AWN.userData.m.color.set("#ffffff"); CUPS.forEach((c) => (c.visible = true));
  BIKE.g.visible = e < 10; HOOD.visible = e === 10;
  hemi.intensity = e === 25 ? 0.9 : 0.8; TOWN.fog.color.set(e === 25 ? "#d8ecff" : "#cfe8ff");
}
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
function hide(c) { c.root.visible = false; }
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); }
function sit(c, x, z, yaw, y = 0.07) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.legs.forEach((l) => (l.rotation.x = -1.45)); }
function stand(c, x, z, yaw) { show(c); c.root.position.set(x, 0, z); c.root.rotation.y = yaw; }
function walk(c, x, z, yaw, t, sp = 1) { stand(c, x, z, yaw); walkPose(c, t * 6.5 * sp + c.o.seed, 0.9, 0.9); }
const tableArms = (c, t) => { c.arms[0].rotation.set(-1.15, 0, 0.15); c.arms[1].rotation.set(-1.15, 0, -0.15); };
const SEATA = V(TA.x - 0.95, 0, TA.z), SEATB = V(TA.x + 0.95, 0, TA.z);
const POOFT = (c, i) => T.poof + hash(i, 9) * 0.18;
// Fahrzeuge
const CRASH_U = T.crash - T.poof;
function carPose(t, e) {
  if (e >= 10) return { x: 2, z: 10.8, yaw: -Math.PI / 2, k: 0 };
  const u = Math.min(t - T.poof, 99); if (u < 0) return { x: 6 - 7 * u, z: 10, yaw: -Math.PI / 2, k: 0 };
  const uu = Math.min(u, CRASH_U), st = smooth(0.2, 1.3, uu); let x = 6 - 7.5 * uu, z = 10 + 1.6 * st, yaw = -Math.PI / 2 + 0.35 * st;
  if (u > CRASH_U) { const b = 1 - Math.exp(-(u - CRASH_U) * 7); x += 0.35 * b; yaw += 0.18 * b; }
  return { x, z, yaw, k: u > CRASH_U ? 1 : 0 };
}
const bikeX = (t) => { const u = t - T.poof; return u < 0 ? -6 + 4.5 * u : -6 + 4.5 * Math.min(u, 1.1) - 2.0 * Math.min(u, 1.1) ** 2; };
function women(t, e) {
  for (const c of [WA, WB, WA2, WB2]) hide(c);
  if (t >= T.y1 && t < T.y25) {
    // Ära 1/10: Einzelszenen
    if (t >= T.spinne && t < T.muell) { const p = V(0.9, -200 + 0.59, -0.8); stand(WA, p.x, p.z, -0.81); WA.root.position.y = p.y; WA.expr = "fear"; WA.arms[0].rotation.set(-2.7 + Math.sin(t * 18) * 0.15, 0, 0.5); WA.arms[1].rotation.set(-2.7 - Math.sin(t * 18) * 0.15, 0, -0.5); WA.legs[0].rotation.x = Math.max(0, Math.sin(t * 9)) * -0.5; WA.root.position.y += Math.abs(Math.sin(t * 9)) * 0.05; WA.neck.rotation.x = 0.35; WA.talk = talkAmt(t, "A"); }
    if (t >= T.muell && t < T.knast) { const x = -4.9 - (t - T.muell) * 0.35; walk(WB, x, 3.3, -Math.PI / 2, t, 0.5); WB.expr = "squint"; WB.arms[1].rotation.set(-2.35, 0, -0.7); WB.neck.rotation.x = 0.1; WB.talk = talkAmt(t, "B"); WB.neck.rotation.y = Math.sin(t * 1.4) * 0.2 - 0.25; }
    if (t >= T.knast && t < T.y10) { stand(WA, -16.0, 1.7, 0.15); WA.expr = t > T.sorry - 0.1 ? "laugh" : "smug"; WA.arms[0].rotation.set(-1.25, 0.0, 1.05); WA.arms[1].rotation.set(-1.25, 0.0, -1.05); WA.neck.rotation.z = 0.12; WA.talk = talkAmt(t, "A"); WA.root.rotation.y = 0.15 + Math.sin(t * 1.2) * 0.05; }
    if (t >= T.y10 && t < T.kita) { stand(WB, -1.05, 10.15, Math.PI / 2 - 0.25); WB.expr = t > T.slay - 0.1 ? "smug" : "smile"; WB.talk = talkAmt(t, "B");
      if (t < T.slay - 0.2) { WB.arms[1].rotation.set(-1.3 + Math.sin(t * 14) * 0.25, 0, -0.2); WB.arms[0].rotation.set(-1.0, 0, 0.2); WB.root.rotation.x = 0.12; WB.neck.rotation.x = 0.25; }
      else { const u = smooth(T.slay - 0.2, T.slay + 0.15, t); WB.arms[1].rotation.set(lerp(-1.3, -2.9, u), 0, -0.25); WB.arms[0].rotation.set(lerp(-1.0, 0.1, u), 0, lerp(0.2, 0.9, u)); WB.neck.rotation.y = -0.6 * u; }
      WB.root.updateMatrixWorld(true); WRENCH.position.copy(WB.arms[1].localToWorld(V(0, -1.05, 0.05))); WRENCH.quaternion.copy(WB.arms[1].getWorldQuaternion(new THREE.Quaternion())); }
    if (t >= T.kita && t < T.y25) { stand(WA, 19.6, -0.9, lerp(Math.PI * 0.9, 0.1, smooth(T.tuff - 0.7, T.tuff - 0.2, t))); WA.expr = "smile"; WA.talk = talkAmt(t, "A"); if (t > T.tuff - 0.2) { WA.expr = "laugh"; const u = smooth(T.tuff - 0.2, T.tuff + 0.1, t); WA.arms[0].rotation.set(lerp(0, -2.8, u), 0, 0.3); WA.arms[1].rotation.set(lerp(0, -2.8, u), 0, -0.3); } }
  } else if (e === 25) {
    sit(WA2, SEATA.x, SEATA.z, Math.PI / 2); sit(WB2, SEATB.x, SEATB.z, -Math.PI / 2); tableArms(WA2, t); tableArms(WB2, t);
    for (const c of [WA2, WB2]) { c.neck.rotation.x = 0.1; c.root.rotation.x = 0.04; c.expr = "smile"; }
    WA2.talk = talkAmt(t, "A2"); WB2.talk = talkAmt(t, "B2");
    if (t > T.besser) { WB2.neck.rotation.y = Math.sin(t * 1.1) * 0.12; WB2.arms[1].rotation.set(-1.6 - Math.abs(Math.sin(t * 2.4)) * 0.4, 0, -0.3); }
    if (t > T.vermiss && t < T.schuld) { WA2.expr = "sad"; WA2.neck.rotation.x = 0.25; }
    if (t > T.wasdenn && t < T.schuld) { WB2.expr = "squint"; WB2.neck.rotation.z = 0.18; }
    const L = TALK[TALK.length - 1].e;
    if (t > T.schuld) { WA2.expr = t > L - 0.9 ? "laugh" : "smug"; WA2.neck.rotation.x = -0.05; }
    if (t > L - 0.9) { for (const c of [WA2, WB2]) { c.expr = "laugh"; c.neck.rotation.x = -0.2 + Math.sin(t * 14) * 0.05; c.arms[0].rotation.x = -1.6; } WB2.root.rotation.x = -0.08; }
  } else {
    // Café heute (bis 1 Jahr später)
    sit(WA, SEATA.x, SEATA.z, Math.PI / 2); sit(WB, SEATB.x, SEATB.z, -Math.PI / 2); tableArms(WA, t); tableArms(WB, t);
    WA.talk = talkAmt(t, "A"); WB.talk = talkAmt(t, "B"); WA.expr = "smile"; WB.expr = "smile";
    if (t > T.cafe && t < T.zock) { WA.neck.rotation.y = Math.sin(t * 1.3) * 0.12; WA.arms[1].rotation.set(-1.4 - Math.abs(Math.sin(t * 2.6)) * 0.5, 0, -0.3); }
    if (t > T.zock && t < T.wunsch) { WB.expr = "laugh"; WB.arms[0].rotation.set(-1.6 - Math.abs(Math.sin(t * 2.2)) * 0.4, 0, 0.4); if (t > T.zock + 1.6) WA.expr = "laugh"; }
    if (t > T.wunsch && t < T.poof) { WA.expr = "smug"; WA.root.rotation.x = 0.1 * smooth(T.wunsch, T.wunsch + 0.6, t); WA.neck.rotation.x = -0.05; WB.expr = "smile"; }
    if (t > T.poof) { WA.expr = WB.expr = "shock"; const k = smooth(T.poof + 2.4, T.wo + 0.4, t);
      stand(WB, lerp(SEATB.x, SEATB.x + 0.35, k), lerp(SEATB.z, SEATB.z + 0.8, k), lerp(-Math.PI / 2, -Math.PI * 0.15, k)); WB.expr = "shock"; WB.legs.forEach((l) => (l.rotation.x = lerp(-1.45, 0, k))); WB.root.position.y = lerp(0.07, 0, k); WB.arms[0].rotation.set(-2.0, 0, 0.6); WB.arms[1].rotation.set(-2.0, 0, -0.6); WB.talk = talkAmt(t, "B");
      WB.neck.rotation.y = Math.sin(t * 3) * 0.5; WA.neck.rotation.y = Math.sin(t * 2.3 + 1) * 0.6; WA.arms[0].rotation.set(-2.2, 0, 0.4); WA.arms[1].rotation.set(-2.2, 0, -0.4); }
  }
  for (const c of [WA, WB, WA2, WB2]) if (c.root.visible) faceUpdate(c, t);
}
function menAt(t, e) {
  const alive = (c, i) => e === 0 && t < POOFT(c, i);
  MEN.forEach((c, i) => hide(c)); POOFS.length = 0;
  const reg = (c, i) => { const p = c.root.getWorldPosition(V(0, 0, 0)); POOFS.push({ p: p.add(V(0, 1.0, 0)), t0: POOFT(c, i), k: 1 }); };
  // Kellner
  { const c = WAITER, i = MEN.indexOf(c); const x = t < 6 ? -5 + t : 1; if (t < 6) walk(c, x, 0.95, Math.PI / 2, t, 0.8); else { stand(c, 1.2, 0.95, Math.PI * 0.35); c.neck.rotation.y = Math.sin(t) * 0.2; }
    c.arms[0].rotation.set(-1.55, 0, 0.1); c.expr = "smile"; c.root.updateMatrixWorld(true); const hp = c.arms[0].localToWorld(V(0, -1.05, 0.3));
    if (alive(c, i)) { TRAY.position.copy(hp); TRAY.rotation.set(0, 0, 0); } else { const u = t - POOFT(c, i); const y = Math.max(0.02, hp.y - 4.9 * u * u); TRAY.position.set(hp.x + u * 0.3, y, hp.z); TRAY.rotation.set(Math.min(1.2, u * 3), 0, Math.min(0.6, u * 2)); }
    TRAY.visible = e === 0; if (!alive(c, i)) hide(c); faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Laptop-Typ (Manspreading + Zocken)
  { const c = LAPTOP, i = MEN.indexOf(c); sit(c, 3.7, 1.08, 0); c.legs[0].rotation.z = -0.5; c.legs[1].rotation.z = 0.5; c.arms[0].rotation.set(-1.25 + Math.sin(t * 22) * 0.08, 0, 0.2); c.arms[1].rotation.set(-1.25 + Math.cos(t * 25) * 0.08, 0, -0.2);
    c.expr = t > T.zock - 0.4 && t < T.wunsch ? "shock" : "squint"; c.talk = t > T.zock - 0.4 && t < T.wunsch ? 0.4 + Math.abs(Math.sin(t * 13)) * 0.4 : 0; c.root.position.y += t > T.zock && t < T.wunsch ? Math.abs(Math.sin(t * 9)) * 0.03 : 0; faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Jogger, Passanten
  [[JOGGER, 25, -3.2, 12.7, 2.4], [WALKM[0], -20, 1.3, 15.1, 1], [WALKM[1], 12, -1.1, 13.5, 1], [WALKM[2], 30, -1.1, 3.1, 1], [WALKM[3], 30, -1.4, 15.7, 1]].forEach(([c, x0, v, z, sp]) => { const i = MEN.indexOf(c); walk(c, x0 + v * t, z, v > 0 ? Math.PI / 2 : -Math.PI / 2, t, sp); c.expr = "neutral"; faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); });
  // Radfahrer
  { const c = CYCLIST, i = MEN.indexOf(c); const x = bikeX(t); const u = t - POOFT(c, i); BIKE.g.position.set(x, 0, 5.2); BIKE.g.rotation.set(0, Math.PI / 2, 0); BIKE.g.rotation.order = "YXZ"; BIKE.wheels.forEach((w) => (w.rotation.x = 0));
    if (u > 0.3) BIKE.g.rotation.z = -Math.min(1.45, (u - 0.3) ** 2 * 4); if (e >= 1) { BIKE.g.position.set(bikeX(99), 0, 5.2); BIKE.g.rotation.z = -1.45; }
    sit(c, x, 5.2, Math.PI / 2, 0.36); c.legs[0].rotation.x = -0.9 + Math.sin(t * 9) * 0.4; c.legs[1].rotation.x = -0.9 - Math.sin(t * 9) * 0.4; c.arms.forEach((a) => a.rotation.set(-1.2, 0, 0)); c.root.position.x -= 0.1; c.expr = "smile"; faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Autos
  { const c = DRIVER, i = MEN.indexOf(c); const cp = carPose(t, e); CAR1.position.set(cp.x, 0, cp.z); CAR1.rotation.y = cp.yaw; CAR1.position.y = cp.k && t - T.crash < 0.3 ? Math.sin((t - T.crash) * 30) * 0.04 : 0; CAR1.updateMatrixWorld(true);
    sit(c, 0, 0, 0); c.root.position.copy(CAR1.localToWorld(V(-0.42, 0.18, -0.1))); c.root.rotation.y = cp.yaw; c.arms.forEach((a) => a.rotation.set(-1.3, 0, 0)); faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c);
    CLAMP.rotation.z = e === 0 || e === 1 ? 0.5 * ease.out(smooth(T.crash, T.crash + 0.4, t)) : 0; CLAMP.userData.bulb.material.opacity = t > T.crash && t < T.crash + 0.8 && Math.sin(t * 50) > 0 ? 0.9 : 0;
    updateCrash(e === 0 ? t : 0, T.crash, V(-5.9, 0.9, 12.2)); SMOKE.visible = e === 0;
    if (e === 10) { HOOD.position.copy(CAR1.localToWorld(V(0, 1.12, 0.85))); HOOD.rotation.order = "YXZ"; HOOD.rotation.set(-1.05, cp.yaw, 0); } }
  { const x = -50 + 8 * t; CAR2.position.set(x, 0, 6); CAR2.rotation.y = Math.PI / 2; CAR2.visible = e === 0; CAR2.updateMatrixWorld(true); const c = DRIVER2; sit(c, 0, 0, 0); c.root.position.copy(CAR2.localToWorld(V(-0.42, 0.18, -0.1))); c.root.rotation.y = Math.PI / 2; c.arms.forEach((a) => a.rotation.set(-1.3, 0, 0)); c.root.visible = e === 0; faceUpdate(c, t); }
  // Hundebesitzer + Hund
  { const c = DOGMAN, i = MEN.indexOf(c); const tp = POOFT(c, i); const tx = Math.min(t, tp); const x = -16 + 0.5 * tx; walk(c, x, 3.0, Math.PI / 2, tx, 0.6); if (!alive(c, i)) hide(c); c.root.updateMatrixWorld(true);
    const hp = c.arms[1].localToWorld(V(0, -1.05, 0)); c.arms[1].rotation.x = -0.4; const dogP = V(x + 1.4, 0, 3.0);
    DOG.g.visible = e === 0; DOG.g.position.copy(dogP); DOG.g.rotation.y = Math.PI / 2; DOG.legs.forEach((l, k) => (l.rotation.x = t < tp ? Math.sin(t * 12 + k * 1.6) * 0.5 : 0)); DOG.tail.rotation.y = Math.sin(t * (t < tp ? 10 : 20)) * 0.6;
    if (t > tp) { DOG.g.rotation.y = Math.PI / 2 + Math.sin((t - tp) * 3) * 0.9; DOG.legs[2].rotation.x = DOG.legs[3].rotation.x = -0.9; DOG.g.position.y = -0.08; }
    const a = t < tp ? hp : V(dogP.x - 0.9, 0.02, 3.0); const b = V(dogP.x, 0.45, dogP.z + 0.0).add(V(0.2, 0, 0)); LEASH.visible = e === 0; LEASH.position.copy(a).add(b).multiplyScalar(0.5); LEASH.scale.z = a.distanceTo(b); LEASH.lookAt(b);
    faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Bauarbeiter auf dem Gerüst
  { const c = WORKER, i = MEN.indexOf(c); stand(c, 30, 0.75, Math.PI); c.root.position.y = 2.64; c.arms[1].rotation.set(-1.6 - Math.max(0, Math.sin(t * 7)) * 0.9, 0, -0.1); c.root.updateMatrixWorld(true);
    const hp = c.arms[1].localToWorld(V(0, -1.05, 0)); if (alive(c, i)) { HAMMER.position.copy(hp); HAMMER.rotation.set(c.arms[1].rotation.x, Math.PI, 0); } else { const u = t - POOFT(c, i); HAMMER.position.set(hp.x, Math.max(0.05, hp.y - 4.9 * u * u), hp.z + u * 0.4); HAMMER.rotation.set(u * 9, 0, 0.5); }
    HAMMER.visible = e === 0; faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Passantinnen gehen einfach weiter
  [[WALKW[0], -8, 0.8, 3.3], [WALKW[1], -25, 1.1, 14.3]].forEach(([c, x0, v, z]) => { walk(c, x0 + v * t, z, Math.PI / 2, t, 1); c.root.visible = e === 0; c.expr = t > T.poof ? "shock" : "smile"; if (t > T.poof) c.neck.rotation.y = Math.sin(t * 2) * 0.6; faceUpdate(c, t); });
  hide(WALKW[2]);
  // Ära 25: Leute flanieren durch die schöne Stadt
  if (e === 25) [[WALKW[0], -14, 0.9, 13.4], [WALKW[1], 20, -0.8, 14.6], [WALKW[2], -30, 0.7, 3.0]].forEach(([c, x0, v, z]) => { walk(c, x0 + v * (t - T.y25), z, v > 0 ? Math.PI / 2 : -Math.PI / 2, t, 0.8); c.expr = "smile"; faceUpdate(c, t); });
  // Kinder: Ära 10 auf dem Spielplatz, Ära 25 laufen mit
  KIDS.forEach(hide);
  if (e === 10) { const sw = (k) => { const g = SWINGS[k], a = g.rotation.x; return V(g.position.x, 2.6 - 2.06 * Math.cos(a), -4.3 - 2.06 * Math.sin(a)); };
    [0, 1].forEach((k) => { const c = KIDS[k], p = sw(k); sit(c, p.x, p.z, 0, p.y + 0.13 - 0.36); c.arms.forEach((a) => a.rotation.set(-2.6, 0, 0)); c.expr = "laugh"; c.root.rotation.x = -SWINGS[k].rotation.x; faceUpdate(c, t); });
    { const c = KIDS[2], u = (t * 0.45) % 1; const p = V(21, lerp(2.74, 0.36, u), lerp(-4.55, -1.85, u)); sit(c, p.x, p.z, 0, p.y - 0.3); c.root.rotation.x = 0.7; c.arms.forEach((a) => a.rotation.set(-2.8, 0, 0)); c.expr = "laugh"; faceUpdate(c, t); }
    [3, 4, 5].forEach((k) => { const c = KIDS[k], a = t * 1.6 + k * 2.1; walk(c, 17.8 + Math.cos(a) * 1.5, -3.5 + Math.sin(a) * 1.3, Math.atan2(-Math.sin(a), Math.cos(a)), t * 1.6, 1.4); c.expr = "laugh"; faceUpdate(c, t); }); }
  if (e === 25) [3, 4, 5].forEach((k, j) => { const c = KIDS[k]; walk(c, -13 + j * 0.9 + 0.9 * (t - T.y25), 12.8 + (j % 2) * 0.5, Math.PI / 2, t * 1.4, 1.2); c.expr = "smile"; faceUpdate(c, t); });
  updatePuffs(t);
  POOFGLOW.forEach((g, k) => { const pf = POOFS[k]; if (!pf) { g.visible = false; return; } const u = t - pf.t0; g.visible = u > 0 && u < 0.5; g.position.copy(pf.p); g.material.opacity = 0.9 * (1 - u / 0.5); g.scale.setScalar(1.5 + u * 6); });
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const head = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, 0.44, 0)); };
const S = []; const shot = (s, e, f, sunP = [0, 2, 24]) => S.push({ s, e, f, sunP });
const C = (x, y, z) => V(x, y, z).add(TA).sub(V(0, 0, 0));
// 1) Drohne über der Stadt, runter zum Café
shot(0, 1.6, (lt, t, d) => camSpline(lt, d, [V(44, 22, 8), V(22, 11, 8.5), V(9, 4.2, 8)], [V(0, 0, 4), V(0, 1, 2)], ease.io, 55, 50), [4, 4, 40]);
// 2) Straße auf Augenhöhe: Kellner, Radfahrer, Autos
shot(1.6, T.cafe, (lt, t, d) => camSpline(lt, d, [V(10, 1.9, 7.4), V(6.8, 1.7, 6.4)], [V(-1, 1.0, 1.5), V(0, 1.0, 2.0)], ease.sine, 52, 48));
// 3) Zwei-Shot am Tisch (von der Straße)
shot(T.cafe, 5.6, (lt, t, d) => { camSpline(lt, d, [C(0.2, 1.75, 4.4), C(0.1, 1.55, 3.5)], [C(0, 1.05, 0)], ease.sine, 46, 44); hand(t, 0.01); });
// 4) Über die Schulter von A auf B
shot(5.6, T.zock, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [C(-1.95, 1.6, 1.35), C(-1.75, 1.55, 1.2)], [h.clone().add(V(0, -0.08, 0))], ease.sine, 42, 40); });
// 5) Insert: Typ am Nachbartisch zockt + Manspreading
shot(T.zock, 9.9, (lt, t, d) => { camSpline(lt, d, [V(5.0, 1.25, 3.6), V(4.6, 1.15, 3.1)], [V(3.7, 0.85, 1.1)], ease.sine, 50, 46); hand(t, 0.015); }, [3.7, 1, 18]);
// 6) Über die Schulter von B auf A (lacht)
shot(9.9, T.wunsch, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [C(1.95, 1.6, 1.35), C(1.75, 1.55, 1.2)], [h.clone().add(V(0, -0.08, 0))], ease.sine, 42, 40); });
// 7) Nahaufnahme A: „Ich wünschte, die wären einfach weg.“
shot(T.wunsch, T.count, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(1.55, 0.12, 0.35)), h.clone().add(V(1.0, 0.05, 0.18))], [h.clone().add(V(0, -0.03, 0))], ease.io, 40, 36); });
// 8–10) Countdown: 3 – Straße mit allen Männern, 2 – Kellner, 1 – Auto + Radfahrer
shot(T.count, T.count + 0.75, (lt, t, d) => camSpline(lt, d, [V(-7, 5.2, 12.5), V(-6.2, 4.8, 11.5)], [V(2, 0.8, 3)], ease.sine, 52, 50), [0, 5, 30]);
shot(T.count + 0.75, T.count + 1.5, (lt, t, d) => { const h = head(WAITER); camSpline(lt, d, [h.clone().add(V(1.2, 0.1, 1.5)), h.clone().add(V(0.9, 0.05, 1.1))], [h.clone().add(V(0, -0.25, 0))], ease.sine, 44, 42); });
shot(T.count + 1.5, T.poof, (lt, t, d) => { camSpline(lt, d, [V(-3, 0.9, 12.7), V(-2.6, 1.0, 12.6)], [V(CAR1.position.x, 1.1, 10)], ease.sine, 48, 46); camera.lookAt(CAR1.position.x - 1, 1.1, 10); }, [2, 8, 24]);
// 11) PUFF – alle Männer weg (weite Einstellung, Ruckeln)
const P = T.poof;
shot(P, P + 0.78, (lt, t, d) => { camSpline(lt, d, [V(-9.5, 3.0, 10.5), V(-9.2, 2.9, 10.2)], [V(1.5, 0.9, 3.5)], ease.out, 54, 52); if (lt < 0.6) shakeCam(t, 0.05 * (1 - lt / 0.6)); }, [-2, 5, 26]);
// 12) Chaos: Auto ohne Fahrer kracht gegen die Laterne
shot(P + 0.78, P + 1.85, (lt, t, d) => { camSpline(lt, d, [V(-12.2, 1.3, 8.4), V(-11.8, 1.25, 8.6)], [V(-5.4, 1.0, 11.6)], ease.sine, 50, 48); if (t > T.crash) shakeCam(t, 0.08 * Math.exp(-(t - T.crash) * 4)); }, [-6, 10, 18]);
// 13) Fahrrad liegt, Hund steht allein da
shot(P + 1.85, P + 2.4, (lt, t, d) => camSpline(lt, d, [V(-1.8, 0.6, 6.8), V(-2.0, 0.55, 6.5)], [V(-5.6, 0.4, 3.9)], ease.sine, 52, 50), [-5, 4, 14]);
// 14) Tablett liegt zerschellt am Boden
shot(P + 2.4, T.wo, (lt, t, d) => { const q = TRAY.position.clone(); q.y = 0.05; camSpline(lt, d, [q.clone().add(V(1.3, 0.75, 1.5)), q.clone().add(V(1.0, 0.6, 1.2))], [q], ease.sine, 46, 44); }, [1, 1, 10]);
// 15) Schock der Freundinnen
shot(T.wo, T.y1, (lt, t, d) => camSpline(lt, d, [C(0.6, 1.9, 4.9), C(0.4, 1.85, 5.7)], [C(0.3, 1.15, 0.4)], ease.out, 50, 52));
// 16) 1 JAHR SPÄTER – Drohne über Müll + Crash-Auto
shot(T.y1, T.spinne, (lt, t, d) => camSpline(lt, d, [V(-24, 15, 18), V(-17, 9, 12)], [V(-14, 0.5, 2), V(-10, 1, 5)], ease.out, 54, 50), [-14, 3, 36]);
// 17) Bad: Spinne, A auf dem Hocker
shot(T.spinne, T.spinne + 1.0, (lt, t, d) => camSpline(lt, d, [V(2.1, -198.0, 0.6), V(2.0, -198.1, 0.45)], [V(-0.6, -199.7, 0.9), V(-0.1, -199.6, 0.3)], ease.sine, 60, 56), [0, 0, 6]);
shot(T.spinne + 1.0, T.muell, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(-0.7, -0.55, 1.2)), h.clone().add(V(-0.5, -0.45, 0.95))], [h.clone()], ease.sine, 50, 46); shakeCam(t, 0.008); }, [0, 0, 6]);
// 18) Müllberge
const MM = (T.muell + T.knast) / 2, KK = (T.knast + T.y10) / 2;
shot(T.muell, MM, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [V(h.x - 2.4, 1.6, 5.6), V(h.x - 2.0, 1.5, 5.2)], [h.clone().add(V(-0.6, -0.35, -0.3))], ease.sine, 48, 46); }, [-7, 2, 20]);
shot(MM, T.knast, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [V(-11.6, 1.1, 5.8), V(-11.2, 1.15, 5.5)], [h.clone().add(V(0, -0.25, 0))], ease.sine, 46, 44); }, [-8, 2, 20]);
// 19) JVA
shot(T.knast, KK, (lt, t, d) => camSpline(lt, d, [V(-14.6, 0.9, 9.2), V(-15.0, 1.0, 8.4)], [V(-17.5, 2.8, 0.6)], ease.sine, 56, 54), [-17, 2, 22]);
shot(KK, T.y10, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(0.6, 0.15, 1.9)), h.clone().add(V(0.45, 0.1, 1.55))], [h.clone().add(V(0, -0.1, 0))], ease.sine, 42, 40); }, [-16, 2, 14]);
// 20) 10 JAHRE SPÄTER – Drohne zur Werkstatt-Szene
shot(T.y10, T.auto, (lt, t, d) => camSpline(lt, d, [V(10, 11, 22), V(5, 6, 17)], [V(1, 0.5, 10), V(0, 1, 10.5)], ease.out, 54, 50), [1, 10, 26]);
// 21) Mia repariert das Auto
const SL = T.slay - 0.25;
shot(T.auto, SL, (lt, t, d) => camSpline(lt, d, [V(-4.2, 1.5, 14.6), V(-3.7, 1.4, 14.0)], [V(0.2, 0.9, 10.6)], ease.sine, 48, 46), [0, 10, 16]);
shot(SL, T.kita, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [h.clone().add(V(1.5, -0.2, 2.6)), h.clone().add(V(1.2, -0.15, 2.2))], [h.clone().add(V(0, 0.1, 0))], ease.out, 50, 48); }, [0, 10, 12]);
// 22) Kita voller als je zuvor
const TF = T.tuff - 0.45;
shot(T.kita, TF, (lt, t, d) => camSpline(lt, d, [V(15.6, 2.3, 5.8), V(16.2, 2.0, 4.2)], [V(17, 0.9, -3.0)], ease.sine, 54, 50), [17, -3, 16]);
shot(TF, T.y25, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(-0.3, 0.15, 2.1)), h.clone().add(V(-0.2, 0.1, 1.7))], [h.clone().add(V(0, -0.1, 0))], ease.sine, 46, 44); }, [19, -2, 12]);
// 23) 25 JAHRE SPÄTER – friedliche Zukunftsstadt mit fliegenden Autos
const FU = T.y25 + (T.alt - T.y25) * 0.5;
shot(T.y25, FU, (lt, t, d) => camSpline(lt, d, [V(-34, 16, 9), V(-14, 10, 8.5)], [V(10, 12, 0), V(14, 7, -4)], ease.out, 58, 56), [-6, 8, 40]);
shot(FU, T.alt, (lt, t, d) => camSpline(lt, d, [V(-3.5, 0.9, 13.4), V(-2.5, 1.1, 13.2)], [V(1, 9, 3), V(2, 8, 0)], ease.sine, 62, 60), [-4, 4, 30]);
// 24) Die beiden – alt – im Café, glücklich
shot(T.alt, T.besser, (lt, t, d) => camSpline(lt, d, [C(0.2, 2.0, 5.0), C(0.1, 1.85, 4.3)], [C(0, 1.35, 0)], ease.sine, 46, 44));
const BW = T.besser + 1.7;
shot(T.besser, BW, (lt, t, d) => camSpline(lt, d, [V(4.5, 0.7, 10.5), V(3.6, 0.8, 9.6)], [V(0, 6.5, -3), V(0, 5.5, -3)], ease.sine, 64, 62), [0, 6, 30]);
shot(BW, T.vermiss, (lt, t, d) => { const h = head(WB2); camSpline(lt, d, [C(-1.7, 1.95, 2.3), C(-1.5, 1.85, 2.0)], [h.clone().add(V(0, -0.1, 0))], ease.sine, 42, 40); });
shot(T.vermiss, T.wasdenn, (lt, t, d) => { const h = head(WA2); camSpline(lt, d, [C(1.7, 1.95, 2.3), C(1.5, 1.85, 2.0)], [h.clone().add(V(0, -0.1, 0))], ease.io, 42, 38); });
shot(T.wasdenn, T.schuld, (lt, t, d) => { const h = head(WB2); camSpline(lt, d, [h.clone().add(V(-2.4, 0.25, 1.3)), h.clone().add(V(-2.1, 0.2, 1.1))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 40, 38); });
const PL = TALK[TALK.length - 1].e - 0.9;
shot(T.schuld, PL, (lt, t, d) => { const h = head(WA2); camSpline(lt, d, [h.clone().add(V(2.5, 0.25, 1.3)), h.clone().add(V(1.9, 0.15, 1.0))], [h.clone().add(V(0, -0.05, 0))], ease.io, 40, 36); });
// 25) Beide lachen – Kran hoch über die blühende Stadt
shot(PL, DURATION + 1, (lt, t, d) => camSpline(lt, d, [C(0.2, 2.0, 5.0), C(1.2, 4.5, 7.5), C(3, 12, 12)], [C(0, 1.35, 0), C(0, 2.5, 0), C(-6, 22, -60)], ease.io, 46, 56), [0, 4, 34]);
// =====================================================================
// Rendern
// =====================================================================
const ST0 = { flash: 0 }; const st = { ...ST0 };
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const e = eraAt(t); setEra(e);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = e === 25 ? 1.2 : 1.12; g.warm.value = e === 25 ? 0.08 : 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  women(t, e); menAt(t, e);
  // Schaukeln, Spinne, Fliegen, Schilder
  SWINGS.forEach((w, k) => (w.rotation.x = Math.sin(t * 1.9 + k * 1.7) * (e === 10 ? 0.5 : 0.04)));
  updateSpider(t, T.spinne - 0.3); updateFlies(t, e === 1 || e === 10);
  WRENCH.visible = e === 10 && t >= T.y10 && t < T.kita;
  if (e === 25) { CAR1.visible = CAR2.visible = false; HOOD.visible = false; updateFuture(t);
    // Helden-Autos fliegen nah an der Kamera vorbei
    const hero = (g, t0, t1, a, b, yaw) => { if (t < t0 - 0.5 || t > t1 + 0.5) return; const u = (t - t0) / (t1 - t0); g.position.lerpVectors(a, b, u); g.position.y += Math.sin(u * Math.PI) * 0.6; g.rotation.set(0, yaw, -0.12); };
    hero(FLYCARS[0], T.y25, FU, V(-20, 9, 12), V(10, 7, 3), Math.PI / 2 - 0.25);
    hero(FLYCARS[1], T.y25 + 0.4, FU + 0.4, V(-26, 13.5, 3), V(4, 10, 8), Math.PI / 2 + 0.2);
    hero(FLYCARS[2], FU, T.alt, V(-14, 7, 5), V(12, 10, 2), Math.PI / 2);
    hero(FLYCARS[3], FU + 0.3, T.alt + 0.3, V(14, 12.5, 0), V(-10, 11, 6), -Math.PI / 2);
    hero(FLYCARS[4], T.besser, BW, V(-16, 8.5, 3), V(14, 9.5, 2.5), Math.PI / 2);
    hero(FLYCARS[5], T.besser + 0.3, BW + 0.3, V(16, 11, -1), V(-14, 10, 0), -Math.PI / 2);
    hero(FLYCARS[6], PL + 1, DURATION, V(-20, 14, 6), V(18, 16, -2), Math.PI / 2); } else CAR1.visible = true;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2]);
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  // Blitz beim PUFF, Ära-Wechsel-Flash
  if (t > T.poof - 0.02 && t < T.poof + 0.35) { g.flash.value = 0.6 * (1 - (t - T.poof) / 0.35); g.flashCol.value.set("#ffe6f6"); }
  if (t > T.crash - 0.02 && t < T.crash + 0.45) { const k = 1 - (t - T.crash) / 0.45; g.rgb.value = 0.9 * k; g.tear.value = 0.8 * k * (Math.sin(t * 70) > 0 ? 1 : 0.3); g.flash.value = Math.max(g.flash.value, 0.35 * k); g.flashCol.value.set("#fff4d0"); }
  for (const y of [T.y1, T.y10, T.y25]) if (t > y && t < y + 0.25) { g.flash.value = 0.5 * (1 - (t - y) / 0.25); g.flashCol.value.set("#ffffff"); }
  camera.near = 0.05; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.95;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); })();
