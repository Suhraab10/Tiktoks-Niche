
// =====================================================================
// Zustand der Welt (reine Funktion von t)
// =====================================================================
{ const h = box(3, 2.2, 3, M("#c8ccd2", { metalness: 0.6, roughness: 0.4 }), 0.2); h.position.copy(SEARCH_LOCAL).add(V(0, -1.6, 0)); SHIP.add(h); }
const RL = V(-2.5, 0, -27);               // Landepunkt Rettungsring
const ROGUE0 = T.welle - 1.2, ROGUE_V = 22;
function seaAt(t) {
  seaState.calm = 1 + 0.3 * smooth(T.leer - 1, T.leer + 1, t) * (1 - smooth(T.sahur, T.tung, t)) - 0.45 * smooth(T.meer, T.weg, t);
  const amp = t < ROGUE0 ? 0 : 3.2 * smooth(ROGUE0, ROGUE0 + 0.8, t) * (1 - smooth(T.welle + 2.6, T.welle + 4.2, t));
  seaState.rogue = [1, 0, -45 + (t - ROGUE0) * ROGUE_V, amp];
  seaState.part = smooth(T.haut + 0.8, T.meer + 1.0, t); seaState.front = lerp(4, 900, Math.pow(smooth(T.haut + 0.8, T.weg + 0.6, t), 1.6));
  seaU.uT.value = t; seaU.uCalm.value = seaState.calm; seaU.uRogue.value.set(...seaState.rogue); seaU.uPart.value = seaState.part; seaU.uFront.value = seaState.front;
}
function shipAt(t) { SHIP.position.set(SHIP_X, Math.sin(t * 0.6) * 0.2, shipZ(t)); SHIP.rotation.set(Math.sin(t * 0.45) * 0.005, 0, Math.sin(t * 0.37) * 0.01); SHIP.updateMatrixWorld(true);
  seaU.uShip.value.set(SHIP_X, shipZ(t) + 150, 1); }
// Spielerweg im Wasser
const PK = [[T.splash, 0, 0], [T.schwimm, 0, 0.3], [T.null, 0.2, -4.5], [T.eng, -0.2, -7.5], [T.kraft, 0, -8.5], [T.welle, -0.8, -12], [T.leer, -0.4, -11], [T.meer, 0, -10]];
function PXZ(t) { let x = PK[0][1], z = PK[0][2]; for (let i = 0; i < PK.length - 1; i++) { if (t >= PK[i][0]) { const u = smooth(PK[i][0], PK[i + 1][0], t); x = lerp(PK[i][1], PK[i + 1][1], u); z = lerp(PK[i][2], PK[i + 1][2], u); } }
  const dr = 1 - smooth(T.meer, T.meer + 1, t); return [x + Math.sin(t * 0.7) * 0.25 * dr, z + Math.cos(t * 0.53) * 0.2 * dr]; }
const DUNK = [[T.minute + 0.45, 0.8, 1.0], [T.minute + 1.5, 0.6, 0.7], [T.welle + 0.6, 1.0, 1.3], [T.hilfe - 0.55, 0.45, 0.5], [T.schwimm + 1.1, 0.35, 0.35]];
const dunk = (t) => DUNK.reduce((d, [a, l, k]) => (t > a && t < a + l ? Math.max(d, Math.sin((t - a) / l * Math.PI) * k) : d), 0);
const sinkK = (t) => smooth(T.leer + 0.5, T.leer + 2.2, t) * (1 - smooth(T.sahur - 0.3, T.sahur + 0.9, t));
const swimming = (t) => (t > T.schwimm && t < T.null) || (t > T.kraft && t < T.welle + 0.3);
// Rettungsring
function ringAt(t) { let x = RL.x; const pos = -45 + (t - ROGUE0) * ROGUE_V; if (pos - 0.6 > x) x = pos - 0.6; const z = RL.z + (x - RL.x) * 0.12; return V(x, waveH(x, z, t) + 0.06, z); }
const ringPos = () => ringAt(curT);
let curT = 0;
// Blickrichtung (Gier) des Spielers
function yawAt(t, P) { let y = Math.PI; if (t > T.kraft && t < T.welle + 0.5) { y = Math.atan2(RL.x - P[0], RL.z - P[1]); }
  if (t >= T.nein - 0.4 && t < T.leer + 1.5) { const r = ringAt(t); y = Math.atan2(r.x - P[0], r.z - P[1]); }
  if (t > T.meer + 1) y = lerp(Math.PI, Math.PI / 2, smooth(T.meer + 1, T.weg, t)); return y; }
const BED = -DEPTH + 0.3;
// =====================================================================
// Spieler
// =====================================================================
PL.root.rotation.order = "YXZ";
const pv = { eye: V(0, 0, 0), yaw: Math.PI };
function playerAt(t) {
  const c = PL; resetPose(c); c.root.rotation.order = "YXZ"; c.root.visible = true; c.neck.visible = true; c.expr = "fear";
  if (t < T.kipp) { // an der Reling, schaut aufs Meer
    const p = SHIP.localToWorld(FALL_LOCAL.clone().add(V(0, 0.1, 0))); c.root.position.copy(p); c.root.rotation.set(0.12, Math.PI / 2, 0);
    c.arms.forEach((a, i) => a.rotation.set(-1.2, 0, (i ? -1 : 1) * 0.25)); c.neck.rotation.x = 0.35; c.expr = t < 2.15 ? "neutral" : "shock";
  } else if (t < T.kipp + 0.35) { // kippt über die Reling
    const u = ease.in(smooth(T.kipp, T.kipp + 0.35, t)), a = 0.12 + u * 1.5; const rx = -0.7, ry = -1.0;
    const lx = rx * Math.cos(a) + ry * Math.sin(a), ly = -rx * Math.sin(a) + ry * Math.cos(a);
    c.root.position.copy(SHIP.localToWorld(V(17.7 + lx, 17.1 + ly, 120))); c.root.rotation.set(a, Math.PI / 2, 0);
    c.arms.forEach((a2, i) => a2.rotation.set(-2.6 + Math.sin(t * 30 + i) * 0.4, 0, (i ? -1 : 1) * 0.6)); c.legs.forEach((l, i) => (l.rotation.x = (i ? 0.5 : -0.3))); c.expr = "shock";
  } else if (t < T.splash) { // Sturz
    const t0 = T.kipp + 0.35, u = smooth(t0, T.splash, t) * 0 + clamp((t - t0) / (T.splash - t0)); const a0 = 1.62, rx = -0.7, ry = -1.0;
    const p0 = SHIP.localToWorld(V(17.7 + rx * Math.cos(a0) + ry * Math.sin(a0), 17.1 - rx * Math.sin(a0) + ry * Math.cos(a0), 120)); p0.copy(new THREE.Vector3().copy(p0));
    const P0 = fallStart; c.root.position.set(lerp(P0.x, 0, u), lerp(P0.y, -1.4, u * u), lerp(P0.z, 0, u)); c.root.rotation.set(1.62 + u * 1.4, Math.PI / 2, Math.sin(u * 5) * 0.3);
    c.arms.forEach((a2, i) => a2.rotation.set(-2.4 + Math.sin(t * 22 + i * 2) * 0.9, 0, (i ? -1 : 1) * (0.6 + Math.sin(t * 17 + i) * 0.4))); c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 19 + i * 3) * 0.8)); c.expr = "shock";
  } else { // im Wasser
    const [x, z] = PXZ(t); const yaw = yawAt(t, [x, z]); const h = waveH(x, z, t); const sw = swimming(t);
    let y = h - (sw ? 0.85 : 1.38) - dunk(t) * 0.9 - sinkK(t) * 2.4; if (t < T.look + 0.4) y = lerp(-2.6, h - 1.38, smooth(T.splash, T.look + 0.4, t));
    const bed = y <= BED + 0.02 || t > T.weg - 0.5; y = Math.max(y, BED);
    c.root.position.set(x, y, z);
    if (bed) { c.root.rotation.set(0, yaw, 0); c.expr = t > T.weg ? "neutral" : "shock"; c.arms[0].rotation.set(-0.2, 0, 0.15); c.arms[1].rotation.set(-0.5, 0, -0.1); c.neck.rotation.x = -0.1; }
    else if (sw) { c.root.rotation.set(1.25, yaw, 0); c.arms.forEach((a, i) => a.rotation.set(-((t * 5.2 + i * Math.PI) % 6.283), 0, (i ? -1 : 1) * 0.2)); c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 12 + i * Math.PI) * 0.45)); c.neck.rotation.x = -0.9; }
    else { c.root.rotation.set(-0.12, yaw, 0); const w = t * 5.5; c.arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(-0.9 + Math.sin(w + i) * 0.35, 0, s * (1.15 + Math.sin(w + i * 1.3) * 0.35)); });
      c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 8 + i * Math.PI) * 0.5)); c.neck.rotation.y = Math.sin(t * 2.3) * 0.5 * (t < T.schiff ? 1 : 0.4); }
    if (t > T.hilfe && t < T.licht) { c.arms[1].rotation.set(-0.4, 0, 2.5 + Math.sin(t * 11) * 0.35); c.expr = "shock"; c.talk = 0.5 + Math.abs(Math.sin(t * 9)) * 0.4; c.neck.rotation.x = -0.25; }
    if (t > T.regel && t < T.minute) { c.talk = Math.abs(Math.sin(t * 38)) * 0.25; c.root.position.x += Math.sin(t * 47) * 0.015; }
  }
  faceUpdate(c, t);
}
let fallStart = V(0, 0, 0);
// POV-Arme (hängen an der Kamera)
const POVA = new THREE.Group(); SEA.add(POVA);
const povArm = [-1, 1].map((s) => { const sh = new THREE.Group(); sh.position.set(s * 0.21, -0.27, 0.02); POVA.add(sh); const sl = box(0.13, 0.13, 0.6, M("#ff7a1a", { roughness: 0.75 }), 0.03); sl.position.z = -0.3; sh.add(sl);
  const cuff = box(0.135, 0.135, 0.05, M("#f4f2ee"), 0.02); cuff.position.z = -0.58; sh.add(cuff); const hd = box(0.11, 0.055, 0.15, M("#e8b896", { roughness: 0.6 }), 0.02); hd.position.z = -0.68; sh.add(hd); return { sh, hd, s }; });
function povArms(mode, t, aim) { POVA.visible = !!mode; if (!mode) return; POVA.position.copy(camera.position); POVA.quaternion.copy(camera.quaternion); POVA.updateMatrixWorld(true);
  for (const { sh, s } of povArm) { sh.rotation.set(0, 0, 0); sh.visible = true;
    if (mode === "tread") { sh.rotation.set(-0.55 + Math.sin(t * 5.5 + s) * 0.12, s * (0.35 + Math.sin(t * 5.5 + s * 1.3) * 0.3), 0); }
    if (mode === "crawl") { const ph = ((t * 0.85 + (s > 0 ? 0.5 : 0)) % 1); sh.rotation.set(0.55 - 6.283 * ph, s * 0.08, 0); }
    if (mode === "reach") { if (s > 0) sh.rotation.set(0.45 + Math.sin(t * 13) * 0.02, 0.32 + Math.sin(t * 9) * 0.03, 0); else sh.rotation.set(-0.7 + Math.sin(t * 5) * 0.1, 0.3, 0); }
    if (mode === "hold") { if (s > 0) sh.rotation.set(-0.2, 0.2, 0); else sh.rotation.set(-0.8, 0.25, 0); }
    if (mode === "grab") { const u = aim ?? 0; if (s > 0) sh.rotation.set(lerp(-0.7, 0.25, u), lerp(0.2, 0.3, u), 0); else sh.rotation.set(-0.8, 0.25, 0); } } }
// =====================================================================
// Crew + Ring + Tung + Geschenk
// =====================================================================
function crewAt(t) { const c = CREW; resetPose(c); c.root.position.copy(SHIP.localToWorld(V(7, 16.1, 146.5))); c.root.rotation.y = 0; c.expr = "shock";
  const u = smooth(T.ring + 0.35, T.ring + 0.75, t); c.arms[1].rotation.set(lerp(0.9, -2.3, u), 0, -0.2); c.arms[0].rotation.set(-0.6, 0, 0.3); c.root.rotation.x = lerp(-0.1, 0.2, u); faceUpdate(c, t); }
function crewRing(t) { const u = clamp((t - (T.ring + 0.7)) / 2.2); if (t < T.ring + 0.7) { const p = new THREE.Vector3(); CREW.arms[1].updateMatrixWorld(true); CREW.arms[1].localToWorld(p.set(0, -1.15, 0.25)); return p; }
  return SHIP.localToWorld(V(7 + u * 2, 17.6 + 26 * u - 40 * u * u, 147 + 70 * u)); }
function tungAt(t) {
  const K = TUNG; K.g.visible = t >= T.sahur; if (!K.g.visible) return; K.g.scale.setScalar(TS);
  const hov = V(0, 0.9 + Math.sin(t * 1.6) * 0.2, -17.5);
  let p = V(0, 75, -26).lerp(hov, ease.out(smooth(T.sahur, T.tung + 0.2, t)));
  p.z += 0.8 * smooth(T.stare, T.gibt, t);
  p.y -= 0.6 * smooth(T.haut + 0.25, T.haut + 0.65, t);
  const land = V(5, BED, -8.5); p.lerp(land, ease.io(smooth(T.meer + 0.6, T.weg - 0.2, t)));
  let yaw = 0, walk = 0;
  if (t > T.meer + 0.6) yaw = lerp(0, Math.PI / 2, smooth(T.meer + 0.6, T.weg - 0.3, t));
  if (t > T.weg - 0.2) { const tw = Math.min(t, T.folg + 0.25) - (T.weg - 0.2); p.x += tw * 2.0; walk = t < T.folg + 0.25 ? 1 : 0; yaw = lerp(Math.PI / 2, -Math.PI / 2, ease.io(smooth(T.folg + 0.2, T.folg + 1.1, t))); }
  K.g.position.copy(p); K.g.rotation.set(0, yaw, 0);
  // Pose
  const [L, R] = K.arms; for (const a of K.arms) { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, 0); } L.sh.rotation.z = -0.22; R.sh.rotation.z = 0.22;
  R.sh.rotation.x = -0.45; R.el.rotation.x = -1.3; K.bat.rotation.set(-1.25, 0, 0);
  for (const l of K.legs) { l.hp.rotation.set(0, 0, 0); l.kn.rotation.set(0, 0, 0); }
  if (t < T.meer) { K.legs.forEach((l, i) => { l.hp.rotation.x = Math.sin(t * 1.3 + i) * 0.12; l.kn.rotation.x = 0.15; }); }
  // Klopfen bei „Tung Tung Tung“
  let tap = 0; for (const tt of [T.tung1, T.tung2, T.tung3]) if (t > tt - 0.05 && t < tt + 0.16) tap = Math.max(tap, Math.sin(clamp((t - tt + 0.05) / 0.21) * Math.PI));
  L.sh.rotation.x = -0.9 * smooth(T.tung - 0.2, T.tung + 0.2, t) * (1 - smooth(T.stare, T.stare + 0.4, t)); L.el.rotation.x = L.sh.rotation.x * 0.8; L.sh.rotation.z = lerp(-0.22, 0.35, smooth(T.tung - 0.2, T.tung + 0.2, t) * (1 - smooth(T.stare, T.stare + 0.4, t)));
  R.el.rotation.x -= 0; R.sh.rotation.x += tap * 0.55; K.bat.rotation.x += tap * 0.5;
  // Geschenk überreichen
  const give = smooth(T.gibt, T.gibt + 0.5, t) * (1 - smooth(T.gibt + 1.7, T.gibt + 2.2, t)); L.sh.rotation.x = lerp(L.sh.rotation.x, -1.45, give); L.el.rotation.x = lerp(L.el.rotation.x, -0.1, give); L.sh.rotation.z = lerp(L.sh.rotation.z, 0, give);
  // Schlag aufs Wasser
  if (t > T.haut - 0.1 && t < T.meer + 0.6) { const up = smooth(T.haut - 0.1, T.haut + 0.45, t), dn = smooth(T.haut + 0.5, T.haut + 0.7, t); R.sh.rotation.x = lerp(lerp(-0.45, -3.0, up), -1.2, dn); R.el.rotation.x = lerp(-1.3, -0.2, up); K.bat.rotation.x = lerp(-1.25, -0.2, up); }
  if (walk) { const ph = (t - T.weg) * 5.2; K.legs.forEach((l, i) => { const s = Math.sin(ph + i * Math.PI); l.hp.rotation.x = s * 0.6; l.kn.rotation.x = Math.max(0, -s) * 0.9; }); L.sh.rotation.x = Math.sin(ph) * 0.5; K.g.position.y += Math.abs(Math.cos(ph)) * 0.12; }
  if (t > T.weg - 0.2) { R.sh.rotation.x = -0.25; R.el.rotation.x = -0.7; K.bat.rotation.x = -1.9; }
  // Glupschaugen folgen der Kamera
  K.g.updateMatrixWorld(true); const cl = K.face.worldToLocal(camera.position.clone()); const d = cl.normalize();
  K.pupils.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 0.2 + d.x * 0.055, 0.05 + d.y * 0.055, 0.585); });
  K.aura.material.opacity = 0.35 + 0.15 * Math.sin(t * 3); K.L.intensity = 14 * smooth(T.sahur, T.tung, t);
}
function giftAt(t, pov) { GIFT.visible = t > T.tung && t < DURATION + 1; if (!GIFT.visible) return; GIFT.scale.setScalar(1.25);
  const hand = new THREE.Vector3(); TUNG.arms[0].hd.updateMatrixWorld(true); TUNG.arms[0].hd.getWorldPosition(hand);
  const u = ease.io(smooth(T.gibt + 0.9, T.gibt + 1.7, t)); const qT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI)); // Griff oben? -> Schläger aufrecht
  if (u <= 0) { GIFT.position.copy(hand); GIFT.quaternion.setFromEuler(new THREE.Euler(Math.PI, 0, 0.2)); return; }
  let tgt, q;
  if (pov) { povArm[1].hd.updateMatrixWorld(true); tgt = povArm[1].hd.getWorldPosition(new THREE.Vector3()); q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI * 0.62, 0, -0.15))); }
  else { PL.arms[1].updateMatrixWorld(true); tgt = PL.arms[1].localToWorld(V(0, -1.0, 0.1)); q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PL.root.rotation.y, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-2.5, 0, 0.25))); }
  GIFT.position.copy(hand.lerp(tgt, u)); GIFT.quaternion.setFromEuler(new THREE.Euler(Math.PI, 0, 0.2)).slerp(q, u); }
// =====================================================================
// Kamera-Helfer
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
function look(pos, tgt, fov) { camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(tgt); camera.fov = fov; camera.updateProjectionMatrix(); }
const headW = () => { PL.neck.updateMatrixWorld(true); return PL.neck.localToWorld(V(0, 0.44, 0)); };
// Ego-Perspektive: Auge knapp über der Welle, Blick über Gier/Neigung
function pov(t, yaw, pitch = 0, fov = 62, roll = 0) { const [x, z] = PXZ(t); const h = waveH(x, z, t);
  let y = h + 0.3 + Math.sin(t * 2.2) * 0.05 - dunk(t) * 1.1 - sinkK(t) * 2.2; if (t > T.meer) y = Math.max(y, BED + 1.55);
  camera.position.set(x, y, z); camera.up.set(Math.sin(roll) * Math.cos(yaw), Math.cos(roll), -Math.sin(roll) * Math.sin(yaw));
  camera.lookAt(x + Math.sin(yaw) * Math.cos(pitch), y + Math.sin(pitch), z + Math.cos(yaw) * Math.cos(pitch)); camera.fov = fov; camera.updateProjectionMatrix();
  // Kopf wippt mit der Wellenneigung
  const sl = (waveH(x + 0.6, z, t) - waveH(x - 0.6, z, t)) * 0.25; camera.rotateZ(sl); st.pov = true; }
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f) => S.push({ s, e, f });
const ST0 = { pov: false, arms: null, aim: 0, uw: null, rain: true, dark: 0, vig: 0.5, shake: 0, crew: false };
const st = { ...ST0 };
const SL = (x, y, z) => SHIP.localToWorld(V(x, y, z));
// 1) Luftaufnahme: Kreuzfahrtschiff im Sturm, Sturzflug Richtung Reling
shot(0, T.deck, (lt, t, d) => { const pl = SL(17, 17.5, 120); camSpline(lt, d, [SL(170, 120, 330), SL(95, 60, 210), SL(38, 24, 134)], [SL(0, 20, 0), SL(8, 20, 80), pl], ease.io, 56, 48); });
// 2) Spieler an der Reling (Gesicht, Regen, Lichter)
shot(T.deck, T.kipp, (lt, t, d) => { camSpline(lt, d, [SL(21.8, 17.2, 117.2), SL(20.6, 17.5, 118.4)], [SL(17.1, 17.55, 120)], ease.sine, 44, 40); hand(t, 0.03); });
// 3) Er rutscht aus und kippt über die Reling (vom Deck aus)
shot(T.kipp, T.kipp + 0.5, (lt, t, d) => { camSpline(lt, d, [SL(13.4, 18.8, 126.8), SL(14.0, 19.2, 125.6)], [SL(17.6, 17.0, 120.2), SL(18.8, 15.0, 120)], ease.out, 52, 56); shakeCam(t, 0.02); });
// 4) Von der Wasseroberfläche: Sturz Richtung Kamera, Aufprall
shot(T.kipp + 0.5, T.splash + 0.14, (lt, t, d) => { look(V(7.5, 1.4, 6.5), V(-1.5, 10, 0.5).lerp(V(0, 0.6, 0), ease.io(clamp(lt / d))), 60); hand(t, 0.06); if (t > T.splash) shakeCam(t, 0.08); });
// 5) Unter Wasser: Ego, Blasen, Blick nach oben
shot(T.splash + 0.14, T.look + 0.1, (lt, t, d) => { const u = lt / d; camera.position.set(0, lerp(-2.6, -0.9, u), 0); camera.up.set(0, 1, 0); camera.lookAt(0.6 * Math.sin(t * 3), 2, -1.5 + u); camera.fov = 70; camera.updateProjectionMatrix(); camera.rotateZ(Math.sin(t * 4) * 0.2); st.pov = true; st.uw = true; st.arms = "tread"; });
// 6) Ego: panisch umsehen
shot(T.look + 0.1, T.look + 2.7, (lt, t, d) => { const k = [Math.PI + 1.1, Math.PI - 0.9, Math.PI + 0.25, Math.PI + 2.2, Math.PI - 0.2]; const u = lt / d * (k.length - 1), i = Math.min(k.length - 2, Math.floor(u)), f = ease.io(u - i);
  pov(t, lerp(k[i], k[i + 1], f), 0.04 + Math.sin(t * 3) * 0.05, 64); st.arms = "tread"; hand(t, 0.04); });
// 7) Gesicht in den Wellen (Panik)
shot(T.look + 2.7, T.schiff, (lt, t, d) => { const hw = headW(); const yaw = PL.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)); const s = V(fw.z, 0, -fw.x);
  const c = hw.clone().add(fw.clone().multiplyScalar(lerp(2.6, 1.9, lt / d))).add(s.multiplyScalar(0.5)); c.y = Math.max(waveH(c.x, c.z, t) + 0.35, hw.y + 0.05); look(c, hw.clone().add(V(0, 0.05, 0)), 46); hand(t, 0.05); });
// 8) Ego: das Schiff fährt einfach weiter
shot(T.schiff, T.schwimm, (lt, t, d) => { pov(t, Math.PI + 0.08 + Math.sin(t * 0.9) * 0.05, 0.05, lerp(44, 36, lt / d)); st.arms = "tread"; hand(t, 0.03); });
// 9) Ego: kraulen, hinterher
shot(T.schwimm, T.null, (lt, t, d) => { pov(t, Math.PI + Math.sin(t * 2.6) * 0.06, 0.02, 66, Math.sin(t * 5.3) * 0.08); st.arms = "crawl"; });
// 10) Drohne: winziger Schwimmer, riesiges Meer
shot(T.null, T.regel, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x + 9, 30, z + 26), V(x + 4, 62, z + 14)], [V(x, 0, z), V(x - 2, 0, z - 20)], ease.sine, 52, 58); });
// 11) Nahaufnahme: zittern, Kälteschock
shot(T.regel, T.minute, (lt, t, d) => { const hw = headW(); const yaw = PL.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)); const s = V(fw.z, 0, -fw.x);
  const c = hw.clone().add(fw.clone().multiplyScalar(lerp(1.8, 1.35, lt / d))).add(s.multiplyScalar(-0.75)); c.y = Math.max(waveH(c.x, c.z, t) + 0.3, hw.y + 0.15); look(c, hw.clone().add(V(0, 0.02, 0)), 44); shakeCam(t, 0.008); });
// 12) Ego: Wellen schlagen über dir zusammen
shot(T.minute, T.eng, (lt, t, d) => { pov(t, Math.PI - 0.15 + Math.sin(t * 1.4) * 0.2, 0.08, 66, Math.sin(t * 3.1) * 0.1); st.arms = "tread"; hand(t, 0.04); });
// 13) Unter Wasser: strampelnde Beine von unten
shot(T.eng, T.hilfe, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x + 2.4, -4.2, z + 1.6), V(x + 1.6, -3.6, z + 1.0)], [V(x, -0.9, z)], ease.sine, 62, 58); st.uw = true; st.rain = false; });
// 14) Er schreit um Hilfe, winkt
shot(T.hilfe, T.licht, (lt, t, d) => { const hw = headW(); const yaw = PL.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)); const s = V(fw.z, 0, -fw.x);
  const c = hw.clone().add(fw.clone().multiplyScalar(lerp(3.0, 2.4, lt / d))).add(s.multiplyScalar(-1.3)); c.y = Math.max(waveH(c.x, c.z, t) + 0.4, hw.y + 0.45); look(c, hw.clone().add(V(0, 0.35, 0)), 52); hand(t, 0.05); });
// 15) Suchscheinwerfer streift übers Wasser (hinter dem Spieler, Blick zum Schiff)
shot(T.licht, T.findet, (lt, t, d) => { const hw = headW(); const c = hw.clone().add(V(1.4, 0.4, 2.8)); c.y = Math.max(waveH(c.x, c.z, t) + 0.5, hw.y + 0.5); look(c, V(hw.x - 6, hw.y + 3, hw.z - 60).lerp(V(hw.x + 4, 1, hw.z - 30), lt / d), 50); hand(t, 0.05); });
// 16) Von oben: der Lichtkegel verfehlt ihn knapp
shot(T.findet, T.ring, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x - 10, 34, z + 18), V(x - 6, 40, z + 10)], [V(x, 0, z - 2)], ease.sine, 50, 46); });
// 17) Heck: Crew wirft einen Rettungsring
shot(T.ring, T.kraft, (lt, t, d) => { camSpline(lt, d, [SL(1.0, 19.2, 139.5), SL(2.0, 19.8, 138.6)], [SL(7, 17.4, 147), SL(9, 17, 165)], ease.sine, 56, 52); st.crew = true; hand(t, 0.03); });
// 18) Ego: schwimm zum Ring!
shot(T.kraft, T.welle, (lt, t, d) => { const [x, z] = PXZ(t); pov(t, Math.atan2(RL.x - x, RL.z - z) + Math.sin(t * 2.6) * 0.05, -0.02, 60, Math.sin(t * 5.3) * 0.07); st.arms = "crawl"; });
// 19) Totale: Riesenwelle nimmt den Ring mit
shot(T.welle, T.nein, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x - 14, 7.5, z + 12), V(x - 9, 9.5, z + 9)], [V(x + 1, 0.5, z - 9), V(x + 9, 1, z - 12)], ease.sine, 56, 54); hand(t, 0.06); });
// 20) Ego: greift ins Leere, Ring treibt weg
shot(T.nein, T.leer, (lt, t, d) => { const [x, z] = PXZ(t); const r = ringAt(t); pov(t, Math.atan2(r.x - x, r.z - z), 0.02, 50); st.arms = "reach"; hand(t, 0.03); });
// 21) Ego: du gehst unter, alles wird dunkel
shot(T.leer, T.leer + 2.0, (lt, t, d) => { pov(t, Math.PI * 0.6 + lt * 0.1, lerp(0.05, 0.6, smooth(0.3, 1.8, lt)), 64, Math.sin(t * 2) * 0.1); st.arms = "tread"; st.dark = 0.25 * smooth(0, 1.8, lt); st.vig = 0.85; });
// 22) Hoch oben: allein im schwarzen Sturm
shot(T.leer + 2.0, T.sahur, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x + 3, 12, z + 6), V(x + 2, 30, z + 4)], [V(x, -1, z)], ease.sine, 50, 60); st.dark = 0.15; st.vig = 0.8; });
// 23) Gold im Himmel: Tung Tung Tung Sahur schwebt herab
shot(T.sahur, T.tung, (lt, t, d) => { const [x, z] = PXZ(t); const c = V(x + 2.2, 0, z + 4.0); c.y = waveH(c.x, c.z, t) + 0.9; look(c, V(0, lerp(30, 6, ease.out(clamp(lt / d))), -16), 54); hand(t, 0.04); });
// 24) Froschperspektive: Sahur klopft mit dem Schläger
shot(T.tung, T.stare, (lt, t, d) => { camSpline(lt, d, [V(3.2, 0, -8.0), V(2.2, 0, -9.0)], [V(0, 4.6, -17.5)], ease.sine, 56, 50); camera.position.y = Math.max(camera.position.y, waveH(camera.position.x, camera.position.z, t) + 0.5); camera.lookAt(0, 4.4, -17.5);
  for (const tt of [T.tung1, T.tung2, T.tung3]) if (t > tt && t < tt + 0.2) shakeCam(t, 0.05); });
// 25) Ego: er starrt dich nur an
shot(T.stare, T.gibt, (lt, t, d) => { const [x, z] = PXZ(t); const g = TUNG.g.position; pov(t, Math.atan2(g.x - x, g.z - z), 0.5, lerp(56, 46, lt / d)); st.arms = "tread"; });
// 26) Ego: du nimmst den riesigen Schläger
shot(T.gibt, T.haut, (lt, t, d) => { const [x, z] = PXZ(t); const g = TUNG.g.position; pov(t, Math.atan2(g.x - x, g.z - z), lerp(0.55, 0.3, smooth(0.8, 2, lt)), 62); st.arms = lt > 1.7 ? "hold" : "grab"; st.aim = smooth(0.5, 1.4, lt); });
// 27) Totale: er haut aufs Wasser
shot(T.haut, T.meer, (lt, t, d) => { camSpline(lt, d, [V(-15, 4.5, -3), V(-17, 5.5, -1)], [V(0, 4, -14)], ease.sine, 54, 58); if (t > T.haut + 0.7) shakeCam(t, 0.18 * (1 - smooth(T.haut + 0.7, T.meer, t))); });
// 28) Epische Luftaufnahme: das Meer teilt sich
shot(T.meer, T.weg, (lt, t, d) => { camSpline(lt, d, [V(-55, 30, 38), V(-62, 62, 30)], [V(10, -8, -10), V(70, -18, -8)], ease.sine, 56, 60); if (lt < 0.8) shakeCam(t, 0.12 * (1 - lt / 0.8)); });
// 29) Am Meeresboden: Sahur läuft weg … und dreht sich um
shot(T.weg, DURATION + 1, (lt, t, d) => { const p = PL.root.position; const tg = TUNG.g.position; camSpline(lt, d, [V(p.x - 4.4, BED + 3.1, p.z + 0.5), V(p.x - 6.8, BED + 3.7, p.z + 0.65)], [V(tg.x, BED + 3.5, CZ)], ease.sine, 54, 50); camera.lookAt(lerp(p.x, tg.x, 0.5), BED + 3.2, lerp(p.z, CZ, 0.5)); st.rain = false; });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3); curT = t;
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  Object.assign(st, ST0);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.5;
  seaAt(t); shipAt(t);
  // Sturzstartpunkt (deterministisch)
  { const a0 = 1.62, rx = -0.7, ry = -1.0, t0 = T.kipp + 0.35; SHIP.position.z = shipZ(t0); SHIP.updateMatrixWorld(true); fallStart = SHIP.localToWorld(V(17.7 + rx * Math.cos(a0) + ry * Math.sin(a0), 17.1 - rx * Math.sin(a0) + ry * Math.cos(a0), 120)); shipAt(t); }
  playerAt(t); tungAt(t);
  if (t > T.ring - 1 && t < T.kraft + 1) crewAt(t); CREW.root.visible = t > T.ring - 1 && t < T.kraft + 1;
  s.f(lt, t, d);
  SEA.updateMatrixWorld(true);
  tungAt(t); giftAt(t, st.pov && st.arms);
  const cp = camera.position;
  const under = st.uw ?? cp.y < waveH(cp.x, cp.z, t) - 0.03;
  // Spieler im POV ausblenden
  PL.root.visible = !st.pov; povArms(st.pov ? st.arms : null, t, st.aim); if (st.pov && st.arms) giftAt(t, true);
  // Ring
  RING.visible = false;
  if (st.crew && t > T.ring - 1) { RING.visible = t < T.ring + 2.9; RING.position.copy(crewRing(t)); RING.rotation.set(t * 4, t * 3, 0); }
  else if (t > T.kraft - 0.5 && t < T.sahur) { RING.visible = true; const r = ringAt(t); RING.position.copy(r); const e = 0.5; RING.rotation.set((waveH(r.x, r.z + e, t) - waveH(r.x, r.z - e, t)) * 0.8, 0, -(waveH(r.x + e, r.z, t) - waveH(r.x - e, r.z, t)) * 0.8); }
  // Meeresboden
  SEABED.visible = seaState.part > 0.02; FISH.forEach((f, i) => { const k = t * (8 + i) + f.userData.s; f.rotation.set(Math.sin(k) * 0.6, f.userData.s, Math.sin(k * 1.3) * 0.8); f.position.y = BED + 0.15 + Math.abs(Math.sin(k * 0.5)) * 0.25; });
  // Suchscheinwerfer
  { const [x, z] = t < T.splash ? [0, 0] : PXZ(t); updateSearch(t, { x, z }); const vis = t < T.meer; SEARCH.visible = beam.visible = beamGlow.visible = vis; }
  // Splash beim Aufprall / beim Schlag
  splash.visible = false;
  if (t > T.splash && t < T.splash + 1.7 && !st.uw) { splash.visible = true; updateSplash(V(0, 0, 0), t - T.splash, 1.4); }
  const slamT = T.haut + 0.7; if (t > slamT && t < slamT + 1.8) { splash.visible = true; updateSplash(V(0.5, 0, -11.5), t - slamT, 3.2); }
  // Himmel, Blitze
  const fl = flashAt(t) + (t > slamT && t < slamT + 0.5 ? (1 - (t - slamT) / 0.5) * 1.2 : 0);
  skyU.flash.value = fl; skyU.time.value = t; skyU.gold.value = smooth(T.sahur, T.tung, t) * (1 + 0.6 * smooth(T.meer, T.weg, t));
  boltL.intensity = fl * 3.5; g.flash.value = fl * 0.12; g.flashCol.value.set(t > T.haut ? "#ffe6b0" : "#dfe8ff");
  sHemi.intensity = 0.38 + 0.25 * smooth(T.meer, T.weg, t); moonL.intensity = 0.3 + 0.5 * smooth(T.meer, T.weg, t);
  // Nebel/Unterwasser
  if (under) { SEA.fog.color.copy(FOG_UNDER); SEA.fog.density = 0.11; skyU.fogC.value.copy(FOG_UNDER); g.sat.value = 0.75; g.vig.value = 0.8; bubbles.visible = true; const fw = new THREE.Vector3(); camera.getWorldDirection(fw); updateBubbles(t, cp, fw); }
  else { SEA.fog.color.copy(FOG_AIR).lerp(new THREE.Color("#3a2c18"), skyU.gold.value * 0.25); SEA.fog.density = lerp(0.0042, 0.0024, smooth(T.meer, T.weg, t)); skyU.fogC.value.copy(SEA.fog.color); bubbles.visible = false; }
  rain.visible = st.rain && !under; if (rain.visible) updateRain(t, cp);
  // Licht an der Kamera
  camFill.position.copy(cp).add(V(0, 1.2, 0.3)); camFill.intensity = st.pov ? 0 : 2.4; camFill.distance = 14;
  g.dark.value = st.dark; g.vig.value = Math.max(g.vig.value, st.vig); if (st.pov && !under) g.vig.value = Math.max(g.vig.value, 0.62);
  camera.near = st.pov ? 0.04 : 0.08; camera.far = 9000; camera.updateProjectionMatrix();
  seaU.uOff.value.set(Math.round(cp.x * 4) / 4, Math.round(cp.z * 4) / 4);
  bloom.strength = 0.8; bloom.threshold = 0.8;
  rpass.scene = SEA; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(SEA, camera); ready = true; renderAt(pending); })();
