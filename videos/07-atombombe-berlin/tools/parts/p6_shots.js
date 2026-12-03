
// =====================================================================
// Menschen am Alexanderplatz: individuelle Wege (kollisionsgeprüft) + eigene Gesten
// =====================================================================
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const AREA = { x0: 46, x1: 146, z0: 12, z1: 128 }, RUNB = { x0: 40, x1: 148, z0: 6, z1: 156 };
const SAMPLE = []; for (let t = 0; t <= T.kt + 2.4; t += 0.12) SAMPLE.push(t); for (let t = T.panik; t <= T.blitz + 0.2; t += 0.06) SAMPLE.push(t);
const people = [];
const walkT = (e, t) => (t < e.stop ? t : e.stop + 0.5 * (1 - Math.exp(-(t - e.stop) / 0.5)));
function basePos(e, t) {
  if (e.kind === "seat") { const u = smooth(e.standT, e.standT + 0.45, t); return [e.x + e.side * 0.6 * u, e.z, e.ry]; }
  if (e.kind === "static") return [e.x + Math.sin(t * 0.7 + e.seed) * 0.15, e.z + Math.cos(t * 0.5 + e.seed) * 0.15, e.ry];
  const tw = walkT(e, t), L = e.len, s = ((tw * e.v / L + e.ph) % 2 + 2) % 2, u = s < 1 ? s : 2 - s, dir = s < 1 ? 1 : -1;
  return [lerp(e.ax, e.bx, u), lerp(e.az, e.bz, u), Math.atan2((e.bx - e.ax) * dir, (e.bz - e.az) * dir)];
}
const runD = (e, dt) => (dt < 0.35 ? e.rv * dt * dt / 0.7 : e.rv * (dt - 0.175));
function entPos(e, t) { const t0 = T.panik + e.delay; if (t <= t0) return basePos(e, t); const [x0, z0] = basePos(e, t0); const d = runD(e, t - t0); return [x0 + e.dx * d, z0 + e.dz * d, Math.atan2(e.dx, e.dz)]; }
function fits(e) { for (const t of SAMPLE) { const [x, z] = entPos(e, t); const B = t > T.panik + e.delay ? RUNB : AREA;
    if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return false;
    for (const [ox, oz, r] of OBST) if (Math.hypot(x - ox, z - oz) < r + e.r + 0.25) return false;
    for (const q of people) { const [qx, qz] = entPos(q, t); if (Math.hypot(x - qx, z - qz) < e.r + q.r + 0.3) return false; } }
  return true; }
function setRun(e, r) { const [x0, z0] = basePos(e, T.panik + e.delay); const a = Math.atan2(z0, x0) + (r() - 0.5) * 0.7; e.dx = Math.cos(a); e.dz = Math.sin(a); e.rv = e.act === "bike" ? 7 + r() * 2 : 4.2 + r() * 1.6; }
// Jugendliche (Streetwear: schwarz, gestreifte Caps ohne Logo, Bauchtaschen, Ketten) an den Tischen vor City Chicken
const TEEN = (seed, ex = {}) => randomLook(seed, { top: "#111114", pants: "#18181c", shoe: "#f4f2ee", print: null, stripeCap: ["#1a1a1c", "#cdbb94", "#1a1a1c"][seed % 3], hairStyle: "short", hair: "#1a1410", hat: undefined, headphones: undefined, glasses: undefined, backpack: undefined, scarf: undefined, coatLen: undefined,
  bag: "#111", chain: ["#d0d4da", "#d8c070"][seed % 2], stripes: seed % 3 === 0 ? "#f4f2ee" : undefined, beard: seed % 4 === 0, mustache: false, rips: false, skin: ["#c99772", "#b07a55", "#8d5a3c", "#d9a07a", "#e8b896", "#6e4430"][seed % 6], scale: 0.6 + (seed % 3) * 0.015, ...ex });
const SEATS = [
  { id: "P", tx: 120, side: 1, dz: 0.65, look: TEEN(401, { stripeCap: "#cdbb94", chain: "#d8c070", skin: "#c99772", beard: false, neon: "#00e5ff", scale: 0.62 }) },
  { id: "F", tx: 120, side: -1, dz: 0.65, look: TEEN(402, { stripeCap: "#1a1a1c", skin: "#b07a55", beard: false, neon: "#39ff88", scale: 0.62 }) },
  { tx: 120, side: -1, dz: -0.65, look: TEEN(403) }, { tx: 108, side: -1, dz: 0.65, look: TEEN(404) }, { tx: 108, side: 1, dz: 0.65, look: TEEN(405) }, { tx: 108, side: 1, dz: -0.65, look: TEEN(406) },
  { tx: 132, side: 1, dz: 0.65, look: TEEN(407) }, { tx: 132, side: 1, dz: -0.65, look: TEEN(408) },
  { tx: 132, side: -1, dz: 0, look: randomLook(409, { hairStyle: "long", hair: "#d8b060", top: "#2e86c1", print: "heart", printCol: "#ffffff", cup: true }) },
];
const SEAT = {};
SEATS.forEach((q, i) => { const e = { kind: "seat", x: q.tx + q.side * 0.8, z: CCZ + q.dz, ry: -q.side * Math.PI / 2, side: q.side, r: 0.5, seed: 400 + i, standT: T.hiro + 0.15 + (i % 4) * 0.09, delay: q.dz > 0 ? 0.05 * (i % 3) : 0.32, id: q.id };
  e.dx = q.side * 0.3 / 1.044; e.dz = 1 / 1.044; e.rv = 4.8; e.c = makeBlock(q.look, CITY); people.push(e); if (q.id) SEAT[q.id] = e; });
// Zuschauer nahe der Froschperspektive (schauen hoch)
for (const [x, z, sd] of [[112.0, 99.5, 31], [114.8, 100.8, 32], [110.6, 102.6, 33]]) { const e = { kind: "static", act: "lookup", x, z, ry: Math.atan2(-x, -z), r: 0.6, seed: sd, delay: 0.1 }; const r = mulberry32(sd); setRun(e, r); people.push(e); }
const ACTS = ["walk", "walk", "phone", "phoneEar", "coffee", "pockets", "jog", "dog", "bike", "walk", "phone", "talkpair"];
const STATICS = ["selfie", "guitar", "talk", "laugh", "wave", "phoneEar", "dance"];
{ const r = mulberry32(2026); let tries = 0, seed = 10;
  while (people.length < 58 && tries < 5000) { tries++;
    if (r() < 0.25) { const e = { kind: "static", act: STATICS[Math.floor(r() * STATICS.length)], x: lerp(AREA.x0 + 2, AREA.x1 - 2, r()), z: lerp(AREA.z0 + 2, AREA.z1 - 2, r()), ry: r() * 6.283, r: 0.6, seed, delay: r() * 0.45 }; setRun(e, r); if (fits(e)) { people.push(e); seed++; } continue; }
    const act = ACTS[Math.floor(r() * ACTS.length)]; const a = r() * 6.283; const len = 10 + r() * 30; const ax = lerp(AREA.x0, AREA.x1, r()), az = lerp(AREA.z0, AREA.z1, r());
    const v = act === "jog" ? 2.6 + r() * 0.6 : act === "bike" ? 4.2 + r() : 0.9 + r() * 0.55;
    const e = { kind: "walk", act, ax, az, bx: ax + Math.cos(a) * len, bz: az + Math.sin(a) * len, len, v, ph: r() * 2, r: act === "bike" ? 1.1 : act === "dog" ? 1.4 : act === "talkpair" ? 1.5 : 0.5, seed, stop: T.kt - 0.4 + r() * 1.6, delay: r() * 0.45 };
    setRun(e, r); if (fits(e)) { people.push(e); seed++; } }
  for (const e of people) { if (e.c) continue;
    e.c = makeBlock(randomLook(e.seed), CITY);
    if (e.act === "talkpair") { e.c2 = makeBlock(randomLook(e.seed + 500), CITY); }
    if (e.act === "dog") e.dog = makeDog(CITY, ["#c8873e", "#2a2a2a", "#f4f2ee", "#8a5a30"][e.seed % 4]);
    if (e.act === "bike") e.bike = makeBike(CITY, NEONC[e.seed % NEONC.length]);
    if (e.act === "guitar") { const g = new THREE.Group(); const bd = box(0.7, 0.9, 0.22, M("#a0522d"), 0.1); g.add(bd); const nk = box(0.12, 1.1, 0.08, M("#3a2a1a")); nk.position.set(0, 0.9, 0); g.add(nk); g.position.set(0.1, 1.5, 0.45); g.rotation.z = -1.0; e.c.root.add(g); e.guitar = g; } }
}
let peopleVisible = true;
const lookRy = (x, z) => Math.atan2(-x, -z); // zum Turm / zur Bombe
function scream(c, t, s) { c.expr = "fear"; c.talk = 0.35 + Math.abs(Math.sin(t * 17 + s)) * 0.25; }
function updatePeople(t, o = {}) {
  const fp = o.pov;
  for (const e of people) { const c = e.c; const vis = peopleVisible; c.root.visible = vis; if (e.c2) e.c2.root.visible = vis; if (e.dog) e.dog.g.visible = vis; if (e.bike) e.bike.g.visible = vis; if (!vis) continue;
    resetPose(c); c.neck.visible = true; const [x, z, ry] = entPos(e, t); c.root.position.set(x, 0, z); c.root.rotation.y = ry; const s = e.seed; const t0 = T.panik + e.delay, run = t > t0, rdt = t - t0;
    const look = smooth(T.kt + (s % 5) * 0.2, T.kt + 0.6 + (s % 5) * 0.2, t); // ab „800 Kilotonnen“ schauen alle hoch
    if (e.kind === "seat") { const up = smooth(e.standT, e.standT + 0.45, t); const hoch = smooth(T.hoch + 0.15 + (s % 3) * 0.12, T.hoch + 0.55 + (s % 3) * 0.12, t);
      if (!run) { c.root.position.y = lerp(-0.1, 0, up); c.legs.forEach((l) => (l.rotation.x = lerp(-1.45, 0, up))); c.root.rotation.y = e.ry;
        if (up < 0.5) { c.arms[0].rotation.set(-1.05, 0, 0.18); c.arms[1].rotation.set(-1.05, 0, -0.18); }
        if (e.id === "P") { if (t < T.pov + 0.6) { c.arms[1].rotation.set(-1.25 + Math.sin(t * 3) * 0.08, 0, -0.32); c.expr = "smile"; } }
        if (e.id === "F") { const w = TALK.find((k) => k.who === "F" && t >= k.s - 0.05 && t <= k.e + 0.05); if (w) c.talk = 0.14 + Math.abs(Math.sin(t * 13)) * 0.4;
          if (t > T.hoch - 0.3) { c.arms[1].rotation.set(-2.7, 0, -0.1); c.expr = "shock"; } else if (t > T.pov) { c.expr = "neutral"; } else c.expr = "laugh"; }
        if (!e.id && t < T.hoch) { if (s % 3 === 0) POSE.phoneLook(c, t); else c.expr = Math.sin(t * 0.9 + s) > 0 ? "laugh" : "smile"; if (s % 3 === 0) c.legs.forEach((l) => (l.rotation.x = lerp(-1.45, 0, up))); }
        if (hoch > 0) { c.neck.rotation.x = lerp(c.neck.rotation.x, -0.75, hoch); if (e.id !== "F") c.expr = "shock"; }
        if (up > 0.5) { c.expr = "fear"; c.arms[0].rotation.set(-0.6, 0, 0.4); c.neck.rotation.x = -0.7; if (e.id === "F") c.arms[1].rotation.set(-2.7, 0, -0.1); } }
      if (fp && e.id === "P") c.neck.visible = false; }
    else if (!run && e.kind === "walk") {
      const amt = 1 - smooth(e.stop, e.stop + 0.6, t); const ph = walkT(e, t) * e.v * (e.act === "jog" ? 3.4 : 4.8) + s;
      if (e.act === "bike") { c.root.position.y = 0.55; c.legs[0].rotation.x = -1.1 + Math.sin(ph) * 0.5 * amt; c.legs[1].rotation.x = -1.1 - Math.sin(ph) * 0.5 * amt; c.arms.forEach((a) => a.rotation.set(-1.25, 0, 0)); e.bike.g.position.set(x, 0, z); e.bike.g.rotation.y = ry; e.bike.wheels.forEach((w) => (w.rotation.x = walkT(e, t) * e.v * 3)); }
      else { walkPose(c, ph, (e.act === "jog" ? 1.3 : 1) * amt, e.act === "jog" ? 1.6 : 1);
        if (amt > 0.5) { if (e.act === "phone") POSE.phoneLook(c, t); if (e.act === "phoneEar") POSE.phoneEar(c, t); if (e.act === "coffee") POSE.coffee(c, t); if (e.act === "pockets") POSE.pockets(c); }
        if (e.act === "dog") { c.arms[1].rotation.set(-0.5, 0, -0.35); const dx = Math.cos(ry) * 0.9, dz = -Math.sin(ry) * 0.9; e.dog.g.position.set(x + dx, 0, z + dz + Math.sin(ry) * 0.3); e.dog.g.rotation.y = ry; e.dog.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 9 + i * 1.6) * 0.6 * amt)); e.dog.tail.rotation.y = Math.sin(t * 12) * 0.6; }
        if (e.act === "talkpair") { POSE.talk(c, t); const c2 = e.c2; resetPose(c2); const dx = Math.cos(ry) * 1.0, dz = -Math.sin(ry) * 1.0; c2.root.position.set(x + dx, 0, z + dz); c2.root.rotation.y = ry; walkPose(c2, ph + 0.4, amt); c2.neck.rotation.y = -0.5; c2.expr = "smile"; c.neck.rotation.y = 0.45;
          if (look > 0) { c2.neck.rotation.set(-0.7 * look, 0, 0); c2.expr = "shock"; } } }
      if (look > 0) { c.root.rotation.y = lerp(ry, lookRy(x, z), look * 0.8 * (e.act === "bike" ? 0 : 1)); c.neck.rotation.x = -0.75 * look; c.expr = "shock"; if (s % 3 === 0) POSE.point(c, t); } }
    else if (!run) { const a = e.act;
      if (a === "dance") { c.root.position.y = Math.abs(Math.sin(t * 6 + s)) * 0.05; c.arms[0].rotation.set(-1.6 + Math.sin(t * 6) * 0.8, 0, 0.6); c.arms[1].rotation.set(-1.6 - Math.sin(t * 6) * 0.8, 0, -0.6); c.legs[0].rotation.x = Math.sin(t * 6) * 0.35; c.legs[1].rotation.x = -Math.sin(t * 6) * 0.35; c.root.rotation.y = ry + Math.sin(t * 3) * 0.5; c.expr = "smile"; }
      else if (a !== "lookup") POSE[a]?.(c, t);
      if (a !== "dance") c.root.rotation.y = ry + Math.sin(t * 0.6 + s) * 0.2;
      const lk = a === "lookup" ? smooth(T.hoch + 0.5, T.hoch + 1.3, t) : look;
      if (lk > 0) { if (e.guitar) e.guitar.visible = lk < 0.5; resetPose(c); c.root.rotation.y = lerp(ry, lookRy(x, z), lk); c.neck.rotation.x = -0.8 * lk; c.expr = "shock"; if (s % 2) POSE.point(c, t); else { c.arms[0].rotation.set(-2.4 * lk, 0, 0.5); c.arms[1].rotation.set(-2.4 * lk, 0, -0.5); } } }
    if (run) { const k = smooth(0, 0.3, rdt); if (e.guitar) e.guitar.visible = false;
      if (e.act === "bike") { c.root.position.y = 0.55; const ph = t * e.rv * 3; c.legs[0].rotation.x = -1.1 + Math.sin(ph) * 0.6; c.legs[1].rotation.x = -1.1 - Math.sin(ph) * 0.6; c.arms.forEach((a) => a.rotation.set(-1.25, 0, 0)); e.bike.g.position.set(x, 0, z); e.bike.g.rotation.y = ry; e.bike.wheels.forEach((w) => (w.rotation.x = t * e.rv * 3)); }
      else { walkPose(c, t * 15 + s, 1.45 * k, 1.7); c.root.rotation.x = 0.16 * k;
        if (s % 3 === 1) { c.arms[0].rotation.set(-2.8, 0, 0.75); c.arms[1].rotation.set(-2.8, 0, -0.75); } // Hände über dem Kopf
        c.neck.rotation.x = (s % 2 ? -0.25 : 0.1); }
      scream(c, t, s);
      if (e.dog) { e.dog.g.position.set(x + e.dx * 1.2 + e.dz * 0.6, 0, z + e.dz * 1.2 - e.dx * 0.6); e.dog.g.rotation.y = ry; e.dog.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 16 + i * 1.6) * 0.8)); }
      if (e.c2) { const c2 = e.c2; resetPose(c2); c2.root.position.set(x - e.dz * 1.1, 0, z + e.dx * 1.1); c2.root.rotation.y = ry; walkPose(c2, t * 15 + s + 1, 1.45 * k, 1.7); scream(c2, t, s + 3); } }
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
const ST0 = { towerHeat: 0, towerGone: false, fireOverride: null, people: true, pov: false, wall: null, fog: 0.00011, ring: null, mush: null, kiez: null, flatFlash: 0, flatFire: 0, shatter: null, fp: null, tor: 0, smoke: null, debris: null, flash: 0, ringR: null, bomb: true, halo: true };
const st = { ...ST0 };
const PEYE = () => V(SEAT.P.x - 0.17, 1.5, SEAT.P.z); const FFACE = V(119.38, 1.42, -3.85), TRAY = V(120.2, 0.9, -3.85);
function lookAtMix(pos, a, b, u, fov) { camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(a.clone().lerp(b, u)); camera.fov = fov; camera.updateProjectionMatrix(); }
// 1) Hook: Drohne hoch über Berlin, Sturzflug auf den Alexanderplatz / City Chicken
shot(0, T.dive, "city", (lt, t, d) => { camSpline(lt, d, [V(420, 420, 620), V(250, 190, 300), V(150, 40, 60)], [V(40, 120, -20), V(110, 20, -10), V(120, 4, -8)], ease.io, 56, 52); });
// 2) Kran runter auf den Jungen am Tisch vor City Chicken
shot(T.dive, T.pov, "city", (lt, t, d) => { camSpline(lt, d, [V(126, 9, 10), V(122.6, 1.9, 0.2)], [V(121, 3, -8), V(120.6, 1.35, -3.85)], ease.out, 52, 48); });
// 3) Ego-Perspektive: Blick aufs Tablett, dann zum Kumpel
shot(T.pov, T.hoch, "city", (lt, t, d) => { st.pov = true; lookAtMix(PEYE(), TRAY, FFACE, smooth(0.55, 1.0, lt), 62); hand(t, 0.004); });
// 4) Ego: Blick nach oben → die Bombe
shot(T.hoch, T.bombe, "city", (lt, t, d) => { st.pov = true; const u = ease.io(clamp(lt / d)); lookAtMix(PEYE(), FFACE, bombPos(t), u, lerp(62, 34, smooth(0.5, 1, lt / d))); hand(t, 0.005); });
// 5) Neben der Bombe im Fall, Stadt darunter
shot(T.bombe, T.kt, "city", (lt, t, d) => { st.people = false; st.halo = false; const b = bombPos(t); const o = V(120, 30, 105).lerp(V(85, 12, 75), lt / d); camera.position.copy(b).add(o); camera.lookAt(b.clone().add(V(0, -50, 0))); camera.fov = 50; camera.updateProjectionMatrix(); });
// 6) Froschperspektive hinter Zuschauern: Turm + Bombe am Himmel
shot(T.kt, T.hiro, "city", (lt, t, d) => { const b = bombPos(t); camSpline(lt, d, [V(115.2, 0.8, 104.8), V(114.6, 1.0, 104.0)], [V(70, 32, 63), V(66, 44, 58)], ease.sine, 82, 80); });
// 7) City Chicken: die Jungs springen auf und starren nach oben
shot(T.hiro, T.panik, "city", (lt, t, d) => { camSpline(lt, d, [V(120.4, 1.5, 7.2), V(120.3, 1.5, 6.0)], [V(120, 1.2, -5), V(120, 1.35, -5)], ease.sine, 50, 48); });
// 8) Panik: sie rennen auf die Kamera zu und schreien
shot(T.panik, T.panik2, "city", (lt, t, d) => { const u = lt / d; camSpline(lt, d, [V(121.6, 1.6, 3.2), V(123.4, 1.7, 8.6)], [V(120.6, 1.3, -3), V(121.8, 1.2, 1.5)], ease.lin, 60, 60); hand(t, 0.03); });
// 9) Vogelperspektive: der ganze Platz rennt auseinander
shot(T.panik2, T.blitz, "city", (lt, t, d) => { camSpline(lt, d, [V(104, 40, 84), V(100, 48, 80)], [V(100, 0, 58), V(98, 0, 54)], ease.sine, 56, 58); shakeCam(t, 0.08 * lt); });
// 10) Blitz → Feuerball über dem Turm (von der Karl-Marx-Allee)
shot(T.blitz, T.druck, "city", (lt, t, d) => { st.people = false; st.bomb = false; camSpline(lt, d, [V(3300, 5, -18), V(3200, 7, -20)], [V(0, 420, -20)], ease.sine, 46, 45); hand(t, 0.3); });
// 11) Karte: 5 km
shot(T.druck, T.strassen, "map", (lt, t, d) => { st.ring = { fb: 1, d5: lt / d }; camSpline(lt, d, [V(0, 38, 14), V(0, 33, 12)], [V(0, 0, 0)], ease.sine, 50, 50); });
// 12) Unter den Linden: Staubwand rast durch die Straße
shot(T.strassen, T.tor, "city", (lt, t, d) => { st.people = false; st.bomb = false; const xw = -260 - lt * 400; st.wall = { x: xw, z: 150, w: 70, h: 26 }; st.debris = { o: V(xw - 10, 2, 150), dir: V(-1, 0, 0), dt: lt + 0.6, spread: 10, speed: 420 };
  camSpline(lt, d, [V(xw - 95, 4, 146), V(xw - 85, 5, 147)], [V(xw, 14, 150)], ease.lin, 54, 54); shakeCam(t, 0.35); });
// 13) Brandenburger Tor: Druckwelle trifft
shot(T.tor, T.hitze, "city", (lt, t, d) => { st.people = false; st.bomb = false; const xw = -1980 - lt * 230; const hit = Math.max(0, lt - (2300 - 1980) / 230); st.wall = { x: xw, z: 150, w: 120, h: 30 }; st.tor = hit;
  camSpline(lt, d, [V(-2420, 7, 156), V(-2400, 8, 154)], [V(-2300, 15, 150)], ease.sine, 48, 50); if (hit > 0) { shakeCam(t, 0.5); st.debris = { o: V(-2300, 10, 150), dir: V(-1, 0, 0), dt: hit, spread: 25, speed: 70 }; } });
// 14) Karte: 11 km
shot(T.hitze, T.haut, "map", (lt, t, d) => { st.ring = { fb: 1, d5: 1, h11: lt / d * 1.2 }; camSpline(lt, d, [V(0, 46, 16), V(0, 52, 18)], [V(0, 0, 1)], ease.sine, 50, 50); });
// 15) Kiez in 9 km: Hitze
shot(T.haut, T.knall, "city", (lt, t, d) => { st.people = false; st.bomb = false; st.kiez = "heat"; st.smoke = T.haut + 0.4; camSpline(lt, d, [V(2.5, 1.7, KZ + 30), V(2.8, 1.75, KZ + 27)], [V(8, 2.6, KZ - 10)], ease.sine, 60, 58); hand(t, 0.03); });
// 16) Kiez: Druckwelle rollt heran, alle rennen
shot(T.knall, T.spandau, "city", (lt, t, d) => { st.people = false; st.bomb = false; st.kiez = "run"; st.smoke = T.haut + 0.4; st.ringR = { R: 5400 + lt * 800, H: 420 }; camSpline(lt, d, [V(1.5, 1.8, KZ + 30), V(1.8, 1.9, KZ + 28)], [V(4, 45, KZ - 1000)], ease.sine, 58, 58); hand(t, 0.05); });
// 17) Karte: 15 km bis Spandau
shot(T.spandau, T.fenster, "map", (lt, t, d) => { st.ring = { fb: 1, d5: 1, h11: 1, f15: lt / d * 1.25 }; camSpline(lt, d, [V(-2, 62, 20), V(-9, 50, 14)], [V(-2, 0, 2), V(-10, 0, -1)], ease.sine, 50, 50); });
// 18) Wohnung in Spandau: Fenster zerspringt
shot(T.fenster, T.splitter, "flat", (lt, t, d) => { st.flatFire = 1; st.shatter = Math.max(0, lt - 0.45); st.fp = "away"; camSpline(lt, d, [V(0.5, 1.45, 1.7), V(0.45, 1.42, 1.45)], [V(WX, 1.55, -RD)], ease.sine, 54, 54); if (lt > 0.45) shakeCam(t, 0.01); });
// 19) Zeitlupe: Splitter
shot(T.splitter, T.pilz, "flat", (lt, t, d) => { st.flatFire = 1; st.shatter = 0.04 + lt * 0.2; st.fp = "away"; camSpline(lt, d, [V(0.15, 0.5, 1.7), V(0.2, 0.55, 1.5)], [V(0.25, 1.45, -2.4)], ease.sine, 60, 58); });
// 20) Atompilz aus 40 km mit Maßstab
shot(T.pilz, T.leipzig, "city", (lt, t, d) => { st.people = false; st.bomb = false; st.mush = 0.3 + 0.7 * ease.out(clamp(lt / d)); st.fog = 0.00002; camSpline(lt, d, [V(-14000, 1400, 40000), V(-13000, 1500, 38500)], [V(3800, 8800, 0)], ease.sine, 52, 52); });
// 21–23) Deutschlandkarte
shot(T.leipzig, T.weiter, "de", (lt, t, d) => { camSpline(lt, d, [V(-2, 46, 14), V(-4, 62, 26)], [V(-3, 0, 2), V(-4, 0, 6)], ease.sine, 50, 50); });
shot(T.weiter, T.wind, "de", (lt, t, d) => { camSpline(lt, d, [V(-6, 70, 34), V(-12, 112, 44)], [V(-6, 0, 10), V(-12, 0, 20)], ease.io, 50, 50); });
shot(T.wind, T.merk, "de", (lt, t, d) => { camSpline(lt, d, [V(-2, 80, 30), V(10, 70, 22)], [V(4, 0, 8), V(14, 0, 4)], ease.sine, 50, 50); });
// 24–27) Wohnung: Tipps
shot(T.merk, T.geh, "flat", (lt, t, d) => { st.flatFlash = Math.exp(-Math.max(0, lt - 0.25) * 2.2) * (lt > 0.25 ? 1 : 0); st.flatFire = lt > 0.25 ? 1 : 0; st.fp = { mode: "desk", lt }; camSpline(lt, d, [V(-1.95, 1.5, 2.45), V(-1.85, 1.45, 2.35)], [V(0.5, 1.1, -0.1)], ease.sine, 64, 62); });
shot(T.geh, T.leg, "flat", (lt, t, d) => { st.flatFire = 1; st.fp = { mode: "walk", lt }; camSpline(lt, d, [V(-1.3, 1.5, 1.8), V(-1.1, 1.45, 1.6)], [V(0.4, 1.2, -1.5)], ease.sine, 52, 52); });
shot(T.leg, T.spaeter, "flat", (lt, t, d) => { st.flatFire = 1; st.fp = { mode: "drop", lt }; camSpline(lt, d, [V(1.95, 2.45, 1.9), V(1.85, 2.4, 1.8)], [V(0.1, 0.2, 0.5)], ease.sine, 58, 56); });
shot(T.spaeter, T.bunker, "flat", (lt, t, d) => { st.flatFire = 1; st.fp = { mode: "lie", lt }; st.shatter = Math.max(0, lt - 0.55) * 0.45; camSpline(lt, d, [V(0.55, 0.7, 2.45), V(0.5, 0.72, 2.4)], [V(0.25, 1.0, -2.5)], ease.sine, 60, 60); if (lt > 0.55) shakeCam(t, 0.008); });
// 28) Bunker: Anflug durch die Asche
shot(T.bunker, T.aber, "bunk", (lt, t, d) => { camSpline(lt, d, [V(13, 9, 34), V(6.5, 4.2, 19)], [V(0, 4.5, 0), V(0.4, 3.2, 0)], ease.sine, 54, 52); });
// 29) Froschperspektive: die Security
shot(T.aber, T.sec, "bunk", (lt, t, d) => { camSpline(lt, d, [V(0.3, 0.45, 6.6), V(0.15, 0.5, 5.4)], [V(0, 2.5, 1.7), V(0, 2.65, 1.7)], ease.sine, 62, 58); });
// 30) Über die Schulter: „Abonniert? Zeig mal her.“
shot(T.sec, T.sec + 1.2, "bunk", (lt, t, d) => { camSpline(lt, d, [V(1.9, 1.95, 6.2), V(1.75, 1.9, 5.7)], [V(1.2, 2.3, 1.7)], ease.sine, 50, 48); });
// 31) Insert: Handy zeigt ABONNIERT
shot(T.sec + 1.2, T.okay, "bunk", (lt, t, d) => { const p = new THREE.Vector3(); BPHONE.getWorldPosition(p); camSpline(lt, d, [p.clone().add(V(0.15, 0.08, -0.75)), p.clone().add(V(0.1, 0.05, -0.6))], [p], ease.sine, 44, 42); });
// 32) Okay → Tür geht auf, Security tritt zur Seite
shot(T.okay, T.rein, "bunk", (lt, t, d) => { camSpline(lt, d, [V(0.7, 2.3, 10.5), V(0.6, 2.2, 9.6)], [V(0, 2.8, 0)], ease.sine, 54, 54); });
// 33) Rein in die Luxus-Lounge
shot(T.rein, T.ende + 1, "bunk", (lt, t, d) => { camSpline(lt, d, [V(2.2, 2.6, 2.4), V(2.6, 2.5, -3.0), V(3.0, 2.8, -5.0)], [V(-0.5, 1.8, -8), V(-1, 1.9, -13), V(-1.5, 2.3, -17)], ease.sine, 60, 64); });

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
  Object.assign(st, ST0);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.5;
  if (s.sc === "bunk") { updateBunker(t); BUNK.updateMatrixWorld(true); }
  s.f(lt, t, d);
  if (s.sc === "city") {
    rpass.scene = CITY; CITY.fog.density = st.fog; camera.near = st.mush != null ? 5 : st.pov ? 0.02 : 0.1; camera.far = 120000; camera.updateProjectionMatrix();
    const live = true; const fs = fireState(t);
    BOMB.visible = st.bomb && t >= T.hoch - 1.2 && t < T.blitz; if (BOMB.visible) { updateBomb(t); BOMB.userData.halo.visible = st.halo; } mapRings.fb.userData.lab.visible = false;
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
    TOWER.visible = !(t > T.druck) && !st.towerGone; setTowerHeat(st.towerHeat);
    // Pilz
    mush.visible = st.mush != null; RULER.visible = mush.visible; if (mush.visible) { updateMush(st.mush, t); dustRing.visible = true; updateRing(9000 + st.mush * 5000, 700 + st.mush * 600, t); } else dustRing.visible = false;
    if (st.ringR) { dustRing.visible = true; updateRing(st.ringR.R, st.ringR.H, t); }
    // Staubwand + Trümmer
    dustWall.visible = !!st.wall; if (st.wall) updateWall(st.wall.x, st.wall.z, st.wall.w, st.wall.h, t);
    debris.visible = !!st.debris; if (st.debris) updateDebris(st.debris.o, st.debris.dir, st.debris.dt, st.debris.spread, st.debris.speed);
    // Linden: Bäume hinter der Staubwand werden umgerissen
    { const im = CIM.lleaf, it = CIM.ltrunk; const wx = st.wall ? st.wall.x : (t > T.strassen ? -1e9 : 1e9); LINDEN.forEach(([x, z], i) => { const hitd = x - wx; const k = st.wall ? clamp(hitd / 25) : (wx < 0 ? 1 : 0); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), k * 1.3);
      _m.compose(V(x - k * 4, 6.5 - k * 4, z), q, V(3.4, 2.8, 3.4).multiplyScalar(1 - k * 0.6)); im.setMatrixAt(i, _m); _m.compose(V(x - k * 2, 2.5 - k * 1.5, z), q, V(1, 5, 1)); it.setMatrixAt(i, _m); }); im.instanceMatrix.needsUpdate = true; it.instanceMatrix.needsUpdate = true; }
    // Tor
    torParts.forEach(({ m, p0, r0 }, i) => { const h = st.tor; if (h > 0 && live && t >= T.tor) { const r = mulberry32(i + 3); const vx = -(25 + r() * 45), vy = 6 + r() * 14, vz = (r() - 0.5) * 30; m.position.set(p0.x + vx * h, Math.max(1, p0.y + vy * h - 9.8 * h * h), p0.z + vz * h); m.rotation.set(r0.x + h * (r() * 6), r0.y + h * r() * 4, r0.z + h * (r() - 0.5) * 8); }
      else { m.position.copy(p0); m.rotation.copy(r0); } });
    TOR.visible = !(t > T.hitze);
    // Kiez
    const heatK = st.kiez ? 1 : 0; KTREES.forEach((tr) => tr.leaves.forEach((l) => (l.material.emissiveIntensity = heatK * smooth(T.haut + 0.2, T.haut + 1.4, t) * 1.6)));
    if (st.kiez) { updateKiez(t, st.kiez); g.warm.value = 0.55; g.heat.value = 1; fireL.intensity = 7; fireL.color.set("#ffb070"); } else KPEOPLE.forEach((k) => (k.c.root.visible = false));
    smoke.visible = st.smoke != null; if (st.smoke != null) updateSmoke(t, st.smoke);
    // Menschen am Platz
    peopleVisible = st.people && camera.position.distanceTo(V(95, 0, 60)) < 700; updatePeople(t, { pov: st.pov }); FOOD.visible = camera.position.distanceTo(TRAY) < 60;
    // Licht an der Kamera (Gesichter)
    camFill.position.copy(camera.position).add(V(0, 1.5, 0)); camFill.intensity = camera.position.y < 80 ? (st.pov ? 1.6 : 0.9) : 0;
    WZU.userData.ring.rotation.y = t * 0.3; WZU.userData.atom.rotation.y = t * 0.8; updateTrain(t); updateTram(t);
    bloom.strength = fr.on ? 0.55 : 0.85; bloom.threshold = fr.on ? 0.92 : 0.78;
  } else if (s.sc === "map") {
    rpass.scene = MAP; camera.near = 0.1; camera.far = 500; camera.updateProjectionMatrix();
    for (const k in mapRings) setRing(k, st.ring?.[k] ?? 0, t); alexDot.scale.setScalar(2.5 + Math.sin(t * 9) * 0.5);
    bloom.strength = 0.8; bloom.threshold = 0.8; g.vig.value = 0.6;
  } else if (s.sc === "de") {
    rpass.scene = DE; camera.near = 0.1; camera.far = 800; camera.updateProjectionMatrix(); deState(t); bloom.strength = 0.75; bloom.threshold = 0.88; g.vig.value = 0.6;
  } else if (s.sc === "bunk") {
    rpass.scene = BUNK; camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix(); updateAsh(t, camera.position); updateConf(t - T.rein - 0.35);
    bFill.position.copy(camera.position).add(V(0, 1, 0)); bFill.intensity = 3; bloom.strength = 0.6; bloom.threshold = 0.85; g.vig.value = 0.5; g.warm.value = t < T.rein ? 0.12 : 0;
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
export const ready$ = (async () => { await document.fonts.ready; for (const sc of [CITY, MAP, DE, FLAT, BUNK]) renderer.compile(sc, camera); ready = true; renderAt(pending); })();
