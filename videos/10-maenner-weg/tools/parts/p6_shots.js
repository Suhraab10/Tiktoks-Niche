
// =====================================================================
// Zeitebenen + Figuren (alles reine Funktion von t)
// =====================================================================
const eraAt = (t) => (t < T.y1 ? 0 : t < T.y10 ? 1 : t < T.y25 ? 10 : t < T.y300 ? 25 : 300);
const RUINK = BLD.map((b, i) => (b === CAFE ? 0.8 : 0.35 + hash(i, 4) * 0.3));
let curEra = -1;
function setEra(e) {
  if (e === curEra) return; curEra = e;
  ERA1.visible = e === 1; ERA10.visible = e === 10; ERA25.visible = e >= 25; ERA300.visible = e === 300;
  RENT.visible = e >= 1 && e < 300; GATE.rotation.y = e >= 1 ? -1.9 : 0;
  BLD.forEach((b, i) => { const k = e === 300 ? RUINK[i] : 1; b.body.scale.y = k; b.body.position.y = b.h * k / 2; b.roof.visible = e !== 300; });
  AWN.visible = e < 300; AWN.userData.m.color.set(e >= 25 ? "#9a9088" : "#ffffff");
  for (const s of [JVA, KITA]) s.g.visible = true;
  CUPS.forEach((c) => (c.visible = e < 300)); OIL.forEach((c) => (c.visible = e === 300));
  CAR1.visible = e < 300; BIKE.g.visible = e < 300; CAR1.userData.body.material = M(e >= 25 ? "#8a5a3a" : "#2e86c1", { metalness: 0.3, roughness: 0.8 });
  hemi.intensity = e === 300 ? 1.0 : 1.15; TOWN.fog.color.set(e === 300 ? "#d8e4d0" : e === 25 ? "#d4e0e8" : "#cfe8ff"); TOWN.fog.near = e === 300 ? 40 : 80; TOWN.fog.far = e === 300 ? 240 : 360;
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
const carX = (t) => { const u = t - T.poof; return u < 0 ? 6 - 7 * u : 6 - 7 * Math.min(u, 1.4) + 2.5 * Math.min(u, 1.4) ** 2; };
const bikeX = (t) => { const u = t - T.poof; return u < 0 ? -6 + 4.5 * u : -6 + 4.5 * Math.min(u, 1.1) - 2.0 * Math.min(u, 1.1) ** 2; };
function women(t, e) {
  for (const c of [WA, WB, WA2, WB2, RO1, RO2]) hide(c);
  if (t >= T.y1 && t < T.y25) {
    // Ära 1/10: Einzelszenen
    if (t >= T.spinne && t < T.muell) { const p = V(0.9, -200 + 0.59, -0.8); stand(WA, p.x, p.z, -0.81); WA.root.position.y = p.y; WA.expr = "fear"; WA.arms[0].rotation.set(-2.7 + Math.sin(t * 18) * 0.15, 0, 0.5); WA.arms[1].rotation.set(-2.7 - Math.sin(t * 18) * 0.15, 0, -0.5); WA.legs[0].rotation.x = Math.max(0, Math.sin(t * 9)) * -0.5; WA.root.position.y += Math.abs(Math.sin(t * 9)) * 0.05; WA.neck.rotation.x = 0.35; WA.talk = talkAmt(t, "A"); }
    if (t >= T.muell && t < T.knast) { const x = -4.9 - (t - T.muell) * 0.35; walk(WB, x, 3.3, -Math.PI / 2, t, 0.5); WB.expr = "squint"; WB.arms[1].rotation.set(-2.35, 0, -0.7); WB.neck.rotation.x = 0.1; WB.talk = talkAmt(t, "B"); WB.neck.rotation.y = Math.sin(t * 1.4) * 0.2 - 0.25; }
    if (t >= T.knast && t < T.y10) { stand(WA, -16.0, 1.7, 0.15); WA.expr = t > T.sorry - 0.1 ? "laugh" : "smug"; WA.arms[0].rotation.set(-1.25, 0.0, 1.05); WA.arms[1].rotation.set(-1.25, 0.0, -1.05); WA.neck.rotation.z = 0.12; WA.talk = talkAmt(t, "A"); WA.root.rotation.y = 0.15 + Math.sin(t * 1.2) * 0.05; }
    if (t >= T.baby && t < T.kita) { sit(WB, BENCH.x, BENCH.z - 0.05, Math.PI); WB.expr = "sad"; WB.arms[0].rotation.set(-0.5, 0, 0.1); WB.arms[1].rotation.set(-0.5, 0, -0.1); WB.neck.rotation.x = 0.28; WB.talk = talkAmt(t, "B"); }
    if (t >= T.kita && t < T.y25) { stand(WA, 17, -6.3, 0); WA.expr = t > T.cringe - 0.25 ? "squint" : "neutral"; WA.talk = talkAmt(t, "A"); if (t > T.cringe - 0.2) { const u = smooth(T.cringe - 0.2, T.cringe + 0.2, t); WA.arms[0].rotation.set(lerp(0, -0.4, u), 0, lerp(0.06, 0.7, u)); WA.arms[1].rotation.set(lerp(0, -0.4, u), 0, lerp(-0.06, -0.7, u)); } WA.neck.rotation.z = Math.sin(t * 0.8) * 0.05; }
  } else if (e === 25) {
    sit(WA2, SEATA.x, SEATA.z, Math.PI / 2); sit(WB2, SEATB.x, SEATB.z, -Math.PI / 2); tableArms(WA2, t); tableArms(WB2, t);
    for (const c of [WA2, WB2]) { c.neck.rotation.x = 0.18; c.root.rotation.x = 0.06; }
    WA2.talk = talkAmt(t, "A2"); WB2.talk = talkAmt(t, "B2"); WA2.expr = "sad"; WB2.expr = t > T.lost ? "sad" : "neutral"; WB2.neck.rotation.x = t > T.lost ? 0.35 : 0.18;
  } else if (e === 300) {
    sit(RO1, SEATA.x, SEATA.z, Math.PI / 2); sit(RO2, SEATB.x, SEATB.z, -Math.PI / 2); tableArms(RO1, t); tableArms(RO2, t);
    RO1.talk = talkAmt(t, "R"); RO2.talk = talkAmt(t, "Q"); RO1.expr = RO2.expr = "neutral";
    if (t > T.laden) RO2.neck.rotation.z = 0.25 * smooth(T.laden, T.laden + 0.4, t);
    [[RO1, T.off + 1.1], [RO2, T.off + 0.55]].forEach(([c, t0]) => { const k = smooth(t0, t0 + 0.6, t); const off = t > t0 + 0.12 * (Math.sin(t * 60) > 0 ? 1 : 0); c.eyes.forEach(({ e }) => (e.material = off ? c.robot.eyeOff : c.robot.eyeOn)); c.robot.bulb.visible = !off;
      c.neck.rotation.x = lerp(c.neck.rotation.x, 0.75, k); c.arms.forEach((a) => a.rotation.x = lerp(a.rotation.x, -0.1, k)); c.root.rotation.x = lerp(0, 0.18, k); });
  } else {
    // Café heute (bis 1 Jahr später)
    sit(WA, SEATA.x, SEATA.z, Math.PI / 2); sit(WB, SEATB.x, SEATB.z, -Math.PI / 2); tableArms(WA, t); tableArms(WB, t);
    WA.talk = talkAmt(t, "A"); WB.talk = talkAmt(t, "B"); WA.expr = "smile"; WB.expr = "smile";
    if (t > T.cafe && t < T.zock) { WA.neck.rotation.y = Math.sin(t * 1.3) * 0.12; WA.arms[1].rotation.set(-1.4 - Math.abs(Math.sin(t * 2.6)) * 0.5, 0, -0.3); }
    if (t > T.zock && t < T.wunsch) { WB.expr = "laugh"; WB.arms[0].rotation.set(-1.6 - Math.abs(Math.sin(t * 2.2)) * 0.4, 0, 0.4); if (t > T.zock + 1.6) WA.expr = "laugh"; }
    if (t > T.wunsch && t < T.poof) { WA.expr = "smug"; WA.root.rotation.x = 0.1 * smooth(T.wunsch, T.wunsch + 0.6, t); WA.neck.rotation.x = -0.05; WB.expr = "smile"; }
    if (t > T.poof) { WA.expr = WB.expr = "shock"; const k = smooth(T.wo - 0.3, T.wo + 0.4, t);
      stand(WB, lerp(SEATB.x, SEATB.x + 0.35, k), lerp(SEATB.z, SEATB.z + 0.8, k), lerp(-Math.PI / 2, -Math.PI * 0.15, k)); WB.expr = "shock"; WB.legs.forEach((l) => (l.rotation.x = lerp(-1.45, 0, k))); WB.root.position.y = lerp(0.07, 0, k); WB.arms[0].rotation.set(-2.0, 0, 0.6); WB.arms[1].rotation.set(-2.0, 0, -0.6); WB.talk = talkAmt(t, "B");
      WB.neck.rotation.y = Math.sin(t * 3) * 0.5; WA.neck.rotation.y = Math.sin(t * 2.3 + 1) * 0.6; WA.arms[0].rotation.set(-2.2, 0, 0.4); WA.arms[1].rotation.set(-2.2, 0, -0.4); }
  }
  for (const c of [WA, WB, WA2, WB2, RO1, RO2]) if (c.root.visible) faceUpdate(c, t);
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
  { const c = DRIVER, i = MEN.indexOf(c); const x = e === 0 ? carX(t) : carX(99); CAR1.position.set(x, 0, 10); CAR1.rotation.y = -Math.PI / 2; CAR1.updateMatrixWorld(true);
    sit(c, 0, 0, 0); c.root.position.copy(CAR1.localToWorld(V(-0.42, 0.18, -0.1))); c.root.rotation.y = -Math.PI / 2; c.arms.forEach((a) => a.rotation.set(-1.3, 0, 0)); faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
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
shot(T.poof, T.wo, (lt, t, d) => { camSpline(lt, d, [V(-9.5, 3.0, 10.5), V(-9.0, 2.8, 10.0)], [V(1.5, 0.9, 3.5)], ease.out, 54, 52); if (lt < 0.6) shakeCam(t, 0.05 * (1 - lt / 0.6)); }, [-2, 5, 26]);
// 12) Orbit um die zwei Freundinnen (Schock)
shot(T.wo, T.y1, (lt, t, d) => camSpline(lt, d, [C(0.6, 1.9, 4.9), C(0.4, 1.85, 5.7)], [C(0.3, 1.15, 0.4)], ease.out, 50, 52));
// 13) 1 JAHR SPÄTER – Drohne über den Müll
shot(T.y1, T.spinne, (lt, t, d) => camSpline(lt, d, [V(-24, 15, 18), V(-17, 9, 12)], [V(-14, 0.5, 2), V(-12, 1, 2)], ease.out, 54, 50), [-14, 3, 36]);
// 14) Bad: Spinne von unten, A auf dem Hocker
shot(T.spinne, T.spinne + 1.0, (lt, t, d) => camSpline(lt, d, [V(2.1, -198.0, 0.6), V(2.0, -198.1, 0.45)], [V(-0.6, -199.7, 0.9), V(-0.1, -199.6, 0.3)], ease.sine, 60, 56), [0, 0, 6]);
shot(T.spinne + 1.0, T.muell, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(-0.7, -0.55, 1.2)), h.clone().add(V(-0.5, -0.45, 0.95))], [h.clone()], ease.sine, 50, 46); shakeCam(t, 0.008); }, [0, 0, 6]);
// 15) Müllberge, B hält sich die Nase zu
shot(T.muell, 23.8, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [V(h.x - 2.4, 1.6, 5.6), V(h.x - 2.0, 1.5, 5.2)], [h.clone().add(V(-0.6, -0.35, -0.3))], ease.sine, 48, 46); }, [-7, 2, 20]);
shot(23.8, T.knast, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [V(-11.6, 1.1, 5.8), V(-11.2, 1.15, 5.5)], [h.clone().add(V(0, -0.25, 0))], ease.sine, 46, 44); }, [-8, 2, 20]);
// 16) JVA: Tor offen, „ZU VERMIETEN“, A grinst
shot(T.knast, 27.8, (lt, t, d) => camSpline(lt, d, [V(-14.6, 0.9, 9.2), V(-15.0, 1.0, 8.4)], [V(-17.5, 2.8, 0.6)], ease.sine, 56, 54), [-17, 2, 22]);
shot(27.8, T.y10, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(0.6, 0.15, 1.9)), h.clone().add(V(0.45, 0.1, 1.55))], [h.clone().add(V(0, -0.1, 0))], ease.sine, 42, 40); }, [-16, 2, 14]);
// 17) 10 JAHRE SPÄTER – Drohne über den Spielplatz
shot(T.y10, T.baby, (lt, t, d) => camSpline(lt, d, [V(28, 12, 14), V(23, 7.5, 9)], [V(15, 0.5, -4), V(15, 1, -4)], ease.out, 54, 50), [16, -3, 30]);
// 18) leere Schaukeln im Wind
shot(T.baby, 31.75, (lt, t, d) => camSpline(lt, d, [V(10.3, 0.8, -1.6), V(10.6, 0.85, -2.0)], [V(14, 1.3, -4.3)], ease.sine, 50, 46), [15, -3, 16]);
// 19) B traurig auf der Bank
shot(31.75, T.kita, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [h.clone().add(V(-0.45, 0.15, -1.9)), h.clone().add(V(-0.35, 0.1, -1.55))], [h.clone().add(V(0, -0.06, 0))], ease.sine, 42, 40); }, [21, -2, 12]);
// 20) Kita → Nagelstudio (Schild-Glitch auf „Nagelstudio“)
shot(T.kita, T.nagel + 0.45, (lt, t, d) => camSpline(lt, d, [V(19.0, 1.0, -1.0), V(18.7, 1.1, -1.8)], [V(17.2, 3.0, -8)], ease.sine, 56, 54), [17, -5, 18]);
shot(T.nagel + 0.45, T.y25, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(0.6, 0.15, 2.0)), h.clone().add(V(0.45, 0.1, 1.6))], [h.clone().add(V(0, -0.2, 0))], ease.sine, 44, 42); }, [17, -5, 14]);
// 21) 25 JAHRE SPÄTER – alles zugewachsen
shot(T.y25, T.alt, (lt, t, d) => camSpline(lt, d, [V(14, 12, 20), V(9, 7.5, 13)], [V(0, 0.5, 2), V(0, 1, 2)], ease.out, 54, 50), [2, 4, 34]);
// 22) Die beiden – alt – im Café
shot(T.alt, T.lost, (lt, t, d) => camSpline(lt, d, [C(-3.4, 1.9, 3.4), C(-3.0, 1.75, 3.0)], [C(0, 1.0, 0)], ease.sine, 46, 44));
shot(T.lost, T.y300, (lt, t, d) => { const h = head(WB2); camSpline(lt, d, [C(-1.95, 1.6, 1.35), C(-1.75, 1.55, 1.2)], [h.clone().add(V(0, -0.1, 0))], ease.sine, 42, 40); });
// 23) 300 JAHRE SPÄTER – Ruinen im Dschungel
shot(T.y300, T.robo, (lt, t, d) => camSpline(lt, d, [V(-22, 17, 26), V(-12, 9, 15)], [V(0, 0.5, 2), V(0, 1, 2)], ease.out, 54, 50), [0, 4, 40]);
// 24) Roboter am selben Tisch (Spiegel zum Anfang)
shot(T.robo, T.laden, (lt, t, d) => { camSpline(lt, d, [C(0.2, 1.75, 4.4), C(0.1, 1.55, 3.5)], [C(0, 1.05, 0)], ease.sine, 46, 44); hand(t, 0.008); });
shot(T.laden, T.off, (lt, t, d) => { const h = head(RO2); camSpline(lt, d, [C(-1.95, 1.6, 1.35), C(-1.75, 1.55, 1.2)], [h.clone().add(V(0, -0.08, 0))], ease.sine, 42, 40); });
// 25) Akku leer – Kran fährt hoch in die leere Welt
shot(T.off, DURATION + 1, (lt, t, d) => camSpline(lt, d, [C(0.3, 1.4, 2.2), C(1.2, 2.2, 4.8), C(5, 9, 18)], [C(0, 1.0, 0), C(0, 2.5, -2)], ease.io, 46, 54), [0, 4, 34]);
// =====================================================================
// Rendern
// =====================================================================
const ST0 = { flash: 0 }; const st = { ...ST0 };
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const e = eraAt(t); setEra(e);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = e === 25 ? 0.95 : 1.12; g.warm.value = e === 300 ? 0.12 : 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  menAt(t, e); women(t, e);
  // Schaukeln, Spinne, Fliegen, Schilder
  SWINGS.forEach((w, k) => (w.rotation.x = Math.sin(t * 1.6 + k * 1.3) * (e >= 10 ? 0.28 : 0.05)));
  updateSpider(t, T.spinne - 0.3); updateFlies(t, e === 1 || e === 10);
  const nag = e >= 10 && e < 300 && !(t >= T.kita && t < T.nagel); KSIGN.visible = (e < 10 || (t >= T.kita && t < T.nagel)) && e < 300; NSIGN.visible = nag;
  if (t > T.nagel && t < T.nagel + 0.35) { const gl = Math.sin(t * 90) > 0; KSIGN.visible = gl; NSIGN.visible = !gl; g.rgb.value = 0.6; g.tear.value = 0.5; }
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2]);
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  // Blitz beim PUFF, Ära-Wechsel-Flash
  if (t > T.poof - 0.02 && t < T.poof + 0.35) { g.flash.value = 0.6 * (1 - (t - T.poof) / 0.35); g.flashCol.value.set("#ffe6f6"); }
  for (const y of [T.y1, T.y10, T.y25, T.y300]) if (t > y && t < y + 0.25) { g.flash.value = 0.5 * (1 - (t - y) / 0.25); g.flashCol.value.set("#ffffff"); }
  camera.near = 0.05; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.95;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); })();
