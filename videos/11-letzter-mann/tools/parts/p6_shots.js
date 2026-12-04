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
// ---------- Tag 3: Grill + Käfig in der Vorstadt-Seitenstraße (x = 30) ----------
const GRILL = new THREE.Group(); GRILL.position.set(30, 0, 47.2); CITY.add(GRILL); const SMOKE = [];
{ const bm = M("#1d1f24", { metalness: 0.5, roughness: 0.4 }); const b = box(1.1, 0.42, 0.62, bm, 0.08); b.position.y = 0.92; GRILL.add(b);
  for (const [x, z] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]]) { const l = box(0.06, 0.75, 0.06, bm, 0.01); l.position.set(x, 0.38, z); GRILL.add(l); }
  const coal = box(1.0, 0.04, 0.52, NEON("#ff7a2a", 1.3)); coal.position.y = 1.12; GRILL.add(coal);
  for (let k = 0; k < 5; k++) { const w = cyl(0.045, 0.045, 0.34, M("#9a4a2a", { roughness: 0.5 }), 10); w.rotation.x = Math.PI / 2; w.position.set(-0.36 + k * 0.18, 1.18, 0); GRILL.add(w); }
  const sm = new THREE.MeshStandardMaterial({ color: "#d8d4cc", transparent: true, opacity: 0.35, roughness: 1, depthWrite: false });
  for (let k = 0; k < 7; k++) { const p = sph(0.16, sm.clone(), 10); GRILL.add(p); SMOKE.push(p); }
  const tb = box(1.2, 0.06, 0.7, M("#c8873e", { roughness: 0.8 }), 0.02); tb.position.set(1.6, 0.75, 0.4); GRILL.add(tb); for (const x of [-0.5, 0.5]) { const l = box(0.06, 0.72, 0.6, M("#a06a2e")); l.position.set(1.6 + x, 0.37, 0.4); GRILL.add(l); }
  for (let k = 0; k < 3; k++) { const c = cyl(0.05, 0.05, 0.14, M(["#c0392b", "#2e86c1", "#f1c40f"][k], { metalness: 0.6, roughness: 0.3 }), 10); c.position.set(1.3 + k * 0.22, 0.85, 0.35); GRILL.add(c); }
  GRILL.traverse((o) => { if (o.isMesh && o.material.opacity === 1) o.castShadow = true; }); }
const CAGE = new THREE.Group(); CITY.add(CAGE);
{ const cm = M("#ff4fa0", { metalness: 0.6, roughness: 0.3 }), S2 = 1.15, Hc = 2.9;
  for (const [ax, sgn] of [["x", -1], ["x", 1], ["z", -1], ["z", 1]]) for (let k = -3; k <= 3; k++) { const b = cyl(0.03, 0.03, Hc, cm, 8); const o = k * (S2 / 3.2); if (ax === "x") b.position.set(o, Hc / 2, sgn * S2); else b.position.set(sgn * S2, Hc / 2, o); CAGE.add(b); }
  for (const y of [0.04, Hc]) { const f = box(S2 * 2 + 0.12, 0.08, S2 * 2 + 0.12, cm, 0.02); f.position.y = y; if (y > 1) CAGE.add(f); else { for (const [x, z, w, d] of [[0, -S2, S2 * 2.1, 0.1], [0, S2, S2 * 2.1, 0.1], [-S2, 0, 0.1, S2 * 2.1], [S2, 0, 0.1, S2 * 2.1]]) { const r = box(w, 0.1, d, cm, 0.02); r.position.set(x, 0.05, z); CAGE.add(r); } } }
  const mid = box(S2 * 2.1, 0.06, 0.08, cm, 0.02); mid.position.set(0, 1.0, -S2); CAGE.add(mid);
  const hs = new THREE.Shape(); hs.moveTo(0, -0.12); hs.bezierCurveTo(-0.2, 0.02, -0.12, 0.16, 0, 0.07); hs.bezierCurveTo(0.12, 0.16, 0.2, 0.02, 0, -0.12);
  const lock = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.06, bevelEnabled: false }), M("#ffd23a", { metalness: 0.3, roughness: 0.3, emissive: "#ffb020", emissiveIntensity: 0.5 })); lock.position.set(0.35, 0.95, -S2 - 0.08); CAGE.add(lock);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: canvasTex(512, 128, (c) => { c.fillStyle = "#ff4fa0"; c.fillRect(0, 0, 512, 128); c.fillStyle = "#fff"; c.font = 'bold 82px "Lilita One"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("MEINS ❤", 256, 68); }), toneMapped: false })); sg.position.set(0, Hc + 0.3, -S2); CAGE.add(sg);
  const sp = box(0.06, 0.32, 0.06, cm); sp.position.set(0, Hc + 0.12, -S2); CAGE.add(sp);
  CAGE.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
const FPOS = [V(28.9, 0, 46.0), V(31.1, 0, 46.0)];
function fakesAt(t) { const on = t >= T.vers - 0.2; FAKE.forEach((a, k) => { a.g.visible = on; if (!on) return;
    const h = HERO.g.position; let p = FPOS[k].clone(); if (t >= T.cage) p = V(k ? 31.35 : 28.65, 0, 46.5);
    const to = h.clone().sub(p).setY(0); let yaw = Math.atan2(to.x, to.z), A = "idle", ta = t + k * 1.3; const sm = t >= T.reveal ? 1 : 0.8;
    if (t < T.bro) yaw = Math.PI + (k ? -0.9 : 0.9) * (t < T.zwei ? 1 : 1 - smooth(T.zwei, T.zwei + 0.6, t)); // stehen erst zum Grill
    a.g.position.copy(p); a.g.rotation.set(0, yaw, 0); a.pose(A, ta);
    const u = t < T.reveal + 0.1 ? 0 : (t - T.reveal - 0.1) / 0.7; fakeLook(a, u, k);
    if (k === 0 && t >= T.locker + 0.6 && t < T.reveal + 0.1) { const e = smooth(T.locker + 0.6, T.locker + 1.1, t); a.dis.bd.rotation.z = -0.28 * e; a.dis.bd.position.y = -0.07 * e; a.dis.bd.position.x = 0.05 * e; }
    const f = fwd(yaw);
    if (k === 0 && t >= T.bro && t < T.bro + 1.6) { const w = Math.sin((t - T.bro) * 14) * 0.35; aimBone(a.bones.RightArm, V(0, 1, 0).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.5)), 1); aimBone(a.bones.RightForeArm, V(0, 1, 0).add(fwd(yaw - Math.PI / 2).multiplyScalar(w)), 1); }
    if (k === 0 && t >= T.chill + 0.7 && t < T.chill + 1.9) { const q = smooth(T.chill + 0.7, T.chill + 1.0, t) * (1 - smooth(T.chill + 1.6, T.chill + 1.9, t)); aimBone(a.bones.RightArm, f.clone().add(V(0, -0.25, 0)), q); aimBone(a.bones.RightForeArm, f.clone().add(V(0, 0.05, 0)), q); }
    if (k === 1 && t >= T.chill && t < T.bart) { aimBone(a.bones.LeftArm, f.clone().add(V(0, -0.6, 0)), 0.8); aimBone(a.bones.LeftForeArm, f.clone().add(V(0.3, 0.6, 0)), 0.9); }
    if (t >= T.hab && t < T.cage) { for (const sd of ["Right", "Left"]) { aimBone(a.bones[sd + "Arm"], f.clone().add(V(0, 0.1, 0)), 0.9); aimBone(a.bones[sd + "ForeArm"], f.clone().add(V(0, 0.2, 0)), 0.9); } }
    if (t >= T.cage) { aimBone(a.bones.RightArm, f.clone().multiplyScalar(0.5).add(V(0, 0.9, 0)), 1); aimBone(a.bones.RightForeArm, V(0, 1, 0).add(f.clone().multiplyScalar(0.2)), 1); lookUp(a.bones.Neck, yaw, Math.sin(t * 9 + k) * 0.06); }
    a.face(clamp((mouthAt(t, k ? "F" : "M") + (k ? 0 : mouthAt(t, "F") * 0.6)) * 0.9), sm); });
  // Grill-Rauch + Käfig
  GRILL.visible = t >= T.vers - 0.2; SMOKE.forEach((p, k) => { const u = (t * 0.45 + k / 7) % 1; p.position.set(Math.sin(k * 2.1 + t) * 0.15 * u, 1.25 + u * 1.6, Math.cos(k * 1.7) * 0.1); p.scale.setScalar(0.6 + u * 1.6); p.material.opacity = 0.32 * (1 - u); });
  CAGE.visible = t >= T.cage - 0.05; const cu = clamp((t - T.cage + 0.05) / 0.32); CAGE.position.set(30.18, 7 * (1 - cu * cu), 44.15); }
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
  else if (t < T.tuff) { p.set(46, 0, -1.2); yaw = Math.PI / 2 + 0.3; A = "idle"; ph = t > Math.min(T.face + 1.6, T.handy - 0.25); smile = t > T.handy ? 0.9 : 0.3;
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
  else { // Tag 3: Vorstadt-Seitenstraße, Grill, Käfig
    const hz = t < T.zwei ? 37 + 1.3 * (t - T.vers) : t < T.bro ? 37 + 1.3 * (T.zwei - T.vers) : Math.min(44.1, 37 + 1.3 * (T.zwei - T.vers) + 1.9 * (t - T.bro));
    p.set(30, 0, hz); yaw = 0; A = t < T.zwei ? "walk" : t > T.bro && hz < 44.09 ? "walk" : "idle"; ta = t * (t > T.bro ? 1.4 : 1); smile = t < T.zwei ? -0.4 : t < T.bart ? 0.9 : 0;
    const f0 = FAKE[0].g.position; const toF = f0.clone().sub(p).setY(0).normalize();
    if (t < T.zwei) post.push(() => lookUp(H_.bones.Neck, yaw, -0.25));
    if (t >= T.chill && t < T.bart) { const u = t - T.chill; if (u > 0.7 && u < 1.9) post.push(() => { const k = smooth(0.7, 1.0, u) * (1 - smooth(1.6, 1.9, u)); aimBone(H_.bones.RightArm, toF.clone().add(V(0, -0.25, 0)), k); aimBone(H_.bones.RightForeArm, toF.clone().add(V(0, 0.05, 0)), k); }); }
    if (t >= T.bart && t < T.cage) { yaw = Math.atan2(toF.x, toF.z) * 0.6; post.push(() => turnHead(H_.bones.Head, Math.atan2(toF.x, toF.z) * 0.35)); }
    if (t >= T.cage) { p.set(30, 0, 44.15); yaw = Math.PI; smile = t > T.frage ? 0.3 : -0.6; const L = TALK[TALK.length - 1].e;
      post.push(() => { for (const sd of ["Right", "Left"]) { const ox = sd === "Right" ? -0.35 : 0.35; aimBone(H_.bones[sd + "Arm"], V(ox, -0.05, -1), 1); aimBone(H_.bones[sd + "ForeArm"], V(ox * 0.3, 0.55, -1), 1); }
        if (t > L + 0.3) turnHead(H_.bones.Head, 0.55 * smooth(L + 0.3, L + 0.8, t)); }); }
  }
  HERO.x.wide = t >= T.zwei && t < T.bro ? 0.6 : t >= T.reveal + 0.2 && t < T.cage ? 1 : 0; HERO.x.brow = t >= T.bart && t < T.reveal ? -0.6 : 0;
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
  if (t >= T.hab) { const N = 12; WOMEN.slice(0, N).forEach((w, i) => { const a = -2.35 + (i / (N - 1)) * 4.7 + (hash(i, 5) - 0.5) * 0.2, r = 3.1 + hash(i, 6) * 0.9;
      const tgt = V(30 + Math.sin(a) * r, 0, 44.15 + Math.cos(a) * r); const st = tgt.clone().add(V(0, 0, Math.cos(a) >= 0 ? 16 : -14)); const u = smooth(T.hab + i * 0.06, T.cage + 0.4 + i * 0.05, t);
      const p = st.lerp(tgt, u); const yaw = u < 0.98 ? (Math.cos(a) >= 0 ? Math.PI : 0) : Math.atan2(30 - p.x, 44.15 - p.z);
      w.g.visible = true; w.g.position.copy(p); w.g.rotation.set(0, yaw, 0); w.pose(u < 0.98 ? "run" : "idle", t + i * 0.7);
      if (u >= 0.98 && i % 3 === 0) { aimBone(w.bones.RightArm, fwd(yaw).multiplyScalar(0.6).add(V(0, 0.7, 0)).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.3)), 1); aimBone(w.bones.RightForeArm, fwd(yaw).multiplyScalar(-0.3).add(V(0, 1, 0)), 1); } }); }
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
const F2 = Math.min(T.face + 1.6, T.handy - 0.25);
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
// Tag 3: Vorstadt – zwei „Männer“ am Grill
const SB = [30, 44, 30], FH = (k) => headPos(FAKE[k]);
shot(T.vers, T.zwei, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(14, 26, 22), V(22, 13, 30), V(25.5, 6, 34)], [V(30, 0, 40), h.clone().add(V(0, -0.3, 0))], ease.io, 54, 50); }, SB);
shot(T.zwei, T.bro, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.85, 0.3, -1.7)), h.clone().add(V(0.7, 0.25, -1.3))], [V(30, 1.5, 46.6), V(30, 1.6, 46.2)], ease.sine, 44, 38); }, SB);
shot(T.bro, T.chill, (lt, t, d) => camSpline(lt, d, [V(33.2, 1.45, 43.6), V(32.7, 1.5, 44.0)], [V(29.9, 1.75, 45.4), V(29.8, 1.75, 45.3)], ease.sine, 48, 44), SB);
shot(T.chill, T.bart, (lt, t, d) => { const c = V(30, 1.35, 45.3); const at = (a) => c.clone().add(V(Math.sin(a) * 3.5, 0.75, -Math.cos(a) * 3.5)); camSpline(lt, d, [at(-0.95), at(-0.45), at(0.05)], [c], ease.lin, 50, 50); }, SB);
shot(T.bart, T.locker + 0.5, (lt, t, d) => { const h = HP(), f = FH(0); const dir = f.clone().sub(h).setY(0).normalize(), sd = V(dir.z, 0, -dir.x); camSpline(lt, d, [h.clone().addScaledVector(dir, 0.95).addScaledVector(sd, 0.75).add(V(0, 0.05, 0)), h.clone().addScaledVector(dir, 0.8).addScaledVector(sd, 0.6).add(V(0, 0.04, 0))], [h.clone()], ease.sine, 40, 36); }, SB);
shot(T.locker + 0.5, T.reveal, (lt, t, d) => { const h = HP(), f = FH(0); const dir = h.clone().sub(f).setY(0).normalize(), sd = V(dir.z, 0, -dir.x); camSpline(lt, d, [f.clone().addScaledVector(dir, 1.75).addScaledVector(sd, -0.45).add(V(0, -0.05, 0)), f.clone().addScaledVector(dir, 1.5).addScaledVector(sd, -0.4).add(V(0, -0.06, 0))], [f.clone().add(V(0, -0.1, 0))], ease.sine, 38, 34); }, SB);
shot(T.reveal, T.hab, (lt, t, d) => { camSpline(lt, d, [V(33.5, 3.6, 40.3), V(33.3, 3.5, 40.7)], [V(29.7, 1.6, 46.0), V(29.7, 1.7, 46.0)], ease.out, 46, 44); if (lt > 0.1 && lt < 0.4) shakeCam(t, 0.02); }, SB);
shot(T.hab, T.cage, (lt, t, d) => camSpline(lt, d, [V(37.5, 6.5, 36.5), V(36, 5.2, 38)], [V(30, 1, 45), V(30, 1.2, 44.6)], ease.out, 52, 50), SB);
shot(T.cage, T.frage, (lt, t, d) => { camSpline(lt, d, [V(30.5, 0.75, 40.6), V(30.35, 0.85, 41.3)], [V(30, 1.9, 44.1), V(30, 1.7, 44.1)], ease.out, 50, 46); const u = t - T.cage - 0.3; if (u > 0 && u < 0.35) shakeCam(t, 0.05 * (1 - u / 0.35)); }, SB);
const QW = T.frage + 4.6;
shot(T.frage, QW, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.0, -0.02, -2.3)), h.clone().add(V(0.0, -0.02, -2.0))], [h.clone().add(V(0, -0.04, 0))], ease.sine, 30, 28); hand(t, 0.004); }, SB);
shot(QW, DURATION + 1, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.0, 0.1, -2.6)), h.clone().add(V(0.05, 0.2, -3.0))], [h.clone().add(V(0, -0.2, 0))], ease.sine, 34, 40); hand(t, 0.004); }, SB);
// ---------- Rendern ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.06; g.warm.value = 0.06; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.35; g.grain.value = 0.01;
  const inHide = false; const inRoom = t >= T.bed && t < T.leer;
  // Welt-Zustand
  updateFun(t); const morning = t >= T.bed && t < T.news; updateLights(t, t >= T.bed && t < T.da); updatePapers(t, t >= T.leer && t < T.news);
  screensOn(t, t < T.bed ? -10 : T.news + 0.15); POSTERS.forEach((p) => (p.visible = t < T.bed || t >= T.face)); BUSAD.visible = t < T.bed || t >= T.face;
  drawClock(Math.sin(t * 9) > -0.2);
  const heliOn = t < T.bed || (t >= T.chase && t < T.plan) || (t >= T.nein && t < T.vers); HELI.visible = heliOn;
  heroAt(t); womenAt(t); fakesAt(t); WOMEN[0].face(clamp(mouthAt(t, "W") * 0.9), 0.1);
  if (heliOn) { const tc = t < T.bed ? HOOKT(t) : t; const hx = t >= T.nein ? heroX : Math.min(heroRunX(Math.min(tc, T.geb)), 100); heliAt(t, V(hx - 7 + Math.sin(t * 0.4) * 2, 21, 5), Math.PI / 2 - 0.2); }
  // Tür + Schloss
  const dc = t >= T.tuer && t < T.vers ? smooth(T.tuer, T.tuer + 0.35, t) : t >= T.geb && t < T.tuer ? 0 : 1; const open = (t >= T.geb - 0.4 && t < T.tuer) ? 1 : 1 - dc;
  DOORL.position.x = 99.2 - open * 1.5; DOORR.position.x = 100.8 + open * 1.5; LOCK.position.set(100.0, 1.35 + (t > T.ab ? 0 : 0.35), -10.55); LOCK.rotation.z = t > T.ab ? 0 : Math.PI / 2;
  // Versteck: Glühbirne pendelt, am Ende rüttelt die Tür
  BULB.rotation.z = Math.sin(t * 1.6) * 0.12; BULB.rotation.x = Math.cos(t * 1.3) * 0.06; const L = TALK[TALK.length - 1].e;
  HIDE.visible = false;
  ROOM.visible = inRoom || t < T.bed; // Zimmer nur im Hausinneren nötig
  if (s.sunP) sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); else { const h = HP(); sunAt(h.x, h.z, 18); }
  CITY.updateMatrixWorld(true);
  s.f(lt, t, d);
  // Licht/Farbe je Szene
  if (inRoom) { g.warm.value = 0.1; } if (inHide) { g.sat.value = 0.92; g.warm.value = 0.18; g.vig.value = 0.6; }
  if (t > T.news && t < T.news + 0.4) { g.flash.value = 0.35 * (1 - (t - T.news) / 0.4); g.flashCol.value.set("#bfe0ff"); g.rgb.value = 0.5 * (1 - (t - T.news) / 0.4); }
  if (t > T.da && t < T.da + 0.25) { g.rgb.value = 0.6; }
  if (t > T.nein && t < T.nein + 0.3) { g.rgb.value = 0.7 * (1 - (t - T.nein) / 0.3); g.tear.value = 0.4 * (1 - (t - T.nein) / 0.3); }
  if (t > T.reveal + 0.1 && t < T.reveal + 0.4) { g.rgb.value = 0.6 * (1 - (t - T.reveal - 0.1) / 0.3); }
  if (t > T.cage + 0.25 && t < T.cage + 0.5) { g.flash.value = 0.3 * (1 - (t - T.cage - 0.25) / 0.25); g.flashCol.value.set("#ffd0e8"); }
  if (t > T.bed - 0.05 && t < T.bed + 0.25) { g.flash.value = 0.6 * (1 - (t - T.bed + 0.05) / 0.3); g.flashCol.value.set("#ffffff"); }
  CITY.fog.near = inHide || inRoom ? 400 : 70; CITY.fog.far = inHide || inRoom ? 900 : 420;
  camera.near = 0.03; camera.far = 1500; camera.updateProjectionMatrix();
  rpass.scene = CITY; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(CITY, camera); ready = true; renderAt(pending); })();
