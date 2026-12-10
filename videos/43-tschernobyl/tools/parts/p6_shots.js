
// =====================================================================
// Video 43 „POV: Tschernobyl“ – Figuren, Effekte, Kamera, Rendern (reine Funktion von t)
// =====================================================================
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
const ALL = [PL, KOLL, ...FF, OFFZ, ...OPS, ...KIDS, MOM, WIFE, ...EVAC];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
const hose = (c) => { c.arms[0].rotation.set(-1.25, 0, -0.35); c.arms[1].rotation.set(-1.05, 0, 0.3); c.legs[0].rotation.x = -0.25; c.legs[1].rotation.x = 0.2; };
const lookUp = (c, k = 0.55) => { c.neck.rotation.x = -k; c.expr = "shock"; };
const SKIN0 = new THREE.Color("#efc4a1"), SKINR = new THREE.Color("#ec8a70"), SKIND = new THREE.Color("#9a5e4a");
const plSkin = M("#efc4a1", { roughness: 0.6 });
const NIGHT = (t) => !((t >= T.morgen && t < T.kranken) || (t >= T.rad && t < T.frage));
const TODAY = (t) => t >= T.rad && t < T.frage;
const BOOM = T.expl + 0.06, BOOM2 = T.expl + 0.5;
const ROOFP = { pl: V(B4X - 3, ROOFY, PZ + 49.5), ko: V(B4X + 6.8, ROOFY, PZ + 47.6) };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); WOLVES.concat(HORSES, [BEAR]).forEach((d) => (d.g.visible = false));
  BALL.visible = TEDDY.visible = SUITC.visible = CHUNK.visible = DOSI.visible = false;
  plSkin.color.copy(SKIN0); PL.helm.forEach((m) => (m.visible = !IN(T.kranken - 0.1, T.stirb, t)));
  // 2) Feuerwache: du sitzt auf der Bank, Kollege mit Tee
  if (IN(T.pl - 0.1, T.wache, t)) { const p = sitAt(PL, BENCH.x, 0.5, BENCH.z + 0.05, 0.15); p.neck.rotation.x = -0.45; p.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? -0.2 : 0.2)); p.expr = "smile";
    const k = at(KOLL, BENCH.x - 1.7, 0, BENCH.z + 0.7, 0.9); POSE.coffee(k, t); k.expr = "smile"; k.neck.rotation.y = 0.5; }
  // 7–8) Kontrollraum: Operatoren
  if (IN(T.kontroll - 0.1, T.expl, t)) { const sh = t > T.gerat + 0.2; const o0 = at(OPS[0], 0.6, UGY, -2.35, Math.PI); const u = smooth(T.schalt + 0.05, T.schalt + 0.4, t) * (1 - smooth(T.ab + 0.3, T.ab + 0.6, t));
    o0.arms[1].rotation.set(lerp(-0.3, -1.2, u), 0, lerp(0, 0.35, u)); o0.neck.rotation.x = 0.3; o0.expr = sh ? "shock" : "neutral"; if (sh) { o0.root.rotation.y = 0.4; o0.arms.forEach((a, i) => a.rotation.set(-2.2, 0, i ? -0.4 : 0.4)); }
    const o1 = at(OPS[1], -1.6, UGY, -0.6, sh ? 0.2 : 0.35); o1.expr = sh ? "shock" : "squint"; if (!sh) o1.arms.forEach((a, i) => a.rotation.set(-1.0, 0, i ? 0.7 : -0.7)); else o1.arms[1].rotation.set(-2.4, 0, -0.2);
    const o2 = at(OPS[2], -4.2, UGY, -2.35, sh ? 0.6 : Math.PI); o2.expr = sh ? "fear" : "neutral"; o2.arms.forEach((a) => a.rotation.set(-0.9, 0, 0)); }
  // 13–14) Alarm in der Wache
  if (IN(T.alarm - 0.1, T.fahrt, t)) { const u = smooth(T.alarm + 0.15, T.alarm + 0.5, t);
    if (t < T.offz) { const p = walkTo(PL, V(BENCH.x - 1, 0, BENCH.z + 1.5), V(WACHE.x + 3.0, 0, WACHE.z - 2), T.alarm + 0.25, T.offz + 0.4, t, 11); PL.expr = "shock"; }
    [[0, -10, 6], [1, 9, 7], [2, -4, 10]].forEach(([i, x, z], k) => { walkTo(FF[i], V(WACHE.x + x, 0, WACHE.z + z), V(WACHE.x + x * 0.2 - 2 + k * 2, 0, WACHE.z - 3), T.alarm + 0.1 * k, T.fahrt + 0.4, t, 11); FF[i].expr = "fear"; });
    if (t >= T.offz) { const o = at(OFFZ, WACHE.x - 1.2, 0, WACHE.z + 3.8, 0.35); o.expr = "angry"; o.talk = talkAmt(t, "O"); o.arms[1].rotation.set(-2.5 + Math.sin(t * 9) * 0.25, 0, -0.2); o.arms[0].rotation.set(-0.5, 0, 0.3);
      const p = walkTo(PL, V(WACHE.x + 4.5, 0, WACHE.z + 5.5), V(WACHE.x + 1.6, 0, WACHE.z - 3.0), T.offz, T.fahrt + 0.3, t, 11); PL.expr = "fear";
      const k = walkTo(KOLL, V(WACHE.x + 6.5, 0, WACHE.z + 6.5), V(WACHE.x + 3.2, 0, WACHE.z - 2.8), T.offz + 0.2, T.fahrt + 0.4, t, 11); KOLL.expr = "fear"; } }
  // 16) Ankunft am Kraftwerk – ohne Schutzanzüge
  if (IN(T.ohne - 0.1, T.niemand, t)) { const fz = PZ + 104; [[PL, -1.0], [KOLL, 0.6], [FF[0], -2.6], [FF[1], 2.2]].forEach(([c, dx], i) => { const p = at(c, B4X - 26 + dx, 0, fz + (i > 1 ? 1.4 : 0), Math.PI + 0.25 + dx * 0.05); lookUp(p, 0.42); p.expr = i ? "fear" : "shock"; p.arms.forEach((a, k) => a.rotation.set(-0.15, 0, k ? -0.15 : 0.15)); }); }
  // 17) Dosimeter
  if (IN(T.niemand - 0.1, T.blau, t)) { const o = at(OPS[2], B4X - 18, 0, PZ + 106, 0.5); o.arms[1].rotation.set(-1.35, 0, -0.25); o.neck.rotation.y = lerp(0, 0.9, smooth(T.niemand + 0.4, T.niemand + 1.0, t)); o.expr = "fear";
    DOSI.visible = true; const h = handW(o, 1); DOSI.position.set(h.x - 0.1, h.y + 0.18, h.z + 0.08); DOSI.rotation.set(-0.25, 0.5, 0); DOSI.userData.n.rotation.z = -1.02 + Math.sin(t * 40) * 0.03;
    const k = at(OFFZ, B4X - 16.6, 0, PZ + 107.6, -2.2); k.expr = "squint"; }
  // 18) Blaues Licht – Silhouetten
  if (IN(T.blau - 0.1, T.dach, t)) [[PL, 0], [KOLL, 1.2], [FF[0], -1.4], [FF[2], 2.6]].forEach(([c, dx], i) => { const p = at(c, B4X - 22 + dx, 0, PZ + 112 + (i % 2) * 0.8, Math.PI + 0.2); lookUp(p, 0.6); p.expr = "fear"; });
  // 19–24) Dach
  if (IN(T.dach - 0.1, T.kolleg, t)) {
    const heb = IN(T.heb - 0.1, T.metall, t);
    if (heb) { const p = at(PL, B4X + 14, ROOFY, PZ + 44, 0.3); const u = smooth(T.heb + 0.05, T.heb + 0.5, t); p.arms[1].rotation.set(lerp(-0.4, -1.55, u), 0, -0.25); p.neck.rotation.x = lerp(0.45, 0.25, u); p.neck.rotation.y = lerp(0, -0.25, u); p.root.rotation.x = lerp(0.35, 0, u); p.expr = t > T.graphit ? "fear" : "neutral";
      CHUNK.visible = true; const h = handW(p, 1); CHUNK.position.set(h.x, h.y + 0.12, h.z + 0.08); CHUNK.rotation.set(0.3, t * 0.2, 0.2); }
    else if (t < T.heb) { const p = at(PL, ROOFP.pl.x, ROOFY, ROOFP.pl.z, Math.PI - 0.1); hose(p); p.expr = "squint"; }
    else { const p = at(PL, B4X + 14, ROOFY, PZ + 44, 0.3 + Math.PI * 0); plSkin.color.copy(SKIN0).lerp(SKINR, smooth(T.rot, T.rot + 0.6, t));
      if (t < T.rot) { p.expr = "squint"; p.arms[1].rotation.set(-2.3, 0, 0.35); p.talk = 0.1 + Math.abs(Math.sin(t * 7)) * 0.1; }
      else if (t < T.schlecht) { p.expr = "fear"; p.arms[0].rotation.set(-1.2, 0, 0.3); p.arms[1].rotation.set(-1.0, 0, -0.3); p.neck.rotation.x = 0.35; }
      else if (t < T.losch) { const u = smooth(T.schlecht, T.schlecht + 0.35, t); p.expr = "fear"; p.root.rotation.x = 0.55 * u; p.arms.forEach((a, i) => a.rotation.set(-0.7 * u, 0, i ? -0.2 : 0.2)); p.legs.forEach((l) => (l.rotation.x = -0.3 * u)); p.closed = 0.5 * u; }
      else { at(PL, ROOFP.pl.x, ROOFY, ROOFP.pl.z, Math.PI - 0.1); hose(PL); PL.expr = "squint"; plSkin.color.copy(SKINR); } }
    if (t >= T.losch) plSkin.color.copy(SKINR);
    if (t < T.kolleg) { const k = at(KOLL, ROOFP.ko.x, ROOFY, ROOFP.ko.z, Math.PI + 0.15); hose(k); k.expr = "squint"; }
    const f = at(FF[0], B4X - 13, ROOFY, PZ + 52, Math.PI + 0.5); f.arms.forEach((a, i) => a.rotation.set(-1.6, 0, i ? -0.2 : 0.2)); f.expr = "fear";
    const f2 = at(FF[1], B4X + 21, ROOFY, PZ + 56, Math.PI - 0.3); hose(f2); f2.expr = "squint"; }
  // 25) Kollege bricht zusammen
  if (IN(T.kolleg - 0.1, T.trag, t)) { const u = smooth(T.kolleg + 0.15, T.kolleg + 0.7, t); const k = at(KOLL, ROOFP.ko.x, ROOFY, ROOFP.ko.z, Math.PI + 0.15); k.expr = "fear"; k.closed = u;
    k.root.rotation.z = -1.35 * smooth(T.kolleg + 0.4, T.kolleg + 0.9, t); k.root.position.y -= 0.0; k.legs.forEach((l) => (l.rotation.x = -1.2 * u)); k.root.position.y = ROOFY - 0.45 * u * k.sc; k.arms.forEach((a, i) => a.rotation.set(-0.6 * u, 0, i ? -0.6 : 0.6));
    const p = at(PL, ROOFP.ko.x - 2.0, ROOFY, ROOFP.ko.z + 0.8, lerp(Math.PI, 2.2, smooth(T.kolleg + 0.4, T.kolleg + 0.8, t))); p.expr = "shock"; p.arms[1].rotation.set(-1.6, 0, -0.3); plSkin.color.copy(SKINR); }
  // 26) Treppenhaus
  if (IN(T.trag - 0.1, T.morgen, t)) { const u = clamp((t - T.trag + 0.1) / (T.morgen - T.trag + 0.1)); const i = lerp(22, 12, u); const y = UGY + 0.3 * (i + 1), z = 3.8 - 0.32 * i; const ph = t * 5;
    const p = at(PL, 80.55, y, z, 0); walkPose(p, ph, 0.5, 0.3); p.arms[1].rotation.set(-0.2, 0, 0.95); p.expr = "fear"; p.neck.rotation.x = 0.25; plSkin.color.copy(SKINR);
    const k = at(KOLL, 81.45, y - 0.08, z - 0.15, 0.1); walkPose(k, ph + 1, 0.25, 0); k.arms[0].rotation.set(-0.2, 0, -2.0); k.closed = 1; k.neck.rotation.set(0.45, 0, 0.35); k.expr = "fear"; }
  // 27–28) Morgen: Kinder spielen
  if (IN(T.morgen - 0.1, T.busse, t)) { const pos = [[1, 12.2], [5, 13.5], [3.2, 9.8], [-0.8, 14.6]];
    KIDS.forEach((c, i) => { const [x, z] = pos[i]; const k = at(c, x, 0, z, Math.atan2(2.6 - x, 12.4 - z)); k.expr = "laugh"; k.arms.forEach((a, j) => a.rotation.set(-0.6 + Math.sin(t * 6 + i + j) * 0.5, 0, j ? -0.4 : 0.4)); k.root.position.y += Math.abs(Math.sin(t * 6 + i)) * 0.08; });
    BALL.visible = true; const ph = (t * 0.9) % 1, seg = Math.floor(t * 0.9) % 4; const a = pos[seg], b = pos[(seg + 2) % 4]; BALL.position.set(lerp(a[0], b[0], ph), 0.16 + Math.sin(ph * Math.PI) * 1.2, lerp(a[1], b[1], ph));
    const m = at(MOM, -3.5, 0, 16.0, 0.6); m.expr = "smile"; POSE.coffee(m, t); }
  // 29–32) Busse + Evakuierung
  if (IN(T.busse - 0.1, T.kranken, t)) {
    EVAC.forEach((c, i) => { if (t < T.fast - 0.1 || t >= T.dreitage) return; const x = -38 + i * 7.6 + (i % 2) * 1.5; walkTo(c, V(x, 0, 8.6 + (i % 3) * 0.6), V(x - 1.0, 0, 4.4), T.fast - 0.3 + (i % 4) * 0.2, T.dreitage + 1.5, t, 6); c.expr = "fear"; });
    if (IN(T.dreitage - 0.1, T.nie, t)) { const u = (t - T.dreitage) / (T.nie - T.dreitage); const m = walkTo(MOM, V(-2, 0, 9.2), V(-4.6, 0, 6.4), T.dreitage - 0.3, T.nie + 0.3, t, 5); MOM.expr = "smile"; MOM.arms[1].rotation.set(0.1, 0, -0.25);
      SUITC.visible = true; const h = handW(MOM, 0); SUITC.position.set(h.x, h.y - 0.12, h.z); SUITC.rotation.set(0, MOM.root.rotation.y + Math.PI / 2, 0);
      const k = walkTo(KIDS[1], V(-1.2, 0, 9.6), V(-3.8, 0, 6.8), T.dreitage - 0.3, T.nie + 0.3, t, 6); KIDS[1].expr = "neutral"; KIDS[1].arms[0].rotation.set(-0.6, 0, 0.8);
      TEDDY.visible = true; const th = handW(KIDS[1], 1); TEDDY.position.set(th.x, th.y - 0.35, th.z); TEDDY.rotation.set(0, KIDS[1].root.rotation.y, 0); TEDDY.scale.setScalar(0.9); }
    if (t >= T.nie) { TEDDY.visible = true; TEDDY.position.set(3.3, 0.02, 6.0); TEDDY.rotation.set(-1.3, 0.6, 0.2); TEDDY.scale.setScalar(1); } }
  // 33–35) Krankenhaus
  if (IN(T.kranken - 0.1, T.stirb, t)) { const p = at(PL, BED.x, BED.y + 0.93, BED.z + 0.95, 0); p.root.rotation.x = -Math.PI / 2; p.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.08 : 0.08)); p.expr = "fear"; p.closed = 0.45;
    plSkin.color.copy(SKINR).lerp(SKIND, smooth(T.dunkel, T.dunkel + 0.8, t)); if (t < T.dunkel) plSkin.color.lerp(SKIND, 0.3);
    if (t > T.familie) { p.neck.rotation.y = 0.0; p.closed = 0.2; }
    const w = at(WIFE, 40.2, UGY, 1.75, Math.PI); w.expr = "fear"; w.arms[1].rotation.set(-1.85, 0, 0.05); w.neck.rotation.x = 0.1; }
  if (t >= T.frage - 0.1) { const p = at(PL, B4X + 10, ROOFY, PZ + 50, 0.1); p.expr = "neutral"; p.arms[1].rotation.set(-0.3, 0, -0.15); p.neck.rotation.x = -0.05; plSkin.color.copy(SKIN0); }
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
  // Tiere (heute)
  if (IN(T.zone - 0.1, T.keine, t)) {
    WOLVES.forEach((d, i) => { d.g.visible = true; const z = 1.5 + i * 1.6 - (i === 1 ? 0.6 : 0), x = -4 - (t - T.zone) * 2.4 + i * 3.2; d.g.position.set(x, 0, z); d.g.rotation.y = Math.PI / 2 + 0.05; const ph = t * 9 + i; d.legs.forEach((l, k) => (l.rotation.x = Math.sin(ph + (k % 2 ? 0 : Math.PI) + (k > 1 ? 0.6 : 0)) * 0.6)); d.tail.rotation.x = 0.2; });
    HORSES.forEach((d, i) => { d.g.visible = true; d.g.position.set(2 + i * 4.2, 0, 37 + (i % 2) * 2.4); d.g.rotation.y = 1.4 + i * 0.9; d.legs.forEach((l) => (l.rotation.x = 0)); d.tail.rotation.x = 0.4 + Math.sin(t * 3 + i) * 0.2; });
    BEAR.g.visible = true; BEAR.g.position.set(17, 0, 41); BEAR.g.rotation.y = -2.2; }
}
// ---------- Effekte ----------
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion();
const LIDT = BOOM2, LIDLAND = 3.44;
function fx(t) {
  const night = NIGHT(t), today = TODAY(t), boom = t >= BOOM;
  // Uhr, Lampen, Fenster
  const hm = (1 + 5 / 60 + (t / 60) * 0.1) / 12, mm2 = (5 + t * 0.1) / 60; CLOCK.userData.hh.rotation.z = -hm * Math.PI * 2; CLOCK.userData.mh.rotation.z = -mm2 * Math.PI * 2;
  LAMPS.forEach((g) => (g.visible = night)); PLLIGHTS.forEach((g, i) => (g.visible = night && (!boom || i % 3 !== 0)));
  FACMATS.forEach((m) => (m.emissiveIntensity = night ? 1 : 0)); PRYSIGN.visible = night;
  const al = IN(T.alarm, T.ohne, t); GLAMP.userData.g.material.opacity = al ? (Math.sin(t * 14) > 0 ? 1 : 0.15) : 0; garL.intensity = al ? 16 + Math.sin(t * 14) * 8 : 0; garL.color.set(al ? "#ff5a4a" : "#ffe0b0");
  [TRUCK, TRUCK2].forEach((tr, k) => tr.beac.forEach((g, i) => (g.visible = t >= T.alarm && night && Math.sin(t * 16 + i * Math.PI + k) > -0.2)));
  // Löschfahrzeuge
  if (t < T.ohne) { TRUCK.g.position.set(WACHE.x, 0, WACHE.z - 6 + Math.max(0, t - T.fahrt) * 16); TRUCK.g.rotation.y = 0; TRUCK2.g.position.set(WACHE.x - 6.6, 0, WACHE.z - 6); TRUCK2.g.rotation.y = 0; }
  else { TRUCK.g.position.set(B4X - 31, 0, PZ + 104); TRUCK.g.rotation.y = Math.PI + 0.35; TRUCK2.g.position.set(B4X - 44, 0, PZ + 110); TRUCK2.g.rotation.y = Math.PI + 0.6; }
  // Busse
  BUSES.forEach((b, i) => { b.visible = IN(T.busse - 0.1, T.kranken, t); if (!b.visible) return; let x = -30 + i * 13.5 + Math.max(0, T.fast - t) * 12; if (t >= T.nie) x -= 20 + (t - T.nie) * 14; b.position.set(x, 0, 2.6); b.rotation.y = -Math.PI / 2; });
  // Kraftwerk: intakt / Ruine / Bogen
  B4TOP.visible = !boom; RUIN.visible = boom && !today; ARCH.visible = today; CHIM.visible = !today; BEAM.visible = night && boom && (t >= T.blau - 0.3 || t >= T.frage);
  CHIM.userData.av.forEach((g, i) => (g.visible = night && Math.sin(t * 3 + i) > 0));
  const burning = boom && !today && (night || t < T.kranken);
  FLAMES.forEach((f, i) => { const on = boom && night && (i < 14 || i >= 30 || t >= T.blau - 0.3); f.a.visible = f.b.visible = on; if (!on) return; const k = 1 + Math.sin(t * 9 + f.ph) * 0.12 + Math.sin(t * 23 + f.ph * 2) * 0.06; f.a.scale.setScalar(f.s * k); f.b.scale.setScalar(f.s * 0.5 * k); f.a.position.y = f.y + f.s * 0.25 * k; });
  fireL.intensity = boom && night ? 170 * (1 + Math.sin(t * 7) * 0.12) : 0; fireL2.intensity = boom && night ? 12 * (1 + Math.sin(t * 11) * 0.15) : 0;
  // Explosion: Feuerbälle + Trümmer
  [BOOM, BOOM2].forEach((b0, i) => { const u = (t - b0) / 1.4; const g = BALLS[i]; g.visible = u > 0 && u < 1; if (!g.visible) return; g.scale.setScalar(lerp(30, 150 + i * 40, ease.out(u))); g.material.opacity = 1 - u * u; g.position.set(B4X, 70 + u * 40, PZ); });
  DEBRIS.forEach((d) => { const tt = t - BOOM - d.d; d.b.visible = tt > 0 && t < T.alarm && night; if (!d.b.visible) return; const k = Math.min(tt, 6); const y = Math.max(31, 66 + d.v.y * k - 0.5 * 30 * k * k); d.b.position.set(B4X + d.v.x * k, y, PZ + d.v.z * k); d.b.rotation.set(k * d.rs, k * d.rs * 0.6, 0); });
  // Deckel
  { const tau = t - LIDT; LID.visible = tau > 0 && !today; if (LID.visible) { const k = Math.min(tau, LIDLAND); LID.position.set(B4X + k * 1.5, 62 + 70 * k - 20 * k * k + (tau >= LIDLAND ? 2 : 0), PZ + k * 0.8); LID.rotation.set(k * 1.6, 0, k * 0.55); } }
  // Rauchsäule
  { const g = boom ? clamp((t - BOOM) / 5) : 0, dr = boom ? clamp((t - BOOM) / 7) : 0; const day = !night;
    SMOKE.forEach((s, i) => { const f = i / SMOKE.length; s.visible = boom && !today; if (!s.visible) return; const h = f * 460 * g; const wob = Math.sin(i * 1.7 + t * 0.4) * (4 + f * 20);
      s.position.set(B4X - f * f * 620 * dr + wob, 58 + h, PZ - f * 40 + Math.cos(i * 2.3) * f * 30); const sc = (12 + f * 130) * (0.85 + 0.15 * Math.sin(i * 3.1)); s.scale.set(sc, sc, 1);
      s.material.color.set(day ? "#8a8480" : f < 0.12 ? "#9a5030" : "#4a4440"); s.material.opacity = day ? 0.55 : 0.62; }); }
  // Wasserstrahlen
  { const on = IN(T.dach - 0.1, T.kolleg + 0.6, t) && !IN(T.heb - 0.1, T.losch, t); SPRAY.visible = on || IN(T.dach - 0.1, T.kolleg + 0.6, t);
    const noz = [V(ROOFP.pl.x - 0.15, ROOFY + 1.05, ROOFP.pl.z - 0.8), V(ROOFP.ko.x - 0.1, ROOFY + 1.05, ROOFP.ko.z - 0.8), V(B4X + 20.8, ROOFY + 1.0, PZ + 55.2)];
    const act = [on, t < T.kolleg + 0.2, true]; let n = 0;
    noz.forEach((N, k) => { const tgt = V(B4X + (k - 1) * 9, 0, PZ + 31); const dx = tgt.x - N.x, dz = tgt.z - N.z, L = Math.hypot(dx, dz) * 0.85;
      for (let i = 0; i < 40; i++, n++) { const u = (i / 40 + t * 1.4) % 1; const ok = act[k]; _m4.compose(ok ? V(N.x + dx / Math.hypot(dx, dz) * L * u, N.y + 9 * u - 8.2 * u * u, N.z + dz / Math.hypot(dx, dz) * L * u) : V(0, -999, 0), _q, V(1 + u * 1.6, 1 + u * 1.6, 1 + u * 1.6)); SPRAY.setMatrixAt(n, _m4); } });
    SPRAY.instanceMatrix.needsUpdate = true; }
  // Kontrollraum: Hebel, Anzeige, Alarm
  { const u = smooth(T.schalt + 0.35, T.schalt + 0.6, t); LEVER.userData.arm.rotation.z = lerp(0.55, -0.55, u); LEVER.userData.lp.material = u > 0.5 ? NEON("#ff3020", 2.2) : NEON("#40ff60", 2);
    const g = smooth(T.uhr + 0.1, T.gerat + 0.6, t); GAUGE.userData.n.rotation.z = lerp(0.94, -2.55, ease.in(g)) + (g > 0.5 ? Math.sin(t * 50) * 0.05 : 0);
    const a = t > T.uhr + 0.2 && t < T.expl + 1; ALARM.visible = true; ALARM.children[1].material.opacity = a ? (Math.sin(t * 12) > 0 ? 1 : 0.2) : 0; alarmL.intensity = a ? 20 + Math.sin(t * 12) * 14 : 0; CTRL.userData.L.intensity = a ? 8 : 16; }
  // Heute
  Object.values(OVERI).forEach((m) => (m.visible = today)); WHEELM.color.set(today ? "#a8743a" : "#f2c21a");
  HELMB.visible = CARN.visible = t >= T.stirb - 0.1 && t < T.rad; HELMB.position.set(BED.x + 0.05, BED.y + 0.71, BED.z - 0.55); HELMB.rotation.set(-0.2, 0.4, 0.1); CARN.position.set(BED.x - 0.1, BED.y + 0.73, BED.z + 0.05); CARN.rotation.set(0, 0.7, 0);
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 30 });
const UG = UGY;
const PLT = V(B4X, 50, PZ);
// 1) Drohnenflug über das nächtliche Prypjat
shot(0, T.pl, (lt, t, d) => camSpline(lt, d, [V(80, 55, 90), V(40, 32, 42), V(35, 6, 12)], [V(0, 12, -60), V(0, 8, -40), V(BENCH.x - 2, 2.5, BENCH.z)], ease.io, 56, 50), { sun: [0, 0, 0], r: 60 });
// 2) Du auf der Bank vor der Wache
shot(T.pl, T.wache, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.6, 0.1, 3.4)), h.clone().add(V(1.0, 0.05, 2.6))], [h.clone().add(V(-0.5, -0.1, 0))], ease.sine, 48, 44); }, { sun: [BENCH.x, 0, BENCH.z], fill: 2.5, r: 10 });
// 3) Uhr am Turm (kurz nach eins)
shot(T.wache, T.stadt, (lt, t, d) => camSpline(lt, d, [V(CLOCK.position.x + 0.6, 12.4, CLOCK.position.z + 5.2), V(CLOCK.position.x + 0.2, 12.8, CLOCK.position.z + 3.6)], [CLOCK.position], ease.out, 40, 34), { sun: [WACHE.x, 0, WACHE.z], fill: 0 });
// 4) Die Stadt schläft – Kamera gleitet an den Plattenbauten vorbei
shot(T.stadt, T.akw, (lt, t, d) => camSpline(lt, d, [V(40, 18, 2), V(20, 15, 4)], [V(20, 12, -40), V(0, 10, -40)], ease.sine, 54, 54), { sun: [20, 0, -10], r: 50 });
// 5) Vom Dach aus: das Kraftwerk am Horizont
shot(T.akw, T.block, (lt, t, d) => camSpline(lt, d, [V(10, 29.5, 24), V(8, 30.5, 22)], [V(0, 30, PZ), V(4, 34, PZ)], ease.sine, 26, 22), { sun: [0, 0, 0], r: 40 });
// 6) BLOCK 4 – Froschperspektive
shot(T.block, T.kontroll, (lt, t, d) => camSpline(lt, d, [V(B4X + 24, 2, PZ + 112), V(B4X + 18, 2.5, PZ + 104)], [V(B4X, 55, PZ + 30)], ease.sine, 46, 42), { sun: [B4X, 0, PZ + 90], r: 60 });
// 7) Kontrollraum
shot(T.kontroll, T.schalt, (lt, t, d) => camSpline(lt, d, [V(5.5, UG + 3.4, 4.5), V(4.6, UG + 3.1, 3.8)], [V(-0.5, UG + 1.4, -3.5), V(0, UG + 1.5, -3.2)], ease.sine, 56, 52));
shot(T.schalt, T.ab, (lt, t, d) => { camSpline(lt, d, [V(1.15, UG + 1.75, -2.35), V(0.95, UG + 1.62, -2.55)], [V(0.6, UG + 1.16, -3.22)], ease.out, 40, 36); });
shot(T.ab, T.uhr, (lt, t, d) => { /*UG*/ const h = headW(OPS[1]); camSpline(lt, d, [h.clone().add(V(0.9, 0.0, 2.0)), h.clone().add(V(0.7, -0.05, 1.6))], [h.clone().add(V(0, -0.06, 0))], ease.sine, 44, 40); }, { fill: 0 });
// 8) 1:23 – Anzeige schießt in den roten Bereich
shot(T.uhr, T.gerat + 0.25, (lt, t, d) => { camSpline(lt, d, [V(4.75, UG + 3.0, -4.2), V(4.65, UG + 3.04, -4.65)], [V(4.6, UG + 3.05, -5.9)], ease.sine, 44, 40); if (t > T.gerat) shakeCam(t, 0.006); });
shot(T.gerat + 0.25, T.expl, (lt, t, d) => { camSpline(lt, d, [V(0.8, UG + 1.8, 2.6), V(0.5, UG + 1.75, 2.1)], [V(-1.6, UG + 1.4, -1.2)], ease.sine, 50, 46); shakeCam(t, 0.02); });
// 9) Explosion
shot(T.expl, T.deckel, (lt, t, d) => { camSpline(lt, d, [V(-40, 18, PZ + 300), V(-36, 18, PZ + 290)], [V(B4X, 50, PZ)], ease.sine, 40, 40); if (t > BOOM) shakeCam(t, 0.5 * Math.exp(-(t - BOOM) * 3) + 0.25 * Math.exp(-Math.max(0, t - BOOM2) * 3) * (t > BOOM2 ? 1 : 0)); }, { sun: [B4X, 30, PZ + 60], r: 80 });
// 10) Der Deckel fliegt – Froschperspektive, dann weit
shot(T.deckel, T.tausend, (lt, t, d) => { const k = LID.position; camSpline(lt, d, [V(B4X + 46, 3, PZ + 120), V(B4X + 42, 4, PZ + 114)], [k.clone(), k.clone()], ease.sine, 52, 50); shakeCam(t, 0.03); }, { sun: [B4X, 30, PZ + 60], r: 80 });
shot(T.tausend, T.staub, (lt, t, d) => camSpline(lt, d, [V(B4X + 230, 70, PZ + 160), V(B4X + 220, 76, PZ + 150)], [V(B4X + 2, 85, PZ), V(B4X + 4, 90, PZ)], ease.sine, 36, 36), { sun: [B4X, 30, PZ + 60], r: 80 });
// 11) Radioaktiver Staub steigt
shot(T.staub, T.wind, (lt, t, d) => camSpline(lt, d, [V(B4X + 150, 40, PZ + 200), V(B4X + 150, 150, PZ + 210)], [V(B4X, 80, PZ), V(B4X - 40, 260, PZ)], ease.sine, 54, 56), { sun: [B4X, 30, PZ + 60], r: 80 });
// 12) Der Wind trägt ihn nach Westen
shot(T.wind, T.alarm, (lt, t, d) => camSpline(lt, d, [V(260, 520, PZ + 520), V(220, 560, PZ + 480)], [V(-150, 250, PZ - 40), V(-260, 260, PZ - 40)], ease.sine, 50, 50), { sun: [0, 0, PZ], r: 80 });
// 13) Alarm in der Wache
shot(T.alarm, T.offz, (lt, t, d) => camSpline(lt, d, [V(WACHE.x + 9, 2.2, WACHE.z + 12), V(WACHE.x + 7, 2.0, WACHE.z + 10)], [V(WACHE.x + 1, 2.2, WACHE.z - 3)], ease.out, 50, 46), { sun: [WACHE.x, 0, WACHE.z], fill: 0, r: 16 });
// 14) Offizier: „Brand auf dem Dach!“ → alle rennen zum Wagen
shot(T.offz, T.los2, (lt, t, d) => { const h = headW(OFFZ); camSpline(lt, d, [h.clone().add(V(1.4, -0.05, 2.4)), h.clone().add(V(1.0, -0.08, 1.8))], [h.clone().add(V(0, -0.05, 0))], ease.out, 44, 40); shakeCam(t, 0.004); }, { sun: [WACHE.x, 0, WACHE.z], fill: 2, r: 14 });
shot(T.los2, T.fahrt, (lt, t, d) => camSpline(lt, d, [V(WACHE.x + 14, 5.5, WACHE.z + 7), V(WACHE.x + 13, 5, WACHE.z + 5)], [V(WACHE.x + 1, 1.2, WACHE.z - 2)], ease.sine, 50, 48), { sun: [WACHE.x, 0, WACHE.z], fill: 0, r: 16 });
// 15) Löschwagen rast aus dem Tor
shot(T.fahrt, T.ohne, (lt, t, d) => camSpline(lt, d, [V(WACHE.x + 3.2, 0.5, WACHE.z + 13), V(WACHE.x + 3.6, 0.6, WACHE.z + 12.5)], [V(WACHE.x, 2.0, WACHE.z - 2)], ease.sine, 56, 56), { sun: [WACHE.x, 0, WACHE.z], r: 16 });
// 16) Ankunft: keine Schutzanzüge
shot(T.ohne, T.niemand, (lt, t, d) => { const h = headW(PL).lerp(headW(KOLL), 0.5); camSpline(lt, d, [h.clone().add(V(0.9, 0.1, -4.6)), h.clone().add(V(0.6, 0.05, -3.8))], [h.clone().add(V(0, -0.2, 0))], ease.out, 46, 42); }, { sun: [B4X - 26, 0, PZ + 104], fill: 2.2, r: 14 });
// 17) Dosimeter am Anschlag
shot(T.niemand, T.blau, (lt, t, d) => { camSpline(lt, d, [DOSI.position.clone().add(V(0.55, 0.3, 0.8)), DOSI.position.clone().add(V(0.4, 0.22, 0.62))], [DOSI.position.clone()], ease.out, 40, 36); hand(t, 0.006); }, { sun: [B4X - 18, 0, PZ + 106], fill: 1.0, r: 10 });
// 18) Blaues Licht
shot(T.blau, T.dach, (lt, t, d) => camSpline(lt, d, [V(B4X - 18, 1.0, PZ + 124), V(B4X - 19, 1.3, PZ + 120)], [V(B4X, 110, PZ), V(B4X, 160, PZ)], ease.sine, 60, 60), { sun: [B4X - 20, 0, PZ + 112], fill: 0, r: 12 });
// 19) Dach: Brocken, Feuer, Schläuche (hohe Schräge)
shot(T.dach, T.heb, (lt, t, d) => camSpline(lt, d, [V(B4X + 16, ROOFY + 16, PZ + 74), V(B4X + 10, ROOFY + 13, PZ + 70)], [V(B4X + 2, ROOFY, PZ + 44), V(B4X + 1, ROOFY + 2, PZ + 42)], ease.sine, 52, 50), { sun: [B4X, ROOFY, PZ + 50], r: 30 });
// 20) Du hebst einen hoch
shot(T.heb, T.graphit, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.6, -0.2, 2.4)), h.clone().add(V(1.2, -0.25, 1.9))], [h.clone().add(V(0, -0.55, 0))], ease.sine, 50, 46); }, { sun: [B4X + 14, ROOFY, PZ + 44], fill: 2.2, r: 10 });
// 21) Graphit – Detail
shot(T.graphit, T.metall, (lt, t, d) => { camSpline(lt, d, [CHUNK.position.clone().add(V(0.8, 0.6, 1.9)), CHUNK.position.clone().add(V(0.65, 0.5, 1.6))], [CHUNK.position.clone()], ease.out, 46, 42); hand(t, 0.004); }, { sun: [B4X + 14, ROOFY, PZ + 44], fill: 3, r: 10 });
// 22) Metall im Mund
shot(T.metall, T.rot, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(0.5, 0.05, 1.7)), h.clone().add(V(0.35, 0.02, 1.35))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 44, 40); }, { sun: [B4X + 14, ROOFY, PZ + 44], fill: 2.4, r: 10 });
// 23) Haut wird rot, dir wird schlecht
shot(T.rot, T.losch, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(-1.6, 0.3, 2.0)), h.clone().add(V(-1.3, 0.1, 1.6))], [h.clone().add(V(0, -0.2, 0))], ease.sine, 46, 44); hand(t, 0.006); }, { sun: [B4X + 14, ROOFY, PZ + 44], fill: 2.4, r: 10 });
// 24) Stundenlang weiter löschen (Orbit)
shot(T.losch, T.kolleg, (lt, t, d) => camSpline(lt, d, [V(B4X + 1.5, ROOFY + 1.3, PZ + 57), V(B4X + 0.8, ROOFY + 1.4, PZ + 56)], [V(B4X - 4, ROOFY + 4, PZ + 40), V(B4X - 3.5, ROOFY + 5, PZ + 40)], ease.sine, 62, 60), { sun: [B4X + 2, ROOFY, PZ + 48], fill: 0, r: 20 });
// 25) Kollege bricht zusammen
shot(T.kolleg, T.trag, (lt, t, d) => camSpline(lt, d, [V(ROOFP.ko.x + 4.0, ROOFY + 1.5, ROOFP.ko.z + 3.0), V(ROOFP.ko.x + 3.2, ROOFY + 1.3, ROOFP.ko.z + 2.4)], [V(ROOFP.ko.x - 0.6, ROOFY + 0.8, ROOFP.ko.z)], ease.sine, 48, 46), { sun: [ROOFP.ko.x, ROOFY, ROOFP.ko.z], fill: 2, r: 10 });
// 26) Treppenhaus
shot(T.trag, T.morgen, (lt, t, d) => { camSpline(lt, d, [V(79.0, UG + 1.8, 4.6), V(79.1, UG + 2.0, 4.3)], [headW(PL).add(V(0.4, -0.3, 0))], ease.sine, 54, 50); hand(t, 0.01); });
// 27) Am Morgen: Kinder spielen – im Hintergrund die Rauchsäule
shot(T.morgen, T.warnt, (lt, t, d) => camSpline(lt, d, [V(6.5, 0.7, 21), V(5.5, 0.8, 19.5)], [V(2, 4, -60), V(1.5, 6, -60)], ease.sine, 54, 52), { sun: [2, 0, 12], r: 14 });
// 28) Niemand warnt sie – Kran nach oben
shot(T.warnt, T.busse, (lt, t, d) => camSpline(lt, d, [V(4, 3, 20), V(6, 14, 26)], [V(2.4, 0.5, 12.5), V(2.4, 4, 4)], ease.io, 50, 56), { sun: [2, 0, 12], r: 16 });
// 29) Busse kommen
shot(T.busse, T.fast, (lt, t, d) => camSpline(lt, d, [V(-44, 1.2, -4.5), V(-42, 1.4, -4.8)], [V(-20, 2, 2.6), V(-14, 2, 2.6)], ease.sine, 46, 44), { sun: [-30, 0, 2], r: 30 });
// 30) Fast 50.000 Menschen – Luftaufnahme
shot(T.fast, T.dreitage, (lt, t, d) => camSpline(lt, d, [V(-58, 26, 3), V(-52, 28, 3.5)], [V(0, 0, 3.5), V(6, 0, 3.5)], ease.sine, 50, 50), { sun: [-20, 0, 4], r: 50 });
// 31) Nur für drei Tage – Familie mit Koffer
shot(T.dreitage, T.nie, (lt, t, d) => { const h = headW(MOM); camSpline(lt, d, [h.clone().add(V(-1.4, -0.6, -3.0)), h.clone().add(V(-1.2, -0.5, -2.6))], [h.clone().add(V(0.6, -0.8, 0))], ease.sine, 50, 48); }, { sun: [-3, 0, 8], r: 12 });
// 32) Nie wieder zurück – Teddy auf der Straße, Busse fahren weg
shot(T.nie, T.kranken, (lt, t, d) => camSpline(lt, d, [V(5.6, 0.35, 6.6), V(5.3, 0.38, 6.4)], [V(-10, 1.2, 2.6)], ease.sine, 50, 48), { sun: [4, 0, 5], r: 14 });
// 33–35) Krankenhaus
shot(T.kranken, T.dunkel, (lt, t, d) => camSpline(lt, d, [V(42.9, UG + 2.9, 3.4), V(42.4, UG + 2.7, 3.0)], [V(40, UG + 0.8, -0.8)], ease.sine, 54, 50));
shot(T.dunkel, T.familie, (lt, t, d) => { /*UG*/ const h = headW(PL); camSpline(lt, d, [h.clone().add(V(0.25, 1.4, 0.9)), h.clone().add(V(0.18, 1.1, 0.7))], [h], ease.sine, 44, 40); });
shot(T.familie, T.stirb, (lt, t, d) => { const h = headW(WIFE); camSpline(lt, d, [V(39.2, UG + 1.55, -2.6), V(39.4, UG + 1.55, -2.2)], [h.clone().add(V(0, -0.1, 0))], ease.sine, 46, 42); });
shot(T.stirb, T.alt, (lt, t, d) => camSpline(lt, d, [V(42.8, UG + 2.9, 2.6), V(42.4, UG + 2.6, 2.2)], [V(40, UG + 0.7, -1.2)], ease.sine, 50, 46));
shot(T.alt, T.rad, (lt, t, d) => camSpline(lt, d, [V(41.0, UG + 1.45, -0.9), V(40.85, UG + 1.32, -1.1)], [V(40.05, UG + 0.85, -1.9)], ease.out, 44, 38));
// 36) Heute: Riesenrad (Froschperspektive)
shot(T.rad, T.leer, (lt, t, d) => camSpline(lt, d, [V(FW.x + 16, 1.4, FW.z + 24), V(FW.x + 12, 1.8, FW.z + 21)], [V(FW.x, 13, FW.z), V(FW.x, 15, FW.z)], ease.sine, 54, 52), { sun: [FW.x, 0, FW.z], r: 30 });
// 37) Leere, überwucherte Straße (Drohne rückwärts)
shot(T.leer, T.zone, (lt, t, d) => camSpline(lt, d, [V(-30, 5, 0), V(-10, 8, 0)], [V(-80, 4, 0), V(-70, 3, 0)], ease.sine, 54, 54), { sun: [-40, 0, 0], r: 40 });
// 38) Wölfe auf der Straße
shot(T.zone, T.wild, (lt, t, d) => camSpline(lt, d, [V(-14, 0.6, 3.6), V(-14.5, 0.7, 4.2)], [V(-6, 0.8, 3.2)], ease.sine, 50, 46), { sun: [-8, 0, 3], r: 14 });
// 39) Wildpferde und ein Bär
shot(T.wild, T.keine, (lt, t, d) => camSpline(lt, d, [V(12, 1.8, 58), V(10, 1.8, 55)], [V(9, 2.2, 39)], ease.sine, 46, 44), { sun: [9, 0, 39], r: 20 });
// 40) Keine Menschen – Luftaufnahme, Sarkophag am Horizont
shot(T.keine, T.frage, (lt, t, d) => camSpline(lt, d, [V(70, 60, 70), V(64, 66, 62)], [V(10, 10, -60), V(10, 20, -120)], ease.sine, 48, 46), { sun: [0, 0, -20], r: 80 });
// 41) Frage an die Zuschauer: du auf dem Dach, blaues Licht im Rücken
shot(T.frage, DURATION + 1, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(0.9, -0.3, 3.4)), h.clone().add(V(0.5, -0.35, 2.4))], [h.clone().add(V(-0.2, 0.45, 0))], ease.out, 50, 46); }, { sun: [B4X + 10, ROOFY, PZ + 50], fill: 2.6, r: 10 });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.08; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.42;
  cast(t); fx(t);
  const ug = s.f.toString().includes("UG"); const night = NIGHT(t), today = TODAY(t);
  skyU.day.value = night ? 0 : 1; skyU.fire.value = night && t >= BOOM ? 1 : 0;
  const fc = night ? FOG_N : FOG_D; ZONE.fog.color.copy(fc); skyU.fogC.value.copy(fc); ZONE.fog.density = night ? 0.0016 : today ? 0.0024 : 0.002;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r);
  if (ug) { sun.intensity = 0.0; hemi.intensity = 0.35; ZONE.environmentIntensity = 0.15; hemi.color.set("#ffffff"); }
  else if (night) { sun.intensity = 0.55; sun.color.set("#9fb0e0"); hemi.intensity = 0.55; hemi.color.set("#5a6a96"); hemi.groundColor.set("#0a0c10"); ZONE.environmentIntensity = 0.12; }
  else { sun.intensity = today ? 1.1 : 1.5; sun.color.set(today ? "#eef0f0" : "#fff0dc"); hemi.intensity = 1.0; hemi.color.set("#dfe6ee"); hemi.groundColor.set("#4a5040"); ZONE.environmentIntensity = 0.35; }
  ZONE.updateMatrixWorld(true);
  s.f(lt, t, d);
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(BOOM, 0.45, 0.85, "#fff2d0"); fl(BOOM2, 0.35, 0.6, "#ffd8a0");
  if (t > BOOM && t < BOOM + 0.4) g.rgb.value = 0.8 * (1 - (t - BOOM) / 0.4);
  if (IN(T.uhr, T.expl, t)) { g.rgb.value = Math.max(g.rgb.value, 0.15 + (Math.sin(t * 12) > 0 ? 0.1 : 0)); }
  if (IN(T.metall, T.losch, t)) { g.heat.value = 0.6; g.vig.value = 0.6; }
  if (IN(T.kranken, T.rad, t)) { g.sat.value = 0.7; g.vig.value = 0.55; }
  if (today) { g.sat.value = 0.72; g.vig.value = 0.45; }
  camera.near = 0.05; camera.far = 6000; camera.updateProjectionMatrix();
  bloom.strength = night ? 0.45 : 0.25; bloom.threshold = 0.9;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
