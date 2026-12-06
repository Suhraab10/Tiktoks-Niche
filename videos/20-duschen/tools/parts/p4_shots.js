// ===== Video 20: Szenenablauf, Kamera (Ich-Perspektive), Rendern =====
let BLACK = 0, WHITE = 0;
const SCN = () => [[T.s1, "bet"], [T.s2, "shower"], [T.m1, "mirror"], [T.s5, "momdoor"], [T.s6, "feet"], [T.s9, "arms"], [T.s10, "mirror2"], [T.s12, "party"], [1e9, "pool"]];
function sceneAt(t) { const L = SCN(); for (let i = 0; i < L.length; i++) if (t < L[i][0]) return { n: L[i][1], a: i ? L[i - 1][0] : 0, b: L[i][0] }; }
function kf(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => lerp(v, B[k], u)); }
const E = 1.65;
function camFor(s, t) {
  switch (s.n) {
    case "bet": return kf([[0, 0, E, 0.9, 0.0, -0.08, 58], [T.k1 + 2.2, 0, E, 0.6, 0.05, -0.12, 56], [s.b, 0, E, 0.5, 0.0, -0.18, 56]], t);
    case "shower": return kf([[s.a, -0.3, E, 0.9, 0.6, -0.15, 62], [T.zu + 0.8, -0.2, E, 0.7, 0.62, -0.15, 62], [s.b, -0.3, E, 0.6, 0.2, -0.1, 62]], t);
    case "mirror": return kf([[s.a, -0.6, E, -0.55, 0, -0.06, 50], [T.s4, -0.6, E, -0.62, 0, -0.04, 46], [s.b, -0.6, E, -0.68, 0, -0.02, 42]], t);
    case "momdoor": return kf([[s.a, -0.2, E, 0.8, 0.4, -0.02, 58], [s.b, -0.2, E, 0.8, 0.46, 0.0, 52]], t);
    case "feet": return kf([[s.a, 0, E, 0.58, 0, -1.3, 64], [T.k2 - 0.4, 0, E, 0.58, 0.05, -1.25, 64], [T.k2 + 0.3, 0, E, 0.3, 0.1, -0.08, 60], [s.b, 0, E, 0.4, 0.1, -0.06, 60]], t);
    case "arms": return kf([[s.a, 0, E, 0.6, 0, -0.4, 60], [T.s8, 0, E, 0.6, 0.05, -0.45, 56], [s.b, 0, E, 0.6, 0.0, -0.45, 52]], t);
    case "mirror2": return kf([[s.a, -0.6, E, -0.6, 0, -0.04, 46], [s.b, -0.6, E, -0.7, 0, -0.02, 40]], t);
    case "party": return kf([[s.a, 0, E, 4.0, 0, -0.08, 62], [T.still - 0.3, 0, E, 1.4, 0, -0.1, 62], [T.g1, 0, E, 1.0, 0.18, -0.04, 58], [T.k3 + 0.2, 0, E, 0.95, -0.35, -0.02, 58], [T.s11 + 0.4, 0, E, 0.8, 0.3, -0.08, 64], [s.b, 0, E, 0.7, 0.0, -0.1, 64]], t);
    case "pool": {
      if (t < T.spring + 0.3) return kf([[s.a, 0, E, 0.7, 0, -0.15, 64], [T.spring + 0.3, 0, E, -2.2, 0, -0.3, 66]], t);
      if (t < T.raus + 0.3) { const u = clamp((t - T.spring - 0.3) / 0.5); const y = u < 1 ? E + 0.6 * u - 3.15 * u * u : -0.9 - 0.15 * Math.sin((t - T.spring - 0.8) * 2); return [0, 0, y, lerp(-2.2, -5.5, eout(u)), 0, lerp(-0.3, -0.6, u), 70]; }
      return kf([[T.raus + 0.3, 0, -0.9, -5.5, 0, 0.4, 70], [T.raus + 0.7, 0, 0.0, -5.5, 0.6, 0.05, 66], [T.raus + 1.6, 0, 0.0, -5.5, -0.7, 0.05, 66], [T.k4 - 0.2, 0, 0.0, -5.5, 1.6, 0.15, 62], [T.k4 + 0.4, 0, 0.0, -5.4, 2.87, 0.38, 60], [s.b, 0, 0.0, -5.4, 2.87, 0.36, 58]], t); }
  }
}
const SETOF = { bet: "ROOM", momdoor: "ROOM", feet: "ROOM", arms: "ROOM", shower: "BATH", mirror: "BATH", mirror2: "BATH", party: "ROOF", pool: "ROOF" };
function setupCamera(t, s) {
  const [, x, y, z, yaw, pitch, fov] = camFor(s, t), set = SETS[SETOF[s.n]];
  const walk = (s.n === "party" && t < T.still) || (s.n === "pool" && t < T.spring + 0.3) ? 1 : 0, bob = walk * Math.sin(t * 9) * 0.04;
  CAM.position.set(set.position.x + x, y + bob + Math.sin(t * 1.3) * 0.004, set.position.z + z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch, -yaw, Math.sin(t * 0.45) * 0.008 + walk * Math.sin(t * 4.5) * 0.01);
}
// ---------- Szene pro Zeitpunkt ----------
const _col = new THREE.Color();
const GREASE = BOX(0.33, 0.11, 0.33, MAT("#3a2410", { roughness: 0.08, metalness: 0.55, emissive: "#2a1a08", emissiveIntensity: 0.2 }), 0, 0.185, 0, ME.head); GREASE.visible = false;
function lightsFor(s) {
  SC.background = null; SKY.visible = STARS.visible = true; SC.fog = FOG; R3.toneMappingExposure = 1.15; SUNL.intensity = 0; HEMI.intensity = 0.6;
  if (s.n === "party" || s.n === "pool") { skyU.top.value.set("#0b1433"); skyU.hor.value.set("#6a4a8a"); FOG.color.set("#2a2450"); FOG.near = 120; FOG.far = 1600; HEMI.color.set("#8a9aff"); HEMI.groundColor.set("#3a2a40"); HEMI.intensity = 1.0;
    SUNL.intensity = 0.8; SUNL.color.set("#b8c4ff"); SUNL.position.set(CAM.position.x + 20, 40, CAM.position.z + 10); SUNL.target.position.set(CAM.position.x, 0, CAM.position.z - 10); R3.toneMappingExposure = 1.3;
    if (CAM.position.y < -0.25) { SC.fog = UFOG; SC.background = _col.set("#2a5a3a"); SKY.visible = STARS.visible = false; } return; }
  STARS.visible = false; skyU.top.value.set("#6aa8f0"); skyU.hor.value.set("#fff3e2"); FOG.color.set("#e8eef4"); FOG.near = 200; FOG.far = 1500; HEMI.color.set("#f4f0ff"); HEMI.groundColor.set("#8a7a6a"); HEMI.intensity = 0.95;
  SUNL.intensity = 1.6; SUNL.color.set("#fff0d8"); SUNL.position.set(ROOM.position.x - 10, 12, -14); SUNL.target.position.set(ROOM.position.x, 0, 0); R3.toneMappingExposure = 1.15;
  if (SETOF[s.n] === "BATH") { SKY.visible = false; SC.background = _col.set("#dfe8ec"); SUNL.intensity = 0; HEMI.intensity = 1.1; }
}
function placeP(p, x, z, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.rotation.x = 0; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function holdNose(p) { p.arms[1].rotation.x = -2.75; p.arms[1].rotation.z = -0.4; p.head.rotation.x = -0.15; }
function updateScene(t, s) {
  showSet(SETOF[s.n]); lightsFor(s); HANDS.visible = false; FLIES.forEach((f) => (f.visible = false)); fumes(t, []);
  const cx = CAM.position.x, cz = CAM.position.z;
  // --- Zimmer ---
  if (SETS.ROOM.visible) { MURR.g.visible = MOM.g.visible = MEBODY.g.visible = false; const R = ROOM.position.x;
    if (s.n === "bet") { placeP(MURR, 0.3, -1.3, "stand", t); face(MURR, 0, 0.9); MURR.mouth.scale.y = talkM(t, T.k1, T.s1, 2.5) * (t < T.k1 ? 1.8 : 1); MURR.arms[1].rotation.x = t > T.k1 + 1.4 ? -1.35 : 0; MURR.head.rotation.x = Math.sin(t * 8) * 0.05;
      HANDS.visible = t > T.k1 + 1.6; HAND[0].g.visible = false; HAND[1].g.visible = true; const u = ramp(t, T.k1 + 1.6, T.k1 + 2.4); HAND[1].g.position.set(0.07, -0.22 + u * 0.06, -0.45 - u * 0.25); HAND[1].g.rotation.set(0, 0.2, -1.4 * u + Math.sin(t * 14) * 0.08 * u); }
    if (s.n === "momdoor") { placeP(MOM, 1.7, -2.6, "stand", t); face(MOM, -0.2, 0.8); holdNose(MOM); MOM.mouth.scale.y = talkM(t, T.m1, T.s5, 2.5); MOM.g.rotation.x = -0.12; MOM.arms[0].rotation.x = -0.8;
      fumes(t, [[R - 0.2, 0.6, 0.3, 0.5, 1.4]]); flies(t, V3(cx + Math.sin(t) * 0.2, CAM.position.y - 0.1, cz - 0.8), 2, 0.4); }
    if (s.n === "feet") { placeP(MEBODY, 0, 0.75, "stand", t); MEBODY.g.rotation.y = Math.PI; MEBODY.arms.forEach((a) => (a.rotation.x = 0)); MEBODY.g.position.y = 0;
      fumes(t, [[R, 0.05, 0.38, ramp(t, s.a, T.kaese) * 0.9 + 0.2, 0.5]], "#e8d84a");
      if (t > T.k2 - 1.0) { placeP(MURR, 0.25, -0.5 - ramp(t, T.k2, T.k2 + 1.2) * 0.8, t > T.k2 && t < T.k2 + 1.2 ? "walk" : "stand", t); face(MURR, 0, 0.3); holdNose(MURR); MURR.g.rotation.x = -0.15; MURR.mouth.scale.y = talkM(t, T.k2, T.s6, 3); }
      flies(t, V3(R, 0.25, 0.38), 3, 0.3); }
    if (s.n === "arms") { HANDS.visible = true; HAND.forEach((h, k) => { h.g.visible = true; const sc = t > T.s8 ? ramp(t, T.s8, T.s8 + 0.4) : 0, ph = Math.sin(t * 16 + k * 3);
        h.g.position.set((k ? 1 : -1) * (0.085 - sc * 0.03), -0.17 + (k ? sc * 0.03 : 0), -0.5 + (k ? ph * 0.04 * sc : 0)); h.g.rotation.set(0.15, (k ? -1 : 1) * (0.35 + sc * 0.4), (k ? 1 : -1) * 0.2);
        h.cr.forEach((b, i) => (b.visible = i / 6 < ramp(t, T.krust - 0.2, T.krust + 1.6))); h.fg.forEach((b, i) => (b.visible = i / 5 < ramp(t, T.pilz - 0.1, T.pilz + 1.0))); });
      fumes(t, [[cx, CAM.position.y - 0.9, cz - 0.6, 0.35, 0.7]]); flies(t, V3(cx, CAM.position.y - 0.25, cz - 0.42), t > T.s8 ? 5 : 2, 0.3); }
  }
  // --- Bad ---
  if (SETS.BATH.visible) { const d = BATH.userData.door; d.rotation.y = s.n === "shower" ? -1.3 * (1 - ramp(t, T.zu - 0.1, T.zu + 0.5)) : 0;
    ME.g.visible = s.n !== "shower"; GREASE.visible = false; dirtLevel(ME, 0, 0); ME.mouth.scale.y = 1; ME.eyes.forEach((e) => (e.scale.y = 1));
    if (s.n === "shower") { HANDS.visible = t > T.zu - 0.7 && t < T.zu + 0.7; HAND[0].g.visible = false; HAND[1].g.visible = true; const u = Math.sin(clamp((t - T.zu + 0.7) / 1.4) * Math.PI); HAND[1].g.position.set(0.15 + u * 0.05, -0.25 + u * 0.1, -0.38 - u * 0.3); HAND[1].g.rotation.set(0, -0.2, -1.2); }
    if (s.n === "mirror" || s.n === "mirror2") { posePerson(ME, t, "stand"); ME.g.position.set(-0.6, 0, -2.3 - (-0.55 - (CAM.position.z - BATH.position.z)) * 0); ME.g.rotation.set(0, Math.sin(t * 0.4) * 0.05, 0);
      ME.g.position.z = -1.5 - (CAM.position.z - BATH.position.z + 1.5) - 0.15; const B = BATH.position.x;
      if (s.n === "mirror") { const sniff = t > T.s2 + 0.6 && t < T.s3 + 0.8; if (sniff) { ME.arms[1].rotation.x = -2.8; ME.arms[1].rotation.z = 0.4; ME.head.rotation.set(0.25, 0.6, 0); }
        const bac = ramp(t, T.bak - 0.6, T.bak + 0.8); fumes(t, [[B - 0.45, 1.25, ME.g.position.z, 0.15 + bac * 0.5, 0.35]], "#b8f04a");
        if (t > T.s4) { GREASE.visible = true; ME.arms[0].rotation.x = t < T.s4 + 2.5 ? -2.9 + Math.sin(t * 14) * 0.15 : 0; ME.mouth.scale.y = 0.6; } }
      else { dirtLevel(ME, 1, 1); GREASE.visible = true; ME.mouth.scale.y = 3.5; ME.arms[0].rotation.x = ME.arms[1].rotation.x = -2.6 + Math.sin(t * 6) * 0.2; ME.arms[0].rotation.z = -0.3; ME.arms[1].rotation.z = 0.3;
        fumes(t, [[B - 0.6, 1.0, ME.g.position.z, 1.0, 0.8]]); flies(t, V3(B - 0.6, 1.75, ME.g.position.z), 6, 0.35); } }
  }
  // --- Party + Pool ---
  if (SETS.ROOF.visible) { const still = ramp(t, T.still, T.still + 0.4), away = ramp(t, T.s11, T.s12 + 0.5), out = ramp(t, T.raus, T.raus + 2.2);
    CROWD.forEach((p, i) => { const sw = p.mode === "swim"; let mode = still > 0.5 && !sw ? "stand" : p.mode;
      if (!p.home) p.home = p.g.position.clone(); let x = p.home.x, z = p.home.z;
      if (still > 0.5 && !sw) { face(p, cx, cz); }
      if (away > 0 && !sw) { const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz) || 1; x += dx / d * away * 2.5; z += dz / d * away * 2.5; mode = away < 1 && t < T.s12 + 0.5 ? "walk" : "stand"; }
      if (out > 0 && sw) { const side = x > 0 ? 1 : -1; x = lerp(p.home.x, side * 4.9, out); mode = out < 0.7 ? "swim" : "stand"; }
      posePerson(p, t, mode); if (sw && out > 0.7) p.g.position.y = 0;
      p.g.position.x = x; p.g.position.z = z; if (out > 0.7 && sw) face(p, cx, cz);
      if (still > 0.5 && !sw) { holdNose(p); p.mouth.scale.y = 2; if (i % 9 === 4 && t > T.wuerg) { p.g.rotation.x = 0.7; p.arms[1].rotation.x = -0.6; } } else p.mouth.scale.y = p.mode === "dance" ? 2 + Math.sin(t * 8 + p.i) : 1; });
    LASERS.forEach((l, k) => { l.rotation.z = Math.sin(t * 0.8 + k * 1.3) * 0.6; l.rotation.x = -0.3 + Math.cos(t * 0.6 + k) * 0.3; l.visible = still < 0.5; });
    ROOF.userData.fl.rotation.y = t * 0.2;
    // Wasser wird trüb
    const murk = ramp(t, T.raus, T.k4); POOLW.material.color.set(_col.set("#2fd2e6").lerp(new THREE.Color("#7a8a3a"), murk)); POOLW.material.emissive.set(_col.set("#18a8c8").lerp(new THREE.Color("#3a4a10"), murk)); POOLLIGHT.color.set(_col.set("#3ad6ff").lerp(new THREE.Color("#a0b040"), murk));
    // Mädchen + Murat
    GIRL.g.visible = s.n === "party" && t > T.still - 0.5; MURP.g.visible = true;
    if (GIRL.g.visible) { placeP(GIRL, 0.35, -0.6 - away * 1.6, away > 0 && away < 1 ? "walk" : "stand", t); face(GIRL, cx, cz); holdNose(GIRL); GIRL.mouth.scale.y = talkM(t, T.g1, T.k3, 3); GIRL.g.rotation.x = -0.12; }
    if (s.n === "party") { placeP(MURP, -0.6, -0.7 - away * 1.8, away > 0 && away < 1 ? "walk" : "stand", t); face(MURP, cx, cz); if (still > 0.5) holdNose(MURP); MURP.mouth.scale.y = talkM(t, T.k3, T.s11, 3); }
    else { placeP(MURP, 0.7, -2.85, "stand", t); face(MURP, cx, cz); holdNose(MURP); MURP.g.rotation.x = 0.35; MURP.mouth.scale.y = talkM(t, T.k4, T.s13, 2.5); }
    if (s.n === "party") { fumes(t, [[cx, 0.0, cz - 2.2, 0.35, 1.0]]); flies(t, V3(cx, CAM.position.y - 0.35, cz - 1.3), 4, 0.35); }
    if (s.n === "pool" && t > T.raus) fumes(t, [[cx, -0.2, cz - 2.2, 0.4, 1.0]], "#a0b040");
  }
}
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0;
  const s = sceneAt(t); setupCamera(t, s); updateScene(t, s); CAM.updateMatrixWorld(true);
  const src = render3D(); const under = CAM.position.y < -0.25 && SETS.ROOF.visible;
  const stink = s.n === "party" ? 0.16 : s.n === "arms" || s.n === "mirror2" ? 0.1 : 0;
  composite(src, { tint: under ? "rgba(80,160,60,0.35)" : stink ? `rgba(150,220,60,${stink})` : undefined, vig: under ? 0.6 : 0.3, soft: under ? 0.5 : 0, blur: under ? 6 : 9 });
  screen();
  for (const c of [[T.s1, 0.3], [T.s2, 0.25], [T.m1, 0.25], [T.s5, 0.25], [T.s6, 0.25], [T.s9, 0.25], [T.s10, 0.3]]) if (t > c[0] - c[1] && t < c[0] + c[1]) BLACK = Math.max(BLACK, 1 - Math.abs(t - c[0]) / c[1]);
  if (t > T.spring + 0.75 && t < T.spring + 1.1) WHITE = 0.6 * (1 - (t - T.spring - 0.75) / 0.35);
  if (t > T.s13 + 0.4) BLACK = Math.max(BLACK, 0.55 * ramp(t, T.s13 + 0.4, T.s13 + 1.0));
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
