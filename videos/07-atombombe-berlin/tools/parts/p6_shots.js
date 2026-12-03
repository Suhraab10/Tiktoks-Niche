
// =====================================================================
// Menschen am Alexanderplatz: individuelle Wege (kollisionsgeprüft) + eigene Gesten
// =====================================================================
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const AREA = { x0: 46, x1: 146, z0: 8, z1: 128 };
const SAMPLE = []; for (let t = 3.3; t <= 7.7; t += 0.1) SAMPLE.push(t); for (let k = 0; k <= 50; k++) SAMPLE.push(3.4 + k * 0.08);
const people = [];
function entPos(e, t) { if (e.kind === "static") return [e.x + Math.sin(t * 0.7 + e.seed) * 0.15, e.z + Math.cos(t * 0.5 + e.seed) * 0.15, e.ry];
  const L = e.len, s = ((t * e.v / L + e.ph) % 2 + 2) % 2, u = s < 1 ? s : 2 - s; const dir = s < 1 ? 1 : -1;
  const x = lerp(e.ax, e.bx, u), z = lerp(e.az, e.bz, u); return [x, z, Math.atan2((e.bx - e.ax) * dir, (e.bz - e.az) * dir)]; }
function fits(e) { for (const t of SAMPLE) { const [x, z] = entPos(e, t); if (x < AREA.x0 || x > AREA.x1 || z < AREA.z0 || z > AREA.z1) return false;
    for (const [ox, oz, r] of OBST) if (Math.hypot(x - ox, z - oz) < r + e.r + 0.25) return false;
    for (const q of people) { const [qx, qz] = entPos(q, t); if (Math.hypot(x - qx, z - qz) < e.r + q.r + 0.35) return false; } }
  return true; }
const ACTS = ["walk", "walk", "phone", "phoneEar", "coffee", "pockets", "jog", "dog", "bike", "walk", "phone", "talkpair"];
const STATICS = ["selfie", "guitar", "talk", "laugh", "wave", "phoneEar", "dance"];
{ const r = mulberry32(2026); let tries = 0, seed = 10;
  // Kind mit Luftballon (Held der Szene „Dann:“)
  const kid = { kind: "static", act: "kid", x: 112, z: 78, ry: -Math.PI / 2, r: 0.5, seed: 9 }; people.push(kid);
  while (people.length < 46 && tries < 4000) { tries++;
    if (r() < 0.25) { const e = { kind: "static", act: STATICS[Math.floor(r() * STATICS.length)], x: lerp(AREA.x0 + 2, AREA.x1 - 2, r()), z: lerp(AREA.z0 + 2, AREA.z1 - 2, r()), ry: r() * 6.283, r: 0.6, seed: seed }; if (fits(e)) { people.push(e); seed++; } continue; }
    const act = ACTS[Math.floor(r() * ACTS.length)]; const a = r() * 6.283; const len = 10 + r() * 30; const ax = lerp(AREA.x0, AREA.x1, r()), az = lerp(AREA.z0, AREA.z1, r());
    const v = act === "jog" ? 2.6 + r() * 0.6 : act === "bike" ? 4.2 + r() : 0.9 + r() * 0.55;
    const e = { kind: "walk", act, ax, az, bx: ax + Math.cos(a) * len, bz: az + Math.sin(a) * len, len, v, ph: r() * 2, r: act === "bike" ? 1.1 : act === "dog" ? 1.4 : act === "talkpair" ? 1.5 : 0.5, seed };
    if (fits(e)) { people.push(e); seed++; } }
  for (const e of people) {
    const look = randomLook(e.seed, e.act === "kid" ? { scale: 0.4, hairStyle: "pigtails", top: "#ffe14a", print: "star", printCol: "#ff2bd6", cheeks: true, backpack: "#ff6fa8", sole: "#00e5ff", soleGlow: true } : {});
    e.c = makeBlock(look, CITY);
    if (e.act === "talkpair") { e.c2 = makeBlock(randomLook(e.seed + 500), CITY); }
    if (e.act === "dog") e.dog = makeDog(CITY, ["#c8873e", "#2a2a2a", "#f4f2ee", "#8a5a30"][e.seed % 4]);
    if (e.act === "bike") e.bike = makeBike(CITY, NEONC[e.seed % NEONC.length]);
    if (e.act === "kid") { const b = sph(0.42, NEON("#ff2bd6", 1.3), 16); b.position.set(0.85, 5.2, 0.2); e.c.root.add(b); const st = cyl(0.01, 0.01, 3.4, M("#ffffff"), 4); st.position.set(0.85, 3.4, 0.2); e.c.root.add(st); e.balloon = b; }
    if (e.act === "guitar") { const g = new THREE.Group(); const bd = box(0.7, 0.9, 0.22, M("#a0522d"), 0.1); g.add(bd); const nk = box(0.12, 1.1, 0.08, M("#3a2a1a")); nk.position.set(0, 0.9, 0); g.add(nk); g.position.set(0.1, 1.5, 0.45); g.rotation.z = -1.0; e.c.root.add(g); } }
}
let peopleVisible = true;
function updatePeople(t, o = {}) {
  const fire = o.fire ?? true; const tf = fire && t > T.blitz ? T.blitz + (t - T.blitz) * 0.12 : t; const shieldU = fire ? smooth(T.blitz + 0.05, T.blitz + 0.6, t) : 0;
  for (const e of people) { const c = e.c; c.root.visible = peopleVisible; if (e.c2) e.c2.root.visible = peopleVisible; if (e.dog) e.dog.g.visible = peopleVisible; if (e.bike) e.bike.g.visible = peopleVisible; if (!peopleVisible) continue;
    resetPose(c); const [x, z, ry] = entPos(e, tf); c.root.position.set(x, 0, z); c.root.rotation.y = ry; const s = e.seed;
    if (e.kind === "walk") {
      const ph = tf * e.v * (e.act === "jog" ? 3.4 : 4.8) + s;
      if (e.act === "bike") { c.root.position.y = 0.55; c.legs[0].rotation.x = -1.1 + Math.sin(ph) * 0.5; c.legs[1].rotation.x = -1.1 - Math.sin(ph) * 0.5; c.arms.forEach((a) => a.rotation.set(-1.25, 0, 0)); c.root.rotation.x = 0; e.bike.g.position.set(x, 0, z); e.bike.g.rotation.y = ry; e.bike.wheels.forEach((w) => (w.rotation.x = tf * e.v * 3)); }
      else { walkPose(c, ph, e.act === "jog" ? 1.3 : 1, e.act === "jog" ? 1.6 : 1);
        if (e.act === "jog") { c.arms.forEach((a) => (a.rotation.z += 0)); c.arms[0].rotation.x -= 0.4; c.arms[1].rotation.x -= 0.4; c.root.rotation.x = 0.12; }
        if (e.act === "phone") POSE.phoneLook(c, tf); if (e.act === "phoneEar") POSE.phoneEar(c, tf); if (e.act === "coffee") POSE.coffee(c, tf); if (e.act === "pockets") POSE.pockets(c);
        if (e.act === "dog") { c.arms[1].rotation.set(-0.5, 0, -0.35); const dx = Math.cos(ry) * 0.9, dz = -Math.sin(ry) * 0.9; e.dog.g.position.set(x + dx + Math.sin(tf * 1.3) * 0.15, 0, z + dz + Math.sin(ry) * 0.3); e.dog.g.rotation.y = ry; e.dog.legs.forEach((l, i) => (l.rotation.x = Math.sin(tf * 9 + i * 1.6) * 0.6)); e.dog.tail.rotation.y = Math.sin(tf * 12) * 0.6; }
        if (e.act === "talkpair") { POSE.talk(c, tf); const c2 = e.c2; resetPose(c2); const dx = Math.cos(ry) * 1.0, dz = -Math.sin(ry) * 1.0; c2.root.position.set(x + dx, 0, z + dz); c2.root.rotation.y = ry; walkPose(c2, ph + 0.4, 1); c2.neck.rotation.y = -0.5; c2.expr = Math.sin(tf * 0.8 + s) > 0.3 ? "laugh" : "smile"; c.neck.rotation.y = 0.45; } } }
    else { const a = e.act;
      if (a === "kid") { c.root.position.y = Math.max(0, Math.sin(tf * 7)) * 0.12 * (tf < T.dann ? 1 : 0); c.expr = "smile"; c.arms[1].rotation.set(-2.4, 0, -0.2);
        if (e.balloon) e.balloon.position.x = 0.85 + Math.sin(t * 1.3) * 0.12; if (tf >= T.dann - 0.05 && !(fire && t > T.blitz + 0.05)) { POSE.point(c, tf); c.arms[0].rotation.set(-0.4, 0, 0.5); } }
      else if (a === "dance") { c.root.position.y = Math.abs(Math.sin(tf * 6 + s)) * 0.05; c.arms[0].rotation.set(-1.6 + Math.sin(tf * 6) * 0.8, 0, 0.6); c.arms[1].rotation.set(-1.6 - Math.sin(tf * 6) * 0.8, 0, -0.6); c.legs[0].rotation.x = Math.sin(tf * 6) * 0.35; c.legs[1].rotation.x = -Math.sin(tf * 6) * 0.35; c.root.rotation.y = ry + Math.sin(tf * 3) * 0.5; c.expr = "smile"; }
      else POSE[a]?.(c, tf);
      if (a !== "dance") c.root.rotation.y = ry + Math.sin(tf * 0.6 + s) * 0.2; }
    if (shieldU > 0) { POSE.shield(c, t, shieldU); const away = Math.atan2(x, z); if (e.act !== "kid") c.root.rotation.y = lerp(c.root.rotation.y, away + (e.seed % 3 - 1) * 0.4, shieldU * 0.85); if (e.c2) POSE.shield(e.c2, t, shieldU); if (e.act === "kid") { c.expr = "shock"; } }
    if (e.c2) faceUpdate(e.c2, t); faceUpdate(c, t); }
}
// Kiez-Bewohner (9 km)
const KPEOPLE = [
  { x: 13.4, z: KZ + 6, ry: Math.PI, look: { hairStyle: "bun", hair: "#d8d8dc", top: "#7a4a8a", print: "floral", printCol: "#f6a6c8", coatLen: 0.6, glasses: true, pearls: true } },
  { x: 14.4, z: KZ + 1.5, ry: Math.PI, look: { hairStyle: "mohawk", hair: "#39ff88", top: "#111114", print: "txt:KIEZ", printCol: "#39ff88", chain: "#d0d4da", rips: true } },
  { x: 13.0, z: KZ - 3, ry: Math.PI * 0.9, look: { hairStyle: "afro", hair: "#1a1410", skin: "#6e4430", top: "#e67e22", print: "bolt", printCol: "#111111", headphones: "#ff2bd6" } },
  { x: 14.2, z: KZ + 11, ry: -Math.PI * 0.95, look: { hairStyle: "long", hair: "#d8b060", top: "#2e86c1", print: "heart", printCol: "#ffffff", backpack: "#f1c40f" } },
  { x: 12.8, z: KZ + 15, ry: Math.PI, look: { hairStyle: "beanie", hatCol: "#c0392b", top: "#27ae60", print: "txt:SPREE", printCol: "#ffe14a", beard: true, hair: "#6a3e1e" } },
  { x: 14.0, z: KZ - 8, ry: Math.PI * 1.05, look: { hairStyle: "short", hair: "#9a9a9a", top: "#30336b", print: "check", printCol: "#4b6bd6", mustache: true, scale: 0.6 } },
  { x: -13.5, z: KZ + 4, ry: Math.PI * 0.95, look: { hairStyle: "pigtails", hair: "#a8642e", top: "#ff6b81", print: "ghost", printCol: "#ffffff", scale: 0.44, cheeks: true } },
  { x: -14.2, z: KZ + 8, ry: Math.PI, look: { hairStyle: "curls", hair: "#3a2214", skin: "#8d5a3c", top: "#f4f2ee", print: "txt:B", printCol: "#ff3355", bag: "#111" } },
].map((k, i) => { k.c = makeBlock(randomLook(300 + i, { ...k.look, soleGlow: true, sole: NEONC[i % NEONC.length], neon: NEONC[(i + 3) % NEONC.length] }), CITY); k.c.root.visible = false; return k; });
function updateKiez(t, mode) { KPEOPLE.forEach((k, i) => { const c = k.c; c.root.visible = true; resetPose(c); const s = i * 1.7;
  if (mode === "heat") { const u = smooth(T.haut - 0.1, T.haut + 0.5 + i * 0.05, t); c.root.position.set(k.x + Math.sin(t * 0.8 + s) * 0.05, 0, k.z); c.root.rotation.y = lerp(k.ry, k.ry + (i % 2 ? 2.4 : -2.4), u * 0.6); walkPose(c, t * 5 + s, 1 - u); POSE.shield(c, t, u); }
  else { const u = smooth(T.knall, T.knall + 0.6, t), run = Math.max(0, t - T.knall - 0.2 - i * 0.05); c.root.position.set(k.x, 0, k.z + run * (3.6 + (i % 3) * 0.5)); c.root.rotation.y = 0; walkPose(c, t * 12 + s, 1.4 * u, 1.6); c.arms.forEach((a) => (a.rotation.x -= 0.5 * u)); c.root.rotation.x = 0.18 * u; c.expr = "fear"; if (u < 1) POSE.shield(c, t, 1 - u); }
  faceUpdate(c, t); }); }
// Luftballon-Kind etc. bekommen Licht von der Kamera
// =====================================================================
// Kamera-Helfer
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
// Maßstab (20 km) neben dem Pilz
const RULER = new THREE.Group(); CITY.add(RULER); RULER.position.set(11500, 0, 0); RULER.visible = false;
{ const bar = box(120, 20000, 120, NEON("#00e5ff", 1.6)); bar.position.y = 10000; RULER.add(bar); for (let k = 5; k <= 20; k += 5) { const tk = box(1400, 140, 140, NEON("#00e5ff", 1.6)); tk.position.set(-700, k * 1000, 0); RULER.add(tk);
    const lt = canvasTex(320, 110, (c) => { c.font = "700 84px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 12; c.strokeStyle = "#000"; c.strokeText(k + " KM", 160, 58); c.fillStyle = k === 20 ? "#ffe14a" : "#bff6ff"; c.fillText(k + " KM", 160, 58); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, toneMapped: false, depthTest: false, fog: false })); sp.scale.set(5200, 1800, 1); sp.position.set(2900, k * 1000, 0); RULER.add(sp); }
  const plane = new THREE.Group(); const pb = box(1200, 160, 160, NEON("#ffffff", 1.2)); plane.add(pb); const pw = box(240, 60, 1100, NEON("#ffffff", 1.2)); plane.add(pw); plane.position.set(-2600, 10000, 0); RULER.add(plane);
  const pt = canvasTex(420, 110, (c) => { c.font = "700 60px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeText("✈ Flugzeug", 210, 58); c.fillStyle = "#fff"; c.fillText("✈ Flugzeug", 210, 58); });
  const ps = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, toneMapped: false, depthTest: false, fog: false })); ps.scale.set(5600, 1500, 1); ps.position.set(-2600, 11300, 0); RULER.add(ps); }
RULER.traverse((o) => { if (o.material) o.material.fog = false; });

// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, sc, f) => S.push({ s, e, sc, f });
const st = { towerHeat: 0, towerGone: false, fireOverride: null, people: true, peopleOpts: {}, wall: null, fog: 0.00011, ring: null, mush: null, kiez: null, flatFlash: 0, flatFire: 0, shatter: null, fp: null, tor: null, smoke: null, debris: null, flash: 0 };
// 1) Hook: Drohnenflug über das nächtliche Berlin auf den Fernsehturm zu
shot(0, T.alex, "city", (lt, t, d) => { camSpline(lt, d, [V(-1500, 950, 2300), V(-650, 430, 1150), V(-120, 150, 430)], [V(0, 230, 0), V(0, 200, 0), V(40, 70, 70)], ease.sine, 56, 50); });
// 2) Kran runter auf den Alexanderplatz
shot(T.alex, T.alex2, "city", (lt, t, d) => { camSpline(lt, d, [V(175, 55, 170), V(150, 20, 150)], [V(80, 4, 60), V(78, 6, 62)], ease.out, 50, 50); });
// 3) Tracking auf Hüfthöhe durch die Menschen
shot(T.alex2, T.uhr, "city", (lt, t, d) => { camSpline(lt, d, [V(58, 1.5, 124), V(96, 1.6, 121)], [V(30, 14, 40), V(62, 12, 30)], ease.lin, 52, 52); hand(t, 0.05); });
// 4) Weltzeituhr: 18:42, Kamera zieht auf
shot(T.uhr, T.dann, "city", (lt, t, d) => { camSpline(lt, d, [V(95.5, 4.8, 66.5), V(103, 3, 78)], [V(95, 4.7, 61), V(93, 8, 58)], ease.io, 46, 54); });
// 5) „Dann:“ Kind zeigt nach oben → Blitz
shot(T.dann, T.heller, "city", (lt, t, d) => { const k = people[0].c; const h = V(112, 0, 78); camSpline(lt, d, [V(109.6, 0.75, 78.6), V(109.9, 0.7, 78.5)], [V(112, 1.1, 78)], ease.lin, 50, 54); if (t > T.blitz) shakeCam(t, 0.02); });
// 6) „Heller als tausend Sonnen“: Gegenlicht, alle schützen ihre Augen
shot(T.heller, T.kt, "city", (lt, t, d) => { camSpline(lt, d, [V(146, 0.7, 92), V(138, 1.0, 86)], [V(40, 55, 20), V(40, 62, 20)], ease.sine, 58, 52); });
// 7) Feuerball über dem Turm (aus 4 km Westen)
shot(T.kt, T.hiro, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(-4200, 80, 900), V(-4000, 95, 820)], [V(0, 420, 0)], ease.sine, 40, 38); });
// 8) Hoch aus Süden: Stadt + Feuerball
shot(T.hiro, T.feuer, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(1800, 2400, 7600), V(1500, 2100, 6900)], [V(0, 300, 0)], ease.sine, 42, 40); });
// 9) Karl-Marx-Allee: Feuerball wächst am Ende der Straße
shot(T.feuer, T.breit, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(3300, 5, -18), V(3050, 7, -20)], [V(0, 420, -20)], ease.sine, 46, 44); hand(t, 0.3); });
// 10) Teleobjektiv: Größe des Feuerballs
shot(T.breit, T.sonne, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(-900, 250, 9000), V(-700, 260, 9000)], [V(0, 560, 0)], ease.sine, 22, 21); });
// 11) Nah an der Oberfläche
shot(T.sonne, T.weg, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(-900, 420, 2900), V(-700, 400, 2650)], [V(0, 620, 0), V(-60, 640, 0)], ease.sine, 46, 42); });
// 12) „Alles darin ist sofort weg“: Glut verschluckt die Häuser → Weiß
shot(T.weg, T.turm, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(1500, 26, 1000), V(1420, 30, 940)], [V(100, 250, 40)], ease.sine, 50, 48); st.flash = smooth(d - 0.5, d, lt) * 0.9; shakeCam(t, 0.3); });
// 13) Der Fernsehturm im Inneren des Feuerballs – glüht und verschwindet
shot(T.turm, T.druck, "city", (lt, t, d) => { st.people = false; st.fireOverride = { r: 960, heat: 0.5 }; st.towerHeat = smooth(0, 0.6, lt); st.towerGone = lt > 0.85; st.debris = { o: V(0, 213, 0), dir: V(0.7, 0, 0.7), dt: Math.max(0, lt - 0.85), spread: 60, speed: 140 };
  camSpline(lt, d, [V(170, 40, 190), V(150, 45, 170)], [V(0, 210, 0)], ease.sine, 54, 52); shakeCam(t, 0.4); });
// 14) Karte: 5 km
shot(T.druck, T.strassen, "map", (lt, t, d) => { st.ring = { fb: 1, d5: lt / d }; camSpline(lt, d, [V(0, 38, 14), V(0, 33, 12)], [V(0, 0, 0)], ease.sine, 50, 50); });
// 15) Unter den Linden: Staubwand rast durch die Straße
shot(T.strassen, T.tor, "city", (lt, t, d) => { st.people = false; const xw = -260 - lt * 400; st.wall = { x: xw, z: 150, w: 70, h: 26 }; st.debris = { o: V(xw - 10, 2, 150), dir: V(-1, 0, 0), dt: lt + 0.6, spread: 10, speed: 420 };
  camSpline(lt, d, [V(xw - 95, 4, 146), V(xw - 85, 5, 147)], [V(xw, 14, 150)], ease.lin, 54, 54); shakeCam(t, 0.35); });
// 16) Brandenburger Tor: Druckwelle trifft
shot(T.tor, T.hitze, "city", (lt, t, d) => { st.people = false; const xw = -1980 - lt * 230; const hit = Math.max(0, lt - (2300 - 1980) / 230); st.wall = { x: xw, z: 150, w: 120, h: 30 }; st.tor = hit;
  camSpline(lt, d, [V(-2420, 7, 156), V(-2400, 8, 154)], [V(-2300, 15, 150)], ease.sine, 48, 50); if (hit > 0) { shakeCam(t, 0.5); st.debris = { o: V(-2300, 10, 150), dir: V(-1, 0, 0), dt: hit, spread: 25, speed: 70 }; } st.flash = smooth(d - 0.45, d, lt) * 0.0; });
// 17) Karte: 11 km
shot(T.hitze, T.haut, "map", (lt, t, d) => { st.ring = { fb: 1, d5: 1, h11: lt / d * 1.2 }; camSpline(lt, d, [V(0, 46, 16), V(0, 52, 18)], [V(0, 0, 1)], ease.sine, 50, 50); });
// 18) Kiez in 9 km: Hitze – alle schützen das Gesicht
shot(T.haut, T.knall, "city", (lt, t, d) => { st.people = false; st.kiez = "heat"; st.smoke = T.haut + 0.4; camSpline(lt, d, [V(2.5, 1.7, KZ + 30), V(2.8, 1.75, KZ + 27)], [V(8, 2.6, KZ - 10)], ease.sine, 60, 58); hand(t, 0.03); });
// 19) Kiez: noch kein Knall – am Horizont rollt die Druckwelle heran, alle rennen
shot(T.knall, T.spandau, "city", (lt, t, d) => { st.people = false; st.kiez = "run"; st.smoke = T.haut + 0.4; st.ringR = { R: 5400 + lt * 800, H: 420 }; camSpline(lt, d, [V(1.5, 1.8, KZ + 30), V(1.8, 1.9, KZ + 28)], [V(4, 45, KZ - 1000)], ease.sine, 58, 58); hand(t, 0.05); });
// 20) Karte: 15 km bis Spandau
shot(T.spandau, T.fenster, "map", (lt, t, d) => { st.ring = { fb: 1, d5: 1, h11: 1, f15: lt / d * 1.25 }; camSpline(lt, d, [V(-2, 62, 20), V(-9, 50, 14)], [V(-2, 0, 2), V(-10, 0, -1)], ease.sine, 50, 50); });
// 21) Wohnung in Spandau: Fenster zerspringt
shot(T.fenster, T.splitter, "flat", (lt, t, d) => { st.flatFire = 1; st.shatter = Math.max(0, lt - 0.45); st.fp = "away"; camSpline(lt, d, [V(0.5, 1.45, 1.7), V(0.45, 1.42, 1.45)], [V(WX, 1.55, -RD)], ease.sine, 54, 54); if (lt > 0.45) shakeCam(t, 0.01); });
// 22) Zeitlupe: Splitter fliegen durchs Zimmer
shot(T.splitter, T.pilz, "flat", (lt, t, d) => { st.flatFire = 1; st.shatter = 0.04 + lt * 0.2; st.fp = "away"; camSpline(lt, d, [V(0.15, 0.5, 1.7), V(0.2, 0.55, 1.5)], [V(0.25, 1.45, -2.4)], ease.sine, 60, 58); });
// 23) Atompilz aus 40 km mit Maßstab
shot(T.pilz, T.leipzig, "city", (lt, t, d) => { st.people = false; st.mush = 0.3 + 0.7 * ease.out(clamp(lt / d)); st.fog = 0.00002; camSpline(lt, d, [V(-14000, 1400, 40000), V(-13000, 1500, 38500)], [V(3800, 8800, 0)], ease.sine, 52, 52); });
// 24) Deutschlandkarte: Blitz bis Leipzig
shot(T.leipzig, T.weiter, "de", (lt, t, d) => { camSpline(lt, d, [V(-2, 46, 14), V(-4, 62, 26)], [V(-3, 0, 2), V(-4, 0, 6)], ease.sine, 50, 50); });
// 25) Hunderte Kilometer: ganz Deutschland
shot(T.weiter, T.wind, "de", (lt, t, d) => { camSpline(lt, d, [V(-6, 70, 34), V(-12, 112, 44)], [V(-6, 0, 10), V(-12, 0, 20)], ease.io, 50, 50); });
// 26) Fallout zieht nach Polen
shot(T.wind, T.merk, "de", (lt, t, d) => { camSpline(lt, d, [V(-2, 80, 30), V(10, 70, 22)], [V(4, 0, 8), V(14, 0, 4)], ease.sine, 50, 50); });
// 27) Wohnung: Blitz am Fenster, Person steht auf
shot(T.merk, T.geh, "flat", (lt, t, d) => { st.flatFlash = Math.exp(-Math.max(0, lt - 0.25) * 2.2) * (lt > 0.25 ? 1 : 0); st.flatFire = lt > 0.25 ? 1 : 0; st.fp = { mode: "desk", lt }; camSpline(lt, d, [V(-1.95, 1.5, 2.45), V(-1.85, 1.45, 2.35)], [V(0.5, 1.1, -0.1)], ease.sine, 64, 62); });
// 28) Person geht zum Fenster → STOPP
shot(T.geh, T.leg, "flat", (lt, t, d) => { st.flatFire = 1; st.fp = { mode: "walk", lt }; camSpline(lt, d, [V(-1.3, 1.5, 1.8), V(-1.1, 1.45, 1.6)], [V(0.4, 1.2, -1.5)], ease.sine, 52, 52); });
// 29) Auf den Boden legen
shot(T.leg, T.spaeter, "flat", (lt, t, d) => { st.flatFire = 1; st.fp = { mode: "drop", lt }; camSpline(lt, d, [V(1.95, 2.45, 1.9), V(1.85, 2.4, 1.8)], [V(0.1, 0.2, 0.5)], ease.sine, 58, 56); });
// 30) Sekunden später: Fenster platzt über der liegenden Person
shot(T.spaeter, T.abo, "flat", (lt, t, d) => { st.flatFire = 1; st.fp = { mode: "lie", lt }; st.shatter = Math.max(0, lt - 0.55) * 0.45; camSpline(lt, d, [V(0.55, 0.7, 2.45), V(0.5, 0.72, 2.4)], [V(0.25, 1.0, -2.5)], ease.sine, 60, 60); if (lt > 0.55) shakeCam(t, 0.008); });
// 31) Abo: zurückgespult – Berlin ist heil, Drohne steigt am Turm vorbei
shot(T.abo, T.ende + 1, "city", (lt, t, d) => { st.peopleOpts = { fire: false, t: 3.4 + lt * 0.78 }; camSpline(lt, d, [V(128, 2.4, 112), V(110, 40, 150), V(-40, 205, 170), V(-70, 245, 90)], [V(95, 5, 60), V(40, 120, 20), V(0, 215, 0), V(0, 222, 0)], ease.io, 52, 56);
  const k = 1 - smooth(0, 0.35, lt); grade.uniforms.rgb.value = k * 1.4; grade.uniforms.tear.value = k; });

// =====================================================================
// renderAt
// =====================================================================
const towerMats = []; TOWER.traverse((o) => { if (o.isMesh) towerMats.push(o); });
const heatTowerM = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.2, 1.2), toneMapped: false });
const towerOrig = towerMats.map((o) => o.material);
function setTowerHeat(k) { towerMats.forEach((o, i) => { o.material = k > 0.05 ? heatTowerM : towerOrig[i]; }); heatTowerM.color.setRGB(0.6 + 2.2 * k, 0.15 + 0.7 * k, 0.03 + 0.15 * k); }
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  Object.assign(st, { towerHeat: 0, towerGone: false, fireOverride: null, people: true, peopleOpts: {}, wall: null, fog: 0.00011, ring: null, mush: null, kiez: null, flatFlash: 0, flatFire: 0, shatter: null, fp: null, tor: 0, smoke: null, debris: null, flash: 0, ringR: null });
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.5;
  s.f(lt, t, d);
  if (s.sc === "city") {
    rpass.scene = CITY; CITY.fog.density = st.fog; camera.near = st.mush != null ? 5 : 0.1; camera.far = 120000; camera.updateProjectionMatrix();
    const live = !(st.peopleOpts.fire === false);
    const fs = live ? fireState(t) : { on: false }; mapRings.fb.userData.lab.visible = false;
    const fr = st.fireOverride ? { on: true, r: st.fireOverride.r, heat: st.fireOverride.heat, light: 1.4 } : fs;
    fireball.visible = fr.on && st.mush == null; fireball.scale.setScalar(fr.r || 1); fbU.heat.value = fr.heat ?? 1; fbU.time.value = t; fbU.bright.value = 1;
    fireball.material.side = st.fireOverride ? THREE.DoubleSide : THREE.FrontSide;
    fbGlow.visible = fireball.visible; fbGlow.scale.setScalar((fr.r || 1) * 2.4); fbGlow.material.opacity = 0.22 * (fr.heat ?? 1);
    fireL.intensity = fr.on ? Math.min(6, (fr.light ?? 1) * 1.6) * (fr.heat ?? 1) : 0; CITY.fog.color.set("#2a1438").lerp(new THREE.Color("#6a3a2a"), fr.on ? 0.8 : 0); fireL.color.set(fr.heat > 0.9 ? "#fff0dc" : "#ffb070");
    skyU.fogC.value.copy(CITY.fog.color); skyU.fire.value = fr.on ? 0.6 * (fr.heat ?? 1) : 0; skyU.white.value = live && t > T.blitz ? Math.exp(-(t - T.blitz) * 4) * 0.9 : 0; skyU.fdir.value.copy(FB).sub(camera.position).normalize();
    hemi.intensity = 0.55; moonL.intensity = fr.on ? 0.2 : 0.5;
    // Blitz im Bild
    if (live && t > T.blitz) { const k = Math.exp(-(t - T.blitz) * 3.2); g.flash.value = Math.max(g.flash.value, (t < T.blitz + 0.12 ? 1 : k * 0.85)); g.warm.value = 0.25 * (1 - k); }
    g.flash.value = Math.max(g.flash.value, st.flash);
    if (fr.on && t > T.feuer) g.warm.value = Math.max(g.warm.value, 0.25);
    // Turm
    TOWER.visible = !(live && t > T.turm + 0.85 && t < T.abo) && !st.towerGone; setTowerHeat(st.towerHeat);
    // Pilz
    mush.visible = st.mush != null; RULER.visible = mush.visible; if (mush.visible) { updateMush(st.mush, t); dustRing.visible = true; updateRing(9000 + st.mush * 5000, 700 + st.mush * 600, t); } else dustRing.visible = false;
    if (st.ringR) { dustRing.visible = true; updateRing(st.ringR.R, st.ringR.H, t); }
    // Staubwand + Trümmer
    dustWall.visible = !!st.wall; if (st.wall) updateWall(st.wall.x, st.wall.z, st.wall.w, st.wall.h, t);
    debris.visible = !!st.debris; if (st.debris) updateDebris(st.debris.o, st.debris.dir, st.debris.dt, st.debris.spread, st.debris.speed);
    // Linden: Bäume hinter der Staubwand werden umgerissen
    { const im = CIM.lleaf, it = CIM.ltrunk; const wx = st.wall ? st.wall.x : (live && t > T.strassen ? -1e9 : 1e9); LINDEN.forEach(([x, z], i) => { const hitd = x - wx; const k = st.wall ? clamp(hitd / 25) : (wx < 0 ? 1 : 0); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), k * 1.3);
      _m.compose(V(x - k * 4, 6.5 - k * 4, z), q, V(3.4, 2.8, 3.4).multiplyScalar(1 - k * 0.6)); im.setMatrixAt(i, _m); _m.compose(V(x - k * 2, 2.5 - k * 1.5, z), q, V(1, 5, 1)); it.setMatrixAt(i, _m); }); im.instanceMatrix.needsUpdate = true; it.instanceMatrix.needsUpdate = true; }
    // Tor
    torParts.forEach(({ m, p0, r0 }, i) => { const h = st.tor; if (h > 0 && live && t >= T.tor) { const r = mulberry32(i + 3); const vx = -(25 + r() * 45), vy = 6 + r() * 14, vz = (r() - 0.5) * 30; m.position.set(p0.x + vx * h, Math.max(1, p0.y + vy * h - 9.8 * h * h), p0.z + vz * h); m.rotation.set(r0.x + h * (r() * 6), r0.y + h * r() * 4, r0.z + h * (r() - 0.5) * 8); }
      else { m.position.copy(p0); m.rotation.copy(r0); } });
    TOR.visible = !(live && t > T.hitze && t < T.abo);
    // Kiez
    const heatK = st.kiez ? 1 : 0; KTREES.forEach((tr) => tr.leaves.forEach((l) => (l.material.emissiveIntensity = heatK * smooth(T.haut + 0.2, T.haut + 1.4, t) * 1.6)));
    if (st.kiez) { updateKiez(t, st.kiez); g.warm.value = 0.55; g.heat.value = 1; fireL.intensity = 7; fireL.color.set("#ffb070"); } else KPEOPLE.forEach((k) => (k.c.root.visible = false));
    smoke.visible = st.smoke != null; if (st.smoke != null) updateSmoke(t, st.smoke);
    // Menschen am Platz
    peopleVisible = st.people && camera.position.distanceTo(V(95, 0, 60)) < 600; updatePeople(st.peopleOpts.t ?? t, { fire: live });
    // Licht an der Kamera (Gesichter)
    camFill.position.copy(camera.position).add(V(0, 1.5, 0)); camFill.intensity = camera.position.y < 80 ? 2.2 : 0;
    WZU.userData.ring.rotation.y = t * 0.3; WZU.userData.atom.rotation.y = t * 0.8; updateTrain(st.peopleOpts.t ?? t); updateTram(st.peopleOpts.t ?? t);
    bloom.strength = fr.on ? 0.55 : 0.85; bloom.threshold = fr.on ? 0.92 : 0.78;
  } else if (s.sc === "map") {
    rpass.scene = MAP; camera.near = 0.1; camera.far = 500; camera.updateProjectionMatrix();
    for (const k in mapRings) setRing(k, st.ring?.[k] ?? 0, t); alexDot.scale.setScalar(2.5 + Math.sin(t * 9) * 0.5);
    bloom.strength = 0.8; bloom.threshold = 0.8; g.vig.value = 0.6;
  } else if (s.sc === "de") {
    rpass.scene = DE; camera.near = 0.1; camera.far = 800; camera.updateProjectionMatrix(); deState(t); bloom.strength = 0.75; bloom.threshold = 0.88; g.vig.value = 0.6;
  } else if (s.sc === "flat") {
    rpass.scene = FLAT; camera.near = 0.02; camera.far = 1000; camera.updateProjectionMatrix();
    outU.white.value = st.flatFlash; outU.fire.value = st.flatFire; farFire.visible = farGlow.visible = st.flatFire > 0; farGlow.material.opacity = 0.9;
    winL.intensity = st.flatFlash * 110 + st.flatFire * 18; winL.color.set(st.flatFlash > 0.3 ? "#fff6e8" : "#ffb070");
    g.flash.value = st.flatFlash * 0.35; g.warm.value = st.flatFire * 0.15;
    shatter(st.shatter ?? 0); shards.forEach((sh) => (sh.m.visible = true)); roomDust.material.opacity = st.shatter ? clamp(st.shatter * 2) * 0.7 : 0; roomDust.rotation.y = t * 0.05;
    // Person
    chair.visible = !(st.fp && (st.fp.mode === "drop" || st.fp.mode === "lie"));
    const c = FP; resetPose(c); c.root.visible = st.fp !== "away";
    if (st.fp && st.fp !== "away") { const { mode, lt: l } = st.fp; const deskPos = V(RW - 1.25, 0, 0.45);
      if (mode === "desk") { const up = smooth(0.7, 1.5, l); c.root.position.set(deskPos.x - 0.1, 0, deskPos.z); c.root.rotation.y = lerp(Math.PI / 2, -Math.PI * 0.85, smooth(0.5, 1.6, l));
        if (up < 1) { c.legs.forEach((lg) => (lg.rotation.x = -1.5 * (1 - up))); c.root.position.y = -0.12 * (1 - up); }
        if (l < 0.35) POSE.phoneLook(c, t); else { c.expr = "shock"; c.arms[0].rotation.set(-1.2, 0, 0.6); c.arms[1].rotation.set(-1.4, 0, -0.5); } c.neck.rotation.y = lerp(0, -1.1, smooth(0.3, 0.6, l)) * (1 - smooth(0.5, 1.6, l)); }
      if (mode === "walk") { const u = smooth(0, 0.75, l); c.root.position.set(lerp(RW - 1.35, 0.45, u), 0, lerp(0.45, -1.25, u)); c.root.rotation.y = Math.atan2(0.45 - (RW - 1.35), -1.25 - 0.45); walkPose(c, l * 11, 1 - smooth(0.6, 0.85, l)); c.expr = "shock";
        if (l > 0.8) { const b = smooth(0.85, 1.4, l); c.root.position.z += b * 0.4; c.root.rotation.y += b * Math.PI; c.arms[1].rotation.set(-1.6, 0, -0.4); c.expr = "fear"; } }
      if (mode === "drop" || mode === "lie") { const u = mode === "lie" ? 1 : smooth(0.05, 0.7, l); const p = V(0.15, 0, -0.45); c.root.rotation.order = "YXZ"; c.root.position.set(p.x, lerp(0, 0.19, u), p.z); c.root.rotation.set(lerp(0, Math.PI / 2, u), 0, 0);
        c.legs.forEach((lg, i) => (lg.rotation.x = lerp(-0.8, 0.05, u))); c.arms.forEach((a, i) => { a.rotation.set(lerp(-0.5, -2.9, u), 0, (i ? -1 : 1) * lerp(0.2, 0.45, u)); }); c.neck.rotation.x = lerp(0, 0.35, u); c.expr = "fear"; }
      faceUpdate(c, t); }
    bloom.strength = 0.7; bloom.threshold = 0.8; g.vig.value = 0.55;
  }
  camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; for (const sc of [CITY, MAP, DE, FLAT]) renderer.compile(sc, camera); ready = true; renderAt(pending); })();
