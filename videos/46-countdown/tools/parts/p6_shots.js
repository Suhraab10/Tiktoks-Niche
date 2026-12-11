// =====================================================================
// Video 46 „Countdown“ – Figuren, Countdown-Anzeigen, Kamera, Rendern (reine Funktion von t)
// =====================================================================
const talkIn = (t, a, b, k = 0) => (t >= a && t < b ? 0.15 + Math.abs(Math.sin(t * 15 + k + Math.sin(t * 7) * 2)) * 0.45 : 0);
const talkWho = (t, who) => { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); return w ? 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45 : 0; };
const ALL = [...blocks.filter((c) => c !== LADY)];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; c.tf = null; c.tOff = c.tOff0 || 0; return c; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
const seatY = (c, seat) => seat - 0.84 * c.sc;
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const chestW = (c) => { c.root.updateMatrixWorld(true); return c.root.localToWorld(V(0, 1.6, 0.2)); };
const IN = (a, b, t) => t >= a && t < b;
const face = (c, x, z) => (c.root.rotation.y = Math.atan2(x - c.root.position.x, z - c.root.position.z));
const handMouth = (c) => { c.arms[1].rotation.set(-2.55, 0, 0.55); c.neck.rotation.x = 0.1; };
const cry = (c, t, k = 1) => { c.expr = "fear"; c.closed = 0.55; c.neck.rotation.x = 0.25; c.root.position.y += Math.sin(t * 9) * 0.006 * k; };
function tears(c, t, n = 2) { TEARS.slice(0, n).forEach((d, i) => { c.mouth.parent.add(d); d.visible = true; const ph = (t * 0.8 + i * 0.5) % 1; d.position.set(i % 2 ? 0.17 : -0.17, -0.02 - ph * 0.3, 0.42 - ph * 0.04); }); }
const UG = -200;
// ---------- Lebenszeiten (Sekunden) ----------
const HS = 3600, M31 = 31 * YS + 41 * DS + 7 * HS + 12 * 60 + 5, MAM0 = 31 * YS + 41 * DS + 7 * HS + 40 * 60;
const UPT = 39.6, UPE = 43.3;   // Zeit fließt rüber
const logl = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
function mikaSec(t) {
  if (t < T.mika) return Math.floor(t * 11) % 4 === 0 ? `${p2(hash(Math.floor(t * 11)) * 99)}:${p2(hash(Math.floor(t * 11) + 7) * 59)}:??` : "??:??:??";
  if (t < T.morg) return 211 * DS + 14 * HS + 300 - t;
  if (t < T.drei) return 14 * HS + 2 - (t - T.morg);
  if (t < T.wach) return 9 * HS + 760 - (t - T.seitd);
  if (t < T.spur) return lerp(29 * 60, 75, clamp((t - T.wach) / (T.spur - T.wach)));
  if (t < UPT) return lerp(75, 6, clamp((t - T.spur) / (UPT - T.spur)));
  if (t < UPE) return logl(6, M31, ease.io(clamp((t - UPT) / (UPE - UPT))));
  return M31 - (t - UPE);
}
function mamaSec(t) {
  if (t < UPT) return MAM0 - t;
  if (t < UPE) { const u = ease.io(clamp((t - UPT) / (UPE - UPT))); return u > 0.995 ? 0 : logl(MAM0 - UPT, 1, u); }
  return 0;
}
// Rückblende: Mama 57 J → 44 J, Kind 9 s → 13 J
const kidSec = (t) => (t < T.fest + 0.15 ? 9.4 - (t - T.drei) * 2.6 : logl(3, 13 * YS + 2 * DS + 3 * HS, ease.out(clamp((t - T.fest - 0.15) / 0.55))));
const mamaOld = (t) => (t < T.fest + 0.15 ? 57 * YS + 99 * DS + 5 * HS - t : logl(57 * YS, 44 * YS + 97 * DS + 5 * HS, ease.out(clamp((t - T.fest - 0.15) / 0.55))));
// ---------- Straße: Passanten auf vier Spuren ----------
const LANES = [[0.6, 1], [3.4, -1], [12.7, 1], [14.6, -1]];
function walkers(t, keep = () => true, sp = 1.15) {
  EXTRA.forEach((c, i) => { const [z, dir] = LANES[i % 4]; const x0 = -27 + Math.floor(i / 4) * 9.2 + (i % 4) * 2.6; const x = ((x0 + dir * sp * t + 30) % 74 + 74) % 74 - 30;
    if (!keep(x, z, i)) return; at(c, x, 0, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2); walkPose(c, t * 6.5 + i, 0.85, 0.85); c.expr = i % 3 ? "smile" : "neutral"; c.tf = (q) => ELIFE[i] - q;
    if (i % 5 === 2) POSE.phoneLook(c, t); });
}
// ---------- Besetzung ----------
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; c.tf = null; (c.brows2 || []).forEach((m) => (m.visible = false)); });
  BREAD.visible = false; BOUQ.forEach((b) => (b.visible = false)); TEARS.forEach((d) => { d.visible = false; d.parent && d.parent.remove(d); }); FLOW.forEach((s) => (s.visible = false)); AURA.forEach((a) => (a.visible = false));
  // 1) Stadt bei Sonnenuntergang, Mika läuft (Spur z = 2.0)
  if (t < T.bak) { walkers(t, (x, z) => !(z < 4 && Math.abs(x - (-3 + 1.15 * t)) < 2.2));
    const m = at(MIKA, -3 + 1.15 * t, 0, 2.0, Math.PI / 2); walkPose(m, t * 6.5, 0.85, 0.85); m.expr = "neutral"; m.tf = mikaSec;
    if (IN(T.alle + 0.3, T.bak, t)) { m.neck.rotation.x = -0.45 * smooth(T.alle + 0.3, T.alle + 0.7, t); m.expr = "squint"; } }
  // 2) Bäcker lacht
  if (IN(T.bak - 0.1, T.krug, t)) { const b = at(BAKER, -1.6, 0, 15.75, Math.PI); POSE.laugh(b, t); b.tf = (q) => 54 * YS + 112 * DS + 30011 - q; BREAD.visible = true; b.arms[0].rotation.set(-1.2, 0, 0.3); const p = handW(b, 0); BREAD.position.set(p.x, p.y + 0.12, p.z - 0.05);
    walkers(t, (x, z) => z > 10 && Math.abs(x + 1.6) > 1.6); }
  // 3) Frau Krüger auf der Bank, Leute bringen Blumen
  if (IN(T.krug - 0.1, T.mika, t)) { const k = sitAt(KRUEG, BENCH.x, seatY(KRUEG, 0.53), BENCH.z + 0.05, 0); k.tf = (q) => 3 * HS + 12 * 60 + 44 - q; k.expr = t > T.blum + 0.9 ? "smile" : "neutral"; k.arms.forEach((a) => a.rotation.set(-0.5, 0, 0)); k.neck.rotation.x = 0.1;
    if (t > T.blum + 1.1) { k.arms.forEach((a, i) => a.rotation.set(-1.25, 0, i ? 0.3 : -0.3)); BOUQ[3].visible = true; const h = handW(k, 1); BOUQ[3].position.set(h.x - 0.12, h.y - 0.1, h.z + 0.05); BOUQ[3].rotation.set(0.5, 0, 0); }
    [[-1.05, 3.05], [0.05, 3.3], [1.15, 3.0]].forEach(([dx, z], i) => { const c = EXTRA[i * 3 + 1]; const a = V(BENCH.x + dx + (i - 1) * 5, 0, z + 1.6), b = V(BENCH.x + dx, 0, z);
      walkTo(c, a, b, T.krug - 0.6 + i * 0.25, T.blum + 0.8 + i * 0.15, t, 6.5); if (t > T.blum + 0.8 + i * 0.15) face(c, BENCH.x, BENCH.z); c.expr = "smile"; c.tf = (q) => ELIFE[i * 3 + 1] - q;
      if (!(t > T.blum + 1.1 && i === 1)) { BOUQ[i].visible = true; c.arms[1].rotation.set(t > T.blum + 0.7 ? -1.3 : -0.5, 0, -0.1); const h = handW(c, 1); BOUQ[i].position.set(h.x, h.y - 0.05, h.z); BOUQ[i].rotation.set(0.3, 0, 0); } });
    walkers(t, (x, z, i) => i % 3 !== 1 && (z > 10 || Math.abs(x - BENCH.x) > 6)); }
  // 4) Küche: Mama und Mika
  if (IN(T.mika - 0.1, T.morg, t)) { const m = sitAt(MIKA, 120.95, UG + seatY(MIKA, 0.48), 0.2, -Math.PI / 2); m.tf = mikaSec; m.expr = "smile"; m.arms.forEach((a) => a.rotation.set(-1.0, 0, 0)); m.neck.rotation.y = -0.35;
    const a = at(MAMA, 119.75, UG, -0.78, 0); face(a, 120.95, 0.2); a.tf = mamaSec; a.expr = "smile"; a.talk = talkWho(t, "M"); a.arms[0].rotation.set(-1.15, 0, -0.1);
    if (t > T.oben) { const u = smooth(T.oben, T.oben + 0.3, t); a.neck.rotation.x = -0.5 * u; a.expr = "neutral"; }
    if (t > T.weg) { const u = smooth(T.weg, T.weg + 0.35, t); a.neck.rotation.x = lerp(-0.5, 0.3, u); a.neck.rotation.y = 0.9 * u; a.expr = "fear"; a.closed = 0.35 * u; a.arms[0].rotation.set(-0.3, 0, 0); } }
  // 5) Morgen: alle starren Mika an, Jonas flüstert
  if (IN(T.morg - 0.1, T.renne, t)) { const mx = Math.min(4 + 1.1 * (t - T.morg), 6.0); const m = at(MIKA, mx, 0, 2.0, Math.PI / 2); if (mx < 6) walkPose(m, t * 6.5, 0.8, 0.8); m.tf = mikaSec; m.expr = t > T.jE ? "shock" : "fear";
    if (t > T.jonas) m.neck.rotation.y = -0.5;
    [[9.6, 0.6], [11.0, 2.9], [8.6, 3.7], [12.4, 1.2], [13.2, 3.4], [10.2, 4.6], [7.2, 0.3], [14.2, 2.2]].forEach(([x, z], i) => { const c = at(EXTRA[i + 8], x, 0, z, 0); face(c, mx, 2.0); c.tf = (q) => ELIFE[i + 8] - q;
      c.expr = i % 2 ? "shock" : "fear"; c.neck.rotation.x = -0.12; if (i % 3 === 0) handMouth(c); if (i % 3 === 1) c.arms[1].rotation.set(-2.2, 0, -0.15); });
    const j = at(JONAS, mx + 1.15, 0, 1.25, 0); face(j, mx, 2.0); j.tf = (q) => 61 * YS + 13 * DS + 7000 - q; j.expr = t > T.jonas ? "fear" : "neutral"; j.talk = talkWho(t, "J") * 0.5; if (IN(T.jonas, T.jE + 0.4, t)) handMouth(j);
    if (t > T.jE) { m.neck.rotation.set(-0.15, 0, 0); m.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? -0.3 : 0.3)); } }
  // 6) Mika rennt nach Hause
  if (IN(T.renne - 0.1, T.weint, t)) { const m = at(MIKA, 6 - 6.5 * (t - T.renne), 0, 13.6, -Math.PI / 2); walkPose(m, t * 13, 1.3, 1.4); m.root.rotation.x = 0.18; m.expr = "fear"; m.tf = mikaSec; }
  // 7) Mama weint in der Küche, Rückblende, „Nein!“
  if (IN(T.weint - 0.1, T.drei, t) || IN(T.seitd - 0.1, T.wach, t)) {
    const a = at(MAMA, 119.6, UG, 0.75, Math.PI / 2 + 0.15); a.tf = mamaSec; cry(a, t); a.talk = talkWho(t, "M"); a.arms.forEach((q, i) => q.rotation.set(-0.7, 0, i ? 0.2 : -0.2)); tears(a, t);
    const m = at(MIKA, 120.85, UG, 0.95, -Math.PI / 2 - 0.1); m.tf = mikaSec; m.expr = "fear";
    if (t > T.rest) { const u = smooth(T.rest, T.rest + 0.5, t); a.arms.forEach((q, i) => q.rotation.set(-1.4 * u - 0.3, 0, i ? 0.35 : -0.35)); a.closed = 0.2; }
    if (t > T.nein - 0.05) { const u = smooth(T.nein, T.nein + 0.35, t); m.root.position.x += 0.45 * u; m.expr = "angry"; m.talk = talkIn(t, T.nein + 0.1, T.nE); m.arms.forEach((q, i) => q.rotation.set(-1.7, 0, i ? -0.5 : 0.5)); }
    if (t > T.nE + 0.5) { const u = smooth(T.nE + 0.5, T.wach, t); walkTo(MIKA, V(121.3, UG, 0.95), V(123.2, UG, 1.6), T.nE + 0.5, T.wach, t, 8); MIKA.expr = "fear"; MIKA.tf = mikaSec; a.arms.forEach((q, i) => q.rotation.set(lerp(-1.7, -0.2, u), 0, i ? 0.2 : -0.2)); } }
  if (IN(T.drei - 0.1, T.seitd, t)) { // Rückblende (sepia): Mama hält den kleinen Mika
    const a = sitAt(MAMA, 200 + BEDX + 0.45, UG + seatY(MAMA, BTOP), BEDZ + 0.95, 0.15); a.tf = mamaOld; a.expr = t > T.fest + 0.5 ? "smile" : "fear"; a.arms.forEach((q, i) => q.rotation.set(-1.25, 0, i ? 0.5 : -0.5)); a.neck.rotation.x = 0.35; if (t < T.fest + 0.5) tears(a, t, 2);
    MAMA.root.updateMatrixWorld(true); const lap = MAMA.root.localToWorld(V(0, 1.12, 0.62)); const k = sitAt(MIKA3, lap.x, lap.y - 0.84 * MIKA3.sc, lap.z, 0.15); k.closed = 1; k.expr = "neutral"; k.tf = kidSec; k.neck.rotation.set(0.2, 0, 0.45); k.arms.forEach((q) => q.rotation.set(-0.6, 0, 0)); a.neck.rotation.x = 0.45; a.arms.forEach((q, i) => q.rotation.set(-0.95, 0, i ? 0.75 : -0.75)); }
  // 8) Nacht im Kinderzimmer
  if (IN(T.wach - 0.1, T.spur + 0.6, t) && t < T.halb + 1.9) { const m = sitAt(MIKA, 200 + BEDX + 0.4, UG + seatY(MIKA, BTOP + 0.04), BEDZ + 0.95, 0); m.tf = mikaSec; m.expr = "fear"; m.arms.forEach((q, i) => q.rotation.set(-0.9, 0, i ? -0.25 : 0.25));
    if (t > T.halb) { const u = smooth(T.halb, T.halb + 1.4, t); m.closed = u * 0.95; m.neck.rotation.x = 0.4 * u; m.root.rotation.z = 0.15 * u; m.expr = "neutral"; } }
  const lie = (c, x, z, side = 1) => { at(c, x, UG + BTOP + 0.31, z, 0); c.root.rotation.z = Math.PI / 2; c.arms[0].rotation.set(-1.5, 0, 0); c.legs.forEach((l, i) => l.rotation.set(-0.55 - i * 0.15, 0, 0)); c.neck.rotation.set(0, 0, -0.1); if (c === MAMA) c.tOff = 0.85; return c; };
  if (IN(T.halb + 1.9, T.auf, t)) { const m = lie(MIKA, 200 + BEDX + 1.0, BEDZ + 0.3); m.closed = 1; m.tf = mikaSec; m.arms[1].rotation.set(-0.4, 0, 0);
    if (t > T.spur) { const u = smooth(T.spur, T.spur + 1.5, t); const a = lie(MAMA, 200 + BEDX + 1.1, lerp(BEDZ + 1.6, BEDZ - 0.5, u)); a.root.position.y += (1 - u) * 0.9; a.root.rotation.z = lerp(0.2, Math.PI / 2, u); a.closed = 0.7; a.expr = "smile"; a.tf = mamaSec;
      if (u < 1) { at(MAMA, 200 + BEDX + 0.8, UG, BEDZ + 1.6 - 1.2 * u, Math.PI); walkPose(MAMA, t * 5, 0.5, 0.3); MAMA.expr = "fear"; MAMA.tf = mamaSec; if (u > 0.55) { lie(MAMA, 200 + BEDX + 1.1, BEDZ - 0.55); MAMA.closed = 0.7; MAMA.tf = mamaSec; MAMA.expr = "smile"; } }
      if (t > T.spur + 1.0) { MAMA.arms[1].rotation.set(-1.45, 0, 0); MAMA.expr = t > UPE ? "smile" : "fear"; MAMA.closed = 0.85; } }
    if (IN(UPT, UPE + 0.5, t)) { const a = chestW(MAMA), b = chestW(MIKA); FLOW.forEach((s, i) => { const ph = (t * 0.9 + i / FLOW.length) % 1; const p = a.clone().lerp(b, ph); p.y += Math.sin(ph * Math.PI) * 0.55 + Math.sin(i * 3.1 + t * 4) * 0.06; p.x += Math.sin(i * 2.3 + t * 3) * 0.25; s.position.copy(p); s.visible = true; s.material.opacity = 0.9 * Math.sin(ph * Math.PI) * smooth(UPT, UPT + 0.4, t) * (1 - smooth(UPE, UPE + 0.5, t)); });
      AURA[0].visible = AURA[1].visible = true; AURA[0].position.copy(b); AURA[1].position.copy(a); const k = smooth(UPT, UPE, t); AURA[0].material.opacity = 0.55 * k * (1 - smooth(UPE, UPE + 0.5, t)); AURA[1].material.opacity = 0.45 * (1 - k); } }
  // 9) Morgen: Mama liegt still, lächelt. Über ihr: Null
  if (IN(T.auf - 0.1, T.weiss, t)) { const a = lie(MAMA, 200 + BEDX + 1.1, BEDZ - 0.55); a.closed = 1; a.expr = "smile"; a.tf = mamaSec; a.arms[1].rotation.set(-1.45, 0, 0);
    const sit = t > T.null - 0.35; if (!sit) { const m = lie(MIKA, 200 + BEDX + 1.0, BEDZ + 0.3); m.closed = 1 - smooth(T.auf, T.auf + 0.5, t); m.expr = "neutral"; m.tf = mikaSec; m.arms[1].rotation.set(-0.4, 0, 0); MAMA.arms[1].rotation.set(-1.45, 0, 0); }
    else { const m = sitAt(MIKA, 200 + BEDX + 0.75, UG + seatY(MIKA, BTOP + 0.04), BEDZ + 0.95, -1.0); m.tf = mikaSec; cry(m, t, 0.6); m.closed = 0.3; m.neck.rotation.x = 0.35; m.arms[1].rotation.set(-1.0, 0, 0.2); tears(m, t, 4); MAMA.arms[1].rotation.set(-0.3, 0, 0); } }
  // 10) Draußen: alle sehen Mikas neue Zeit – er nicht
  if (t >= T.weiss - 0.1) { const mx = Math.min(-3 + 0.9 * (t - T.weiss), 0.6); const m = at(MIKA, mx, 0, 2.0, Math.PI / 2); if (mx < 0.6) walkPose(m, t * 5.5, 0.7, 0.6); m.tf = mikaSec; m.expr = "neutral"; m.closed = 0.25;
    if (t > T.keine - 0.2) { const u = smooth(T.keine - 0.2, T.keine + 0.6, t); m.neck.rotation.x = -0.55 * u; m.root.rotation.y = lerp(Math.PI / 2, 0.25, u); m.expr = "smile"; m.closed = 0.35; tears(m, t, 2); }
    [[3.2, 0.5], [4.4, 3.3], [2.2, 3.7], [5.6, 1.6], [-5.5, 3.4], [6.8, 3.0], [1.0, 13.0], [-1.6, 13.4], [3.8, 12.9]].forEach(([x, z], i) => { const c = at(EXTRA[(i * 5 + 3) % 22], x, 0, z, 0); face(c, mx, 2.0); c.tf = (q) => ELIFE[(i * 5 + 3) % 22] - q; c.expr = i % 2 ? "smile" : "neutral"; c.closed = 0.2;
      if (i % 3 === 0) c.arms[0].rotation.set(-1.6, 0, 0.9); });
    const j = at(JONAS, mx - 1.2, 0, 3.3, 0); face(j, mx, 2.0); j.expr = "smile"; j.tf = (q) => 61 * YS + 13 * DS + 7000 - q; }
  LADY.root.visible = true; resetPose(LADY); LADY.arms[1].rotation.set(-2.9, 0, -0.15); LADY.arms[0].rotation.set(-0.2, 0, 0.25); LADY.expr = "smile";
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
// ---------- Countdown-Anzeigen setzen ----------
const TPOOL = []; let tpi = 0;
function placeTimers(t, hide = []) {
  tpi = 0; TOWN.updateMatrixWorld(true);
  ALL.forEach((c) => { if (!c.root.visible || !c.tf || hide.includes(c)) return; const v = c.tf(t); if (v === null || v === undefined) return;
    const tm = TPOOL[tpi] || (TPOOL[tpi] = makeTimer()); tpi++; const txt = fmt(v), col = tcol(v); drawTimer(tm, txt, col);
    const h = headW(c); const k = c.sc / 0.58; tm.sp.position.set(h.x, h.y + (0.78 + (c.tOff || 0)) * k, h.z); const dist = camera.position.distanceTo(tm.sp.position); const w = 1.15 * k * (txt.length > 12 ? 1.25 : 1) * Math.max(1, dist / 11); tm.sp.scale.set(w, w * 180 / 800, 1);
    const red = typeof v === "number" && v < DS && v > 0.5; tm.sp.material.opacity = red ? 0.72 + 0.28 * Math.abs(Math.sin(t * 5)) : 1; tm.sp.visible = true; });
  for (let i = tpi; i < TPOOL.length; i++) TPOOL[i].sp.visible = false;
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, ...o });
const near = (c, off, fov0 = 44, fov1 = 40, e = ease.sine, look = V(0, -0.05, 0), k = 0.75) => (lt, t, d) => { const h = headW(c); const o2 = off.clone().multiplyScalar(1.9); camSpline(lt, d, [h.clone().add(o2), h.clone().add(o2.clone().multiplyScalar(k))], [h.clone().add(look)], e, fov0, fov1); };
const BX = 200 + BEDX;
const faceCam = (c, dist, ang, dy, fov0 = 44, fov1 = 40, lookDy = 0, push = 0.85) => (lt, t, d) => { const h = headW(c); const yaw = c.root.rotation.y + c.neck.rotation.y; const dir = V(Math.sin(yaw + ang), 0, Math.cos(yaw + ang)); camSpline(lt, d, [h.clone().addScaledVector(dir, dist).add(V(0, dy, 0)), h.clone().addScaledVector(dir, dist * push).add(V(0, dy * 0.9, 0))], [h.clone().add(V(0, lookDy, 0))], ease.sine, fov0, fov1); };
// 1) Luftbild bei Sonnenuntergang → Sturzflug auf Mika
shot(0, T.alle, (lt, t, d) => { const mx = -3 + 1.15 * t; camSpline(lt, d, [V(-30, 30, 30), V(-14, 13, 16), V(mx - 3.5, 3.2, 7.5)], [V(4, 0, 6), V(0, 1, 4), V(mx, 1.6, 2.0)], ease.io, 58, 46); }, { sunP: [0, 4, 34], dusk: 1 });
shot(T.alle, T.alle + 1.55, (lt, t, d) => { const h = headW(MIKA); camSpline(lt, d, [h.clone().add(V(1.9, 0.55, 3.0)), h.clone().add(V(1.3, 0.45, 2.1))], [h.clone().add(V(0, 0.45, 0))], ease.out, 46, 42); }, { sunP: [0, 2, 20], dusk: 1 });
shot(T.alle + 1.55, T.bak, (lt, t, d) => { const h = headW(MIKA); camSpline(lt, d, [h.clone().add(V(-0.6, 0.4, 4.4)), h.clone().add(V(0.3, 0.3, 4.0))], [h.clone().add(V(0.4, 0.2, 0))], ease.sine, 54, 50); }, { sunP: [0, 2, 20], dusk: 1 });
// 2) Bäcker
shot(T.bak, T.bak + 1.2, (lt, t, d) => camSpline(lt, d, [V(2.5, 2.6, 9.6), V(1.2, 2.3, 10.4)], [V(-1.6, 2.0, 15.8)], ease.sine, 50, 46), { sunP: [0, 14, 16], dusk: 1 });
shot(T.bak + 1.2, T.krug, near(BAKER, V(0.45, 0.25, -1.5), 46, 40, ease.out, V(0, 0.35, 0)), { sunP: [0, 14, 16], dusk: 1 });
// 3) Frau Krüger
shot(T.krug, T.blum, near(KRUEG, V(0.55, 0.35, 1.45), 44, 38, ease.out, V(0, 0.4, 0)), { sunP: [48, 2, 16], dusk: 1 });
shot(T.blum, T.kE + 0.3, (lt, t, d) => camSpline(lt, d, [V(BENCH.x + 3.4, 2.0, 6.4), V(BENCH.x + 2.6, 1.9, 6.0)], [V(BENCH.x, 1.2, 2.4)], ease.sine, 48, 44), { sunP: [48, 2, 16], dusk: 1 });
shot(T.kE + 0.3, T.mika, (lt, t, d) => camSpline(lt, d, [V(BENCH.x - 1.5, 4.6, 6.2), V(BENCH.x - 0.6, 5.4, 6.6)], [V(BENCH.x, 1.0, 2.0)], ease.sine, 46, 44), { sunP: [48, 2, 16], dusk: 1 });
// 4) Küche
shot(T.mika, T.stein, (lt, t, d) => camSpline(lt, d, [V(118.4, UG + 2.1, 2.5), V(118.7, UG + 1.95, 2.2)], [V(121.0, UG + 1.1, 0.0)], ease.sine, 50, 46), { ug: 1 });
shot(T.stein, T.aber, faceCam(MAMA, 2.7, -0.5, 0.15, 44, 40, 0.15), { ug: 1 });
shot(T.aber, T.oben, (lt, t, d) => { const h = headW(MIKA); camSpline(lt, d, [h.clone().add(V(-1.4, 0.35, 1.0)), h.clone().add(V(-1.2, 0.3, 0.85))], [h.clone().add(V(0.1, 0.25, -0.2))], ease.sine, 44, 42); }, { ug: 1 });
shot(T.oben, T.weg, (lt, t, d) => { const h = headW(MAMA), m = headW(MIKA); const dir = m.clone().sub(h).setY(0).normalize(); const side = V(-dir.z, 0, dir.x); camSpline(lt, d, [h.clone().addScaledVector(dir, -1.4).addScaledVector(side, 0.6).add(V(0, 0.5, 0)), h.clone().addScaledVector(dir, -1.1).addScaledVector(side, 0.5).add(V(0, 0.4, 0))], [m.clone().add(V(0, 0.6, 0)), m.clone().add(V(0, 0.8, 0))], ease.out, 52, 46); }, { ug: 1 });
shot(T.weg, T.morg, near(MAMA, V(0.2, 0.05, 1.5), 40, 36, ease.sine, V(0, 0.05, 0)), { ug: 1 });
// 5) Morgen: alle starren
shot(T.morg, T.morg + 0.95, (lt, t, d) => { const h = headW(MIKA); camera.position.copy(h).add(V(0.5, 0.0, 0)); camera.lookAt(h.clone().add(V(6, -0.3, 0.3))); camera.fov = 58; camera.updateProjectionMatrix(); hand(t, 0.01); }, { sunP: [8, 2, 20] });
shot(T.morg + 0.95, T.jonas, (lt, t, d) => camSpline(lt, d, [V(14.5, 2.9, 6.6), V(14.0, 2.6, 6.0)], [V(8.0, 1.0, 1.8)], ease.sine, 54, 50), { sunP: [8, 2, 20] });
shot(T.jonas, T.jE, near(JONAS, V(-0.6, 0.15, 1.5), 46, 42, ease.sine, V(0, 0.3, 0)), { sunP: [8, 2, 20] });
shot(T.jE, T.jE + 0.85, (lt, t, d) => { faceCam(MIKA, 2.1, -0.3, 0.02, 40, 34, 0)(lt, t, d); shakeCam(t, 0.01 * Math.exp(-(t - T.jE) * 4)); }, { sunP: [8, 2, 20] });
shot(T.jE + 0.85, T.renne, (lt, t, d) => { const h = headW(MIKA); camSpline(lt, d, [h.clone().add(V(-1.6, 0.0, -1.6)), h.clone().add(V(-1.2, 1.2, -1.2))], [h.clone().add(V(0, 0.4, 0)), h.clone().add(V(0, 0.8, 0))], ease.out, 50, 44); }, { sunP: [8, 2, 20] });
// 6) Rennen
shot(T.renne, T.weint, (lt, t, d) => { const x = 6 - 6.5 * (t - T.renne); camera.position.set(x - 1.2, 1.6, 9.4); camera.lookAt(x - 0.6, 1.3, 13.6); camera.fov = 52; camera.updateProjectionMatrix(); hand(t, 0.02); }, { sunP: [4, 12, 18] });
// 7) Küche: Mama weint
shot(T.weint, T.drei, faceCam(MAMA, 2.5, 0.55, 0.05, 44, 40, 0.0), { ug: 1 });
shot(T.drei, T.fest, (lt, t, d) => camSpline(lt, d, [V(BX + 2.4, UG + 1.55, BEDZ + 3.3), V(BX + 2.0, UG + 1.45, BEDZ + 3.0)], [V(BX + 0.6, UG + 1.0, BEDZ + 1.1)], ease.sine, 48, 44), { ug: 1, sepia: 1, night: 1 });
shot(T.fest, T.seitd, (lt, t, d) => { const h = headW(MIKA3); camSpline(lt, d, [h.clone().add(V(0.6, 0.55, 1.6)), h.clone().add(V(0.45, 0.6, 1.3))], [h.clone().add(V(0, 0.35, 0))], ease.sine, 46, 42); }, { ug: 1, sepia: 1, night: 1 });
shot(T.seitd, T.rest, faceCam(MAMA, 2.4, 0.75, 0.0, 42, 38, -0.05), { ug: 1 });
shot(T.rest, T.nein, faceCam(MAMA, 2.9, 0.9, 0.3, 50, 46, 0.55), { ug: 1 });
shot(T.nein, T.nE + 0.4, (lt, t, d) => { near(MIKA, V(-0.9, 0.0, 1.0), 42, 38, ease.out)(lt, t, d); shakeCam(t, 0.006); }, { ug: 1 });
shot(T.nE + 0.4, T.wach, (lt, t, d) => camSpline(lt, d, [V(117.4, UG + 2.2, 2.6), V(117.7, UG + 2.1, 2.4)], [V(120.6, UG + 1.0, 0.8)], ease.sine, 54, 50), { ug: 1 });
// 8) Nacht
shot(T.wach, T.halb, (lt, t, d) => camSpline(lt, d, [V(BX + 2.6, UG + 1.9, BEDZ + 3.1), V(BX + 2.2, UG + 1.8, BEDZ + 2.8)], [V(BX + 0.1, UG + 1.2, BEDZ + 0.2)], ease.sine, 54, 50), { ug: 1, night: 1 });
shot(T.halb, T.halb + 1.5, near(MIKA, V(0.25, 0.15, 1.35), 46, 40, ease.sine, V(0, 0.45, 0)), { ug: 1, night: 1 });
shot(T.halb + 1.5, T.halb + 2.6, (lt, t, d) => { camera.position.set(BX + 0.2, UG + 2.2, BEDZ - 0.4); camera.lookAt(BX + 0.2, UG + 2.25, -2.6); camera.fov = 30 - lt * 2; camera.updateProjectionMatrix(); }, { ug: 1, night: 1, clock: 1 });
shot(T.halb + 2.6, T.spur, (lt, t, d) => camSpline(lt, d, [V(BX + 0.3, UG + 1.8, BEDZ + 2.9), V(BX + 0.1, UG + 1.7, BEDZ + 2.6)], [V(BX - 0.3, UG + 1.0, BEDZ - 0.2)], ease.sine, 54, 50), { ug: 1, night: 1 });
shot(T.spur, T.sE + 0.2, (lt, t, d) => camSpline(lt, d, [V(BX + 1.6, UG + 1.9, BEDZ + 3.0), V(BX + 1.2, UG + 1.8, BEDZ + 2.8)], [V(BX - 0.2, UG + 1.0, BEDZ - 0.2)], ease.sine, 58, 54), { ug: 1, night: 1 });
shot(T.sE + 0.2, UPT + 1.4, (lt, t, d) => camSpline(lt, d, [V(BX - 0.2, UG + 1.55, BEDZ + 2.7), V(BX - 0.3, UG + 1.45, BEDZ + 2.15)], [V(BX - 0.45, UG + 1.25, BEDZ - 0.5)], ease.sine, 56, 52), { ug: 1, night: 1, glowT: 1 });
shot(UPT + 1.4, UPE + 0.2, (lt, t, d) => camSpline(lt, d, [V(BX - 0.1, UG + 2.3, BEDZ + 3.25), V(BX - 0.3, UG + 2.3, BEDZ + 3.0)], [V(BX - 0.8, UG + 2.0, BEDZ - 0.6)], ease.sine, 60, 56), { ug: 1, night: 1, glowT: 1 });
shot(UPE + 0.2, T.auf, (lt, t, d) => camSpline(lt, d, [V(BX + 2.5, UG + 1.4, BEDZ + 2.9), V(BX + 2.7, UG + 1.9, BEDZ + 3.1)], [V(BX + 1.6, UG + 1.4, -2.3)], ease.io, 50, 54), { ug: 1, night: 1, dawn: 1 });
// 9) Morgen
shot(T.auf, T.null, near(MIKA, V(0.3, 1.0, 1.0), 44, 40, ease.sine, V(0, 0, 0)), { ug: 1, morning: 1 });
shot(T.null, T.null + 1.6, (lt, t, d) => { const h = headW(MAMA); camSpline(lt, d, [h.clone().add(V(-0.2, 1.0, 2.5)), h.clone().add(V(-0.15, 0.95, 2.25))], [h.clone().add(V(0, 0.6, 0))], ease.sine, 56, 52); }, { ug: 1, morning: 1, hideMika: 1 });
shot(T.null + 1.6, T.weiss, near(MIKA, V(-0.75, 0.1, 0.65), 42, 38, ease.sine, V(0, 0.05, 0)), { ug: 1, morning: 1 });
// 10) Draußen
shot(T.weiss, T.aber2, (lt, t, d) => camSpline(lt, d, [V(5.8, 2.2, 8.0), V(5.0, 2.1, 7.6)], [V(-1.0, 1.4, 2.2)], ease.sine, 50, 46), { sunP: [0, 2, 20] });
shot(T.aber2, T.keine, (lt, t, d) => { const h = headW(MIKA); camSpline(lt, d, [h.clone().add(V(2.3, 0.45, 1.3)), h.clone().add(V(1.8, 0.5, 1.0))], [h.clone().add(V(0, 0.55, 0))], ease.sine, 46, 42); }, { sunP: [0, 2, 20] });
shot(T.keine, DURATION + 1, (lt, t, d) => { const h = headW(MIKA); camSpline(lt, d, [h.clone().add(V(0.9, -0.2, 1.4)), h.clone().add(V(1.6, 3.5, 4.0)), V(6, 24, 22)], [h.clone().add(V(0, 0.6, 0)), h.clone().add(V(0, 0.5, 0)), V(0, 0, 4)], ease.io, 46, 54); }, { sunP: [0, 2, 26], dusk: 1 });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.1; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.32;
  cast(t);
  const sp = s.sunP || [0, 2, 20]; sunAt(sp[0], sp[1], sp[2]);
  const ug = !!s.ug; sun.intensity = ug ? 0.35 : s.dusk ? 1.7 : 2.1; sun.color.set(s.dusk ? "#ffb878" : "#fff3dc"); hemi.intensity = ug ? 0.35 : s.dusk ? 0.6 : 0.8; TOWN.environmentIntensity = ug ? 0.15 : 0.3;
  if (s.dusk) g.warm.value = 0.22; TOWN.userData.sky.material.color.set(s.dusk ? "#ffb48a" : "#ffffff"); TOWN.fog.color.set(s.dusk ? "#f0b894" : "#cfe8ff");
  // Kinderzimmer-Licht
  const night = !!s.night, morning = !!s.morning;
  BEDL.intensity = night ? 0.5 : morning ? 3.5 : 4; LAMPL.intensity = night ? 2.4 : 0; MOONL.intensity = night ? 2.2 : 0; SUNL.intensity = morning ? 7 : 0; MOON.visible = !morning;
  WIN.material.color.set(morning ? "#ffe6b0" : "#16224e");
  if (s.dawn) { const u = smooth(T.auf - 0.9, T.auf - 0.05, t); g.flash.value = u * 0.95; g.flashCol.value.set("#fff4dc"); }
  if (night) { g.vig.value = 0.55; g.sat.value = 0.9; g.dark.value = 0.3; }
  if (morning) g.warm.value = 0.25;
  if (s.sepia) { g.sat.value = 0.08; g.warm.value = 0.55; g.vig.value = 0.6; }
  // Wanduhr: 23:31 … 23:59
  setClock(23 * 60 + lerp(31, 59, clamp((t - T.wach) / (UPT - T.wach))));
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  placeTimers(t, s.hideMika ? [MIKA] : []);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.jE, 0.3, 0.35, "#ff4050"); fl(T.drei, 0.35, 0.6, "#ffffff"); fl(T.seitd, 0.35, 0.6, "#ffffff"); fl(T.fest + 0.15, 0.3, 0.4, "#ffe9a8"); fl(UPT, 0.4, 0.35, "#ffe9a8"); fl(T.weiss, 0.3, 0.3, "#ffffff");
  if (IN(UPT, UPE, t)) g.warm.value = 0.25 * Math.sin(clamp((t - UPT) / (UPE - UPT)) * Math.PI);
  camera.near = 0.05; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = s.glowT ? 0.55 : 0.32; bloom.threshold = 0.9;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
