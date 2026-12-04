// ---------- Inszenierung: alles als reine Funktion von t ----------
const UP = V(0, 1, 0);
const fwd = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw));
const lookUp = (b, yaw, a) => rotWorld(b, fwd(yaw).cross(UP), a);
const turnHead = (b, a) => rotWorld(b, UP, a);
const heroRunX = (t) => 52 + 9.4 * (t - T.chase);
const HOOKT = (t) => 33.6 + t * 0.55;          // Hook = Vorgriff auf die Jagd
const mouthAt = (t, who = "H") => { const s = TALK.find((q) => q.who === who && t >= q.s - 0.02 && t <= q.e + 0.05); return s ? clamp((MOUTH[Math.floor(t * 30)] || 0) * 1.1) : 0; };
const HOOKP = V(0, 0, 0); let heroX = 0;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
// ---------- Held ----------
const HATFLY = SHADES.clone(); HATFLY.scale.setScalar(0.6 * 1.3); HATFLY.visible = false; CITY.add(HATFLY);
function heroAt(t) {
  const H_ = HERO; let p = V(0, 0, 0), yaw = 0, A = "idle", ta = t, smile = 0.15, disg = false, ph = false, mouthK = 1; H_.g.visible = true; HATFLY.visible = false;
  const post = [];
  if (t < T.bed) { const tc = HOOKT(t); p.set(heroRunX(tc), 0, 0.5); yaw = Math.PI / 2; A = "run"; ta = tc; smile = 0; post.push(() => lookUp(H_.bones.Neck, yaw, -0.1)); }
  else if (t < T.leer) { const y = ROOMY + 0.1; const u = smooth(T.bed + 1.5, T.komisch + 0.1, t);
    p.set(lerp(-1.7, -1.33, u), y, lerp(14.2, 11.45, u)); yaw = Math.PI; A = u > 0 && u < 1 ? "walk" : "idle"; smile = 0.05;
    if (t < T.bed + 1.5) { A = "idle"; yaw = Math.PI - 0.4; post.push(() => { aimBone(H_.bones.RightArm, V(0.2, 1, 0.1), 0.9); aimBone(H_.bones.LeftArm, V(-0.2, 1, 0.1), 0.9); aimBone(H_.bones.RightForeArm, V(0, 1, 0), 0.8); aimBone(H_.bones.LeftForeArm, V(0, 1, 0), 0.8); }); }
    if (t > T.komisch + 0.3) post.push(() => turnHead(H_.bones.Head, Math.sin(t * 1.3) * 0.25)); }
  else if (t < T.hallo) { p.set(10 + 1.3 * (t - T.leer), 0, 0.8); yaw = Math.PI / 2; A = "walk"; post.push(() => turnHead(H_.bones.Head, Math.sin(t * 0.9) * 0.4)); }
  else if (t < T.news) { p.set(26, 0, 0.6); yaw = Math.PI / 2;
    if (t < T.wo) { A = "idle"; post.push(() => { for (const s of ["Right", "Left"]) { aimBone(H_.bones[s + "Arm"], fwd(yaw).add(V(0, -0.35, 0)).add(fwd(yaw + (s === "Right" ? -1 : 1) * Math.PI / 2).multiplyScalar(0.55)), 1); aimBone(H_.bones[s + "ForeArm"], fwd(yaw).add(V(0, 0.9, 0)).add(fwd(yaw + (s === "Right" ? 1 : -1) * Math.PI / 2).multiplyScalar(0.5)), 1); } lookUp(H_.bones.Neck, yaw, 0.12); }); }
    else { A = "headshake"; ta = (t - T.wo) * 0.9; } }
  else if (t < T.face) { p.set(40, 0, -1.5); yaw = 0.62; A = t < T.ich ? "idle" : "idle"; smile = 0; post.push(() => { lookUp(H_.bones.Neck, yaw, 0.32); lookUp(H_.bones.Head, yaw, 0.12); if (t > T.ich) { aimBone(H_.bones.RightArm, fwd(yaw).add(V(0, -0.6, 0)), 0.6); aimBone(H_.bones.RightForeArm, fwd(yaw).add(V(0.0, 1.0, 0)), 1); } }); }
  else if (t < T.tuff) { p.set(46, 0, -1.2); yaw = Math.PI / 2 + 0.3; A = "idle"; ph = t > T.face + 1.6; smile = t > T.handy ? 0.9 : 0.3;
    if (ph) post.push(() => { aimBone(H_.bones.RightArm, fwd(yaw).multiplyScalar(0.35).add(V(0, -0.9, 0)).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.25)), 1); aimBone(H_.bones.RightForeArm, fwd(yaw).add(V(0, 0.55, 0)).add(fwd(yaw + Math.PI / 2).multiplyScalar(0.35)), 1); lookUp(H_.bones.Neck, yaw, -0.25); }); }
  else if (t < T.da) { p.set(46 + 1.3 * (t - T.tuff), 0, -0.6); yaw = Math.PI / 2; A = "walk"; smile = 1; }
  else if (t < T.chase) { p.set(50.6, 0, -0.4); const u = smooth(T.da + 0.2, T.da + 0.7, t); yaw = lerp(Math.PI / 2, -Math.PI / 2 + 0.2, u); A = "idle"; smile = 0; post.push(() => lookUp(H_.bones.Neck, yaw, 0.05)); }
  else if (t < T.geb) { p.set(heroRunX(t), 0, 0.5); yaw = Math.PI / 2; A = "run"; smile = 0; }
  else if (t < T.tuer + 0.15) { const u = clamp((t - T.geb) / (T.tuer + 0.15 - T.geb)); const a = V(heroRunX(T.geb), 0, 0.5), b = V(100, 0, -8), c = V(100.4, 0, -13.2);
    p = u < 0.55 ? a.lerp(b, u / 0.55) : b.lerp(c, (u - 0.55) / 0.45); yaw = u < 0.2 ? lerp(Math.PI / 2, Math.PI, u / 0.2) : Math.PI; A = "run"; smile = 0; }
  else if (t < T.plan) { p.set(100.4, 0, -13.2); const u = smooth(T.tuer + 0.15, T.tuer + 0.6, t); yaw = lerp(Math.PI, 0.15, u); A = "idle"; smile = 0;
    if (t > T.ab - 0.4 && t < T.ab + 0.5) post.push(() => { aimBone(H_.bones.RightArm, fwd(yaw).add(V(0, -0.2, 0)), 1); aimBone(H_.bones.RightForeArm, fwd(yaw).add(V(0, 0.2, 0)), 1); }); }
  else if (t < T.hey) { p.set(128 + 1.15 * (t - T.plan), 0, -8.1); yaw = Math.PI / 2; A = "walk"; disg = true; smile = 0.9; }
  else if (t < T.nein) { p.set(128 + 1.15 * (T.hey - T.plan), 0, -8.1); yaw = Math.PI / 2 - 0.25; A = "idle"; disg = true; smile = 0; }
  else if (t < T.vers) { const x0 = 128 + 1.15 * (T.hey - T.plan), u = t - T.nein; p.set(x0 + 9.5 * u, 0, -8.1 + Math.min(u, 0.6) * 6); yaw = Math.PI / 2 - 0.45; A = "run"; ta = u; disg = true; smile = 0;
    HATFLY.visible = u < 1.4; SHADES.visible = false; const hp = V(x0 + 0.3, 1.75, -8.1); HATFLY.position.set(hp.x - u * 1.5, hp.y + u * 2.2 - 3 * u * u, hp.z + u * 0.6); HATFLY.rotation.set(u * 5, u * 3, u * 4); }
  else { // Versteck
    p.set(-0.75, -200 + 0.05, -0.35); yaw = 0.45; A = t < T.frage ? "sad_pose" : "idle"; ta = t; smile = t > T.frage ? 0.35 : 0;
    if (t > T.frage) { const L = TALK[TALK.length - 1].e; yaw = 0.45; if (t > L + 0.3) post.push(() => turnHead(H_.bones.Head, -0.5 * smooth(L + 0.3, L + 0.8, t))); }
  }
  heroLook(disg, ph); if (t > T.nein && t < T.vers) SHADES.visible = false;
  H_.g.position.copy(p); H_.g.rotation.set(0, yaw, 0); H_.pose(A, ta); post.forEach((f) => f());
  H_.face(clamp(mouthAt(t) * 0.9 * mouthK), smile); heroX = p.x;
}
// ---------- Frauen + Menge ----------
const SLOT = (i) => V(92.9 + (i % 13) * 1.12, 0, -9.85 + Math.floor(i / 13) * 0.75);
function chaseWomanPos(i, tc) { const lag = 7 + i * 0.85 + hash(i, 7) * 3, lane = -5.2 + hash(i, 9) * 10.4; const x0 = 25 - (lag - 7) * 0.4;
  let x = tc < T.chase ? x0 : x0 + 11.2 * (tc - T.chase); x = Math.min(x, heroRunX(Math.min(tc, T.geb + 2)) - 2.2 - i * 0.12); return { x, z: lane }; }
function womenAt(t) {
  WOMEN.forEach((w) => (w.g.visible = false)); WPHONES.forEach((p, k) => (p.visible = k % 3 === 0));
  const chase = t < T.bed || (t >= T.da && t < T.plan);
  if (chase) { const tc = t < T.bed ? HOOKT(t) : t;
    WOMEN.forEach((w, i) => { const { x, z } = chaseWomanPos(i, tc); const s = SLOT(i); let p = V(x, 0, z), yaw = Math.PI / 2, A = "run", ta = tc * 1.0 + hash(i, 2) * 3;
      const u = smooth(s.x - 9, s.x - 0.5, x); if (u > 0) { p.lerpVectors(V(x, 0, z), s, u); yaw = lerp(Math.PI / 2, Math.PI, u); if (u >= 1) { A = "idle"; } }
      if (tc < T.chase) { A = "idle"; yaw = Math.PI / 2 + (hash(i, 4) - 0.5) * 0.8; if (i === 1) { p.set(22.2, 0, 1.15); } }
      w.g.visible = true; w.g.position.copy(p); w.g.rotation.set(0, yaw, 0); w.pose(A, ta);
      if (tc < T.chase && i === 1) { aimBone(w.bones.RightArm, V(1, 0.25, -0.05), 1); aimBone(w.bones.RightForeArm, V(1, 0.22, -0.05), 1); }
      else if (A === "idle" && u >= 1) { for (const s2 of ["Right", "Left"]) { aimBone(w.bones[s2 + "Arm"], V(s2 === "Right" ? -0.4 : 0.4, 0.55, -1), 1); aimBone(w.bones[s2 + "ForeArm"], V(0, 0.9, -0.5), 1); } }
      else if (i % 3 === 0 && tc > T.chase) { aimBone(w.bones.RightArm, fwd(yaw).multiplyScalar(0.6).add(V(0, 0.7, 0)).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.3)), 1); aimBone(w.bones.RightForeArm, fwd(yaw).multiplyScalar(-0.3).add(V(0, 1, 0)), 1); } }); }
  else if (t >= T.plan && t < T.vers) { const hx = heroX;
    WOMEN.slice(0, 12).forEach((w, i) => { let p, yaw, A = "walk", ta = t + i;
      if (i === 0) { const sx = 128 + 1.15 * (T.hey - T.plan) + 1.3; if (t < T.hey) { p = V(sx + 9 - 1.2 * (t - T.plan) - 3.6 + 3.6, 0, -7.0); p.x = Math.max(sx, 148 - 1.3 * (t - T.plan) - 4); yaw = -Math.PI / 2; }
        else if (t < T.nein) { p = V(sx, 0, -7.2); yaw = -Math.PI / 2 - 0.5; A = "idle"; }
        else { const u = t - T.nein; p = V(sx + 8.5 * Math.max(0, u - 0.25), 0, -7.2 + Math.min(u, 0.6) * 5); yaw = Math.PI / 2 - 0.4; A = u > 0.25 ? "run" : "idle"; } }
      else { const dir = i % 2 ? 1 : -1, z = i % 2 ? -9.0 : 8.6; p = V(118 + i * 3.1 + dir * 1.1 * (t - T.plan), 0, z); yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        if (t > T.nein + 0.3) { const u = t - T.nein - 0.3; p.x += 8.5 * u; p.z = lerp(z, -2 + (i % 5) * 1.2, Math.min(1, u)); yaw = Math.PI / 2; A = "run"; ta = t + i * 0.3; } }
      w.g.visible = true; w.g.position.copy(p); w.g.rotation.set(0, yaw, 0); w.pose(A, ta);
      if (i === 0 && t >= T.hey && t < T.nein + 0.25) { aimBone(w.bones.RightArm, fwd(yaw).add(V(0, 0.15, 0)), 0.8); aimBone(w.bones.RightForeArm, fwd(yaw).add(V(0, 0.2, 0)), 0.8); } });
    WPHONES.forEach((p) => (p.visible = false)); }
  // Sprite-Menge
  const crowdOn = t < T.bed || (t >= T.da && t < T.plan) || (t >= T.nein && t < T.vers);
  CROWD.forEach((s, i) => { s.visible = crowdOn; if (!crowdOn) return; const d = s.userData; let x, z = d.lane, run = true, heading = Math.PI / 2;
    if (t >= T.nein) { const u = t - T.nein; x = 112 - d.lag * 0.5 + 9 * u * d.sp; z = -2 + (d.lane * 0.6); }
    else { const tc = t < T.bed ? HOOKT(t) : t; const x0 = 22 - d.lag * 0.6; x = tc < T.chase ? x0 : x0 + 13.5 * d.sp * (tc - T.chase); if (tc < T.chase) run = false;
      const lim = 90 - (d.lag - 14) * 0.08 + (d.lane + 6) * 0.2; if (x > lim) { x = lim - (d.lag % 7); run = false; } }
    s.position.set(x, 0.0, z); spriteFrame(s, run ? (t * 14 + d.ph) : 0, heading); });
}
// ---------- Shots ----------
const S = []; const shot = (s, e, f, sunP = null) => S.push({ s, e, f, sunP });
const HP = () => headPos(HERO);
// HOOK (Vorgriff): Jagd – drei Einstellungen
shot(0, 1.7, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 5.2, 1.15, 1.6), V(h.x + 4.4, 1.25, 1.2)], [V(h.x - 2, 1.4, 0.3)], ease.lin, 46, 42); hand(t, 0.05); });
shot(1.7, 3.2, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x - 46, 13, -2.5), V(h.x - 36, 10, -1.5)], [V(h.x - 4, 1, 0), V(h.x, 1, 0)], ease.out, 50, 46); });
shot(3.2, T.bed, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 2.4, h.y + 0.05, 2.0), V(h.x + 2.0, h.y, 1.7)], [h.clone().add(V(0, -0.05, -0.1))], ease.sine, 40, 36); hand(t, 0.025); });
// Zimmer: Wecker → Aufstehen → Blick aus dem Fenster
const RY = ROOMY;
shot(T.bed, T.bed + 1.4, (lt, t, d) => camSpline(lt, d, [V(-0.62, RY + 0.9, 15.0), V(-0.7, RY + 0.85, 15.15)], [V(-0.9, RY + 0.73, 15.55)], ease.sine, 32, 26));
shot(T.bed + 1.4, T.komisch + 0.2, (lt, t, d) => camSpline(lt, d, [V(2.9, RY + 2.1, 11.6), V(2.6, RY + 1.9, 11.9)], [V(-1.6, RY + 1.1, 13.4), V(-1.4, RY + 1.3, 12.2)], ease.sine, 54, 50));
shot(T.komisch + 0.2, T.leer, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.8, 0.25, 1.9)), h.clone().add(V(0.6, 0.18, 1.5))], [V(-1.6, 12.0, 0), V(-2.5, 10, -12)], ease.sine, 52, 46); });
// Leere Stadt
const EL = T.leer + 2.2;
shot(T.leer, EL, (lt, t, d) => camSpline(lt, d, [V(-40, 34, 3), V(-12, 18, 0.5)], [V(30, 2, 0), V(40, 0, 0)], ease.out, 56, 52), [10, 0, 50]);
shot(EL, T.hallo, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 4.4, 1.05, 2.0), V(h.x + 3.8, 1.1, 1.7)], [h.clone().add(V(0, -0.45, 0))], ease.lin, 50, 48); });
// „Hallo?!“ – symmetrische Totale, dann nah
shot(T.hallo, T.wo, (lt, t, d) => camSpline(lt, d, [V(4, 7.5, 0.6), V(8, 5.5, 0.6)], [V(40, 2, 0.6)], ease.out, 52, 50), [26, 0, 30]);
shot(T.wo, T.news, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(2.0, 0.05, -1.2)), h.clone().add(V(1.6, 0.02, -0.85))], [h.clone()], ease.sine, 40, 38); });
// Eilmeldung auf den Riesenbildschirmen
const N2 = T.news + 1.6;
shot(T.news, N2, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x - 2.4, 0.9, h.z - 3.2), V(h.x - 2.0, 1.0, h.z - 2.6)], [V(46, 10, 10), V(47, 12.5, 10)], ease.out, 58, 54); }, [44, 2, 30]);
shot(N2, T.ich, (lt, t, d) => camSpline(lt, d, [V(58, 2.2, -2.5), V(64, 3.2, -3)], [V(140, 14, 2), V(150, 16, 0)], ease.sine, 46, 42), [70, 0, 60]);
shot(T.ich, T.face, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(1.4, -0.05, 1.9)), h.clone().add(V(0.95, -0.05, 1.3))], [h.clone().add(V(0, 0.02, 0))], ease.out, 40, 34); });
// Gesicht überall: Plakatwand, dann Handy
const F2 = T.face + 1.6;
shot(T.face, F2, (lt, t, d) => camSpline(lt, d, [V(39, 1.9, 7.4), V(52, 2.1, 7.6)], [V(43, 2.3, 10.4), V(56, 2.4, 10.4)], ease.lin, 44, 44), [48, 8, 20]);
shot(F2, T.handy + 0.6, (lt, t, d) => { const h = HP(), f = fwd(HERO.g.rotation.y); camSpline(lt, d, [h.clone().addScaledVector(f, 1.7).add(V(0, -0.3, 0)), h.clone().addScaledVector(f, 1.4).add(V(0, -0.25, 0))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 42, 38); });
shot(T.handy + 0.6, T.tuff, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(2.3, -0.1, -0.4)), h.clone().add(V(1.7, -0.08, -0.25))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 40, 36); });
// „lowkey tuff“: Held schlendert, Froschperspektive
shot(T.tuff, T.da, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 3.6, 0.35, -1.6), V(h.x + 3.0, 0.4, -1.4)], [h.clone().add(V(0, -0.25, 0))], ease.lin, 46, 44); }, [50, 0, 24]);
// „DA IST ER!“: über die Schulter der Frau
shot(T.da, T.chase, (lt, t, d) => camSpline(lt, d, [V(17.6, 2.7, 2.3), V(18.2, 2.55, 2.1)], [V(52, 1.1, -0.4)], ease.out, 40, 32), [36, 0, 30]);
// Jagd
const C2 = T.selfies - 0.2, C3 = T.heli - 0.3;
shot(T.chase, C2, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 5.5, 1.3, 1.8), V(h.x + 4.6, 1.2, 1.4)], [V(h.x - 3, 1.3, 0.3)], ease.lin, 50, 46); hand(t, 0.05); });
shot(C2, C3, (lt, t, d) => { const w = WOMEN[0].g.position; camSpline(lt, d, [V(w.x + 3.8, 1.6, w.z + 2.6), V(w.x + 3.3, 1.5, w.z + 2.2)], [V(w.x - 4, 1.3, w.z - 1)], ease.lin, 50, 48); hand(t, 0.06); });
shot(C3, T.geb, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 7, 0.5, -3.2), V(h.x + 5.5, 0.6, -2.8)], [V(h.x - 6, 13, 3), V(h.x - 3, 9, 2)], ease.sine, 60, 56); hand(t, 0.05); });
// Hotel-Lobby: rein, Tür zu, abschließen, Frauen an der Scheibe
shot(T.geb, T.tuer + 0.1, (lt, t, d) => camSpline(lt, d, [V(100.9, 1.6, -17.8), V(100.8, 1.55, -17.2)], [V(100, 1.3, -10.6)], ease.sine, 54, 52), [100, -8, 22]);
shot(T.tuer + 0.1, T.ab + 0.55, (lt, t, d) => camSpline(lt, d, [V(101.1, 1.5, -12.6), V(100.95, 1.47, -12.3)], [V(100.4, 1.35, -10.6)], ease.sine, 44, 40), [100, -8, 22]);
shot(T.ab + 0.55, T.plan, (lt, t, d) => { camSpline(lt, d, [V(100.3, 1.6, -16.6), V(100.3, 1.55, -15.9)], [V(100.2, 1.5, -10)], ease.sine, 56, 52); if (lt < 0.4) shakeCam(t, 0.02); }, [100, -8, 22]);
// Verkleidung
const PK = T.keiner;
shot(T.plan, PK, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(2.6, -0.2, 0.9)), h.clone().add(V(2.1, -0.15, 0.7))], [h.clone().add(V(0, -0.15, 0))], ease.lin, 44, 42); }, [132, -6, 24]);
shot(PK, T.hey, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x, 1.5, h.z + 5.5), V(h.x + 0.3, 1.45, h.z + 5.0)], [h.clone().add(V(0, -0.5, 0))], ease.lin, 46, 44); }, [134, -6, 24]);
// „Hey … bist du nicht …?!“
const HY = T.hey + 1.0;
shot(T.hey, HY, (lt, t, d) => { const w = headPos(WOMEN[0]), h = HP(); const dir = h.clone().sub(w).setY(0).normalize(), sd = V(-dir.z, 0, dir.x); camSpline(lt, d, [h.clone().addScaledVector(dir, 0.9).addScaledVector(sd, 0.55).add(V(0, 0.12, 0)), h.clone().addScaledVector(dir, 0.7).addScaledVector(sd, 0.5).add(V(0, 0.1, 0))], [w.clone()], ease.sine, 40, 36); }, [136, -6, 20]);
shot(HY, T.nein, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(1.5, 0.05, -1.5)), h.clone().add(V(1.15, 0.02, -1.15))], [h.clone()], ease.out, 38, 34); }, [136, -6, 20]);
// „NEIN!“ – Flucht, Hut fliegt
shot(T.nein, T.vers, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 6, 2.4, h.z + 6.5), V(h.x + 4.5, 2.0, h.z + 5)], [V(h.x - 3, 1.0, h.z)], ease.out, 54, 50); if (lt < 0.3) shakeCam(t, 0.04); }, [140, -4, 26]);
// Versteck
const VY = -200; const V2 = T.vers + 2.4;
shot(T.vers, V2, (lt, t, d) => camSpline(lt, d, [V(1.2, VY + 1.9, 1.25), V(0.9, VY + 1.7, 1.0)], [V(-0.6, VY + 1.0, -0.4)], ease.sine, 54, 46), [0, 0, 8]);
shot(V2, T.frage, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(1.7, VY + 1.55, 1.0), V(1.3, VY + 1.75, 1.2)], [V(0.9, VY + 1.25, -1.4), h.clone().add(V(0, -0.15, 0))], ease.io, 46, 42); }, [0, 0, 8]);
const QW = T.frage + 4.6;
shot(T.frage, QW, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(fwd(0.45).multiplyScalar(1.7)).add(V(0, -0.02, 0)), h.clone().add(fwd(0.45).multiplyScalar(1.35))], [h.clone().add(V(0, -0.03, 0))], ease.sine, 38, 34); hand(t, 0.004); }, [0, 0, 8]);
shot(QW, DURATION + 1, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(fwd(0.45).multiplyScalar(1.45)).add(V(0.15, 0.1, 0)), h.clone().add(fwd(0.45).multiplyScalar(1.6)).add(V(0.3, 0.2, 0))], [h.clone().add(V(0, -0.2, 0))], ease.sine, 44, 48); hand(t, 0.004); }, [0, 0, 8]);
// ---------- Rendern ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.06; g.warm.value = 0.06; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.35; g.grain.value = 0.01;
  const inHide = t >= T.vers; const inRoom = t >= T.bed && t < T.leer;
  // Welt-Zustand
  updateFun(t); const morning = t >= T.bed && t < T.news; updateLights(t, t >= T.bed && t < T.da); updatePapers(t, t >= T.leer && t < T.news);
  screensOn(t, t < T.bed ? -10 : T.news + 0.15); POSTERS.forEach((p) => (p.visible = t < T.bed || t >= T.face)); BUSAD.visible = t < T.bed || t >= T.face;
  drawClock(Math.sin(t * 9) > -0.2);
  const heliOn = t < T.bed || (t >= T.chase && t < T.plan) || (t >= T.nein && t < T.vers); HELI.visible = heliOn;
  heroAt(t); womenAt(t); WOMEN[0].face(clamp(mouthAt(t, "W") * 0.9), 0.1);
  if (heliOn) { const tc = t < T.bed ? HOOKT(t) : t; const hx = t >= T.nein ? heroX : Math.min(heroRunX(Math.min(tc, T.geb)), 100); heliAt(t, V(hx - 7 + Math.sin(t * 0.4) * 2, 21, 5), Math.PI / 2 - 0.2); }
  // Tür + Schloss
  const dc = t >= T.tuer && t < T.vers ? smooth(T.tuer, T.tuer + 0.35, t) : t >= T.geb && t < T.tuer ? 0 : 1; const open = (t >= T.geb - 0.4 && t < T.tuer) ? 1 : 1 - dc;
  DOORL.position.x = 99.2 - open * 1.5; DOORR.position.x = 100.8 + open * 1.5; LOCK.position.set(100.0, 1.35 + (t > T.ab ? 0 : 0.35), -10.55); LOCK.rotation.z = t > T.ab ? 0 : Math.PI / 2;
  // Versteck: Glühbirne pendelt, am Ende rüttelt die Tür
  BULB.rotation.z = Math.sin(t * 1.6) * 0.12; BULB.rotation.x = Math.cos(t * 1.3) * 0.06; const L = TALK[TALK.length - 1].e;
  HIDE.userData.door.rotation.y = t > L + 0.2 ? Math.sin(t * 38) * 0.012 : 0; HIDE.userData.gap.material.color.setScalar(t > L + 0.5 ? (Math.sin(t * 7) > 0 ? 0.35 : 1.4) : 1.4);
  ROOM.visible = inRoom || t < T.bed; // Zimmer nur im Hausinneren nötig
  if (s.sunP) sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); else { const h = HP(); sunAt(h.x, h.z, 18); }
  CITY.updateMatrixWorld(true);
  s.f(lt, t, d);
  // Licht/Farbe je Szene
  if (inRoom) { g.warm.value = 0.1; } if (inHide) { g.sat.value = 0.92; g.warm.value = 0.18; g.vig.value = 0.6; }
  if (t > T.news && t < T.news + 0.4) { g.flash.value = 0.35 * (1 - (t - T.news) / 0.4); g.flashCol.value.set("#bfe0ff"); g.rgb.value = 0.5 * (1 - (t - T.news) / 0.4); }
  if (t > T.da && t < T.da + 0.25) { g.rgb.value = 0.6; }
  if (t > T.nein && t < T.nein + 0.3) { g.rgb.value = 0.7 * (1 - (t - T.nein) / 0.3); g.tear.value = 0.4 * (1 - (t - T.nein) / 0.3); }
  if (t > T.bed - 0.05 && t < T.bed + 0.25) { g.flash.value = 0.6 * (1 - (t - T.bed + 0.05) / 0.3); g.flashCol.value.set("#ffffff"); }
  CITY.fog.near = inHide || inRoom ? 400 : 70; CITY.fog.far = inHide || inRoom ? 900 : 420;
  camera.near = 0.03; camera.far = 1500; camera.updateProjectionMatrix();
  rpass.scene = CITY; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(CITY, camera); ready = true; renderAt(pending); })();
