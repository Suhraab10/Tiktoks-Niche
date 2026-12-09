// =====================================================================
// Video 42 „Männerknast“ – Figuren, Kamera, Rendern (reine Funktion von t)
// =====================================================================
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
const ALL = [OPA, OMA, MAYOR, ME, BABY, SHORTY, ...GUARD, TAPEMAN, BRO, GIRL, ...KIDS, TEACHER, BROBIG, UNCLE, LADYB, ...WOMEN, ...MEN, LADY, MYSTAT];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
function walkTo(c, a, b, t0, t1, t) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * 7 + c.o.seed, 0.9, 0.9); return u; }
const cheer = (c, t, k = 0) => { c.expr = "laugh"; c.arms[0].rotation.set(-2.8, 0, 0.4 + Math.sin(t * 9 + k) * 0.25); c.arms[1].rotation.set(-2.8, 0, -0.4 - Math.sin(t * 9 + k + 1) * 0.25); c.root.position.y += Math.abs(Math.sin(t * 7 + k)) * 0.12; };
const clap = (c, t, k = 0) => { c.expr = "smile"; const a = Math.sin(t * 16 + k) * 0.18; c.arms[0].rotation.set(-1.3, 0, -0.45 + a); c.arms[1].rotation.set(-1.3, 0, 0.45 - a); };
const sad = (c) => { c.expr = "fear"; c.neck.rotation.x = 0.35; c.arms.forEach((a, i) => a.rotation.set(0.1, 0, i ? -0.05 : 0.05)); };
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const IN = (a, b, t) => t >= a && t < b;
// Freiheitspunkte über die Zeit
const SCORE_STEPS = [[T.abwasch + 0.4, 0], [T.gehalt + 0.4, 1000], [T.binden + 0.15, 2500], [T.notruf + 0.15, 5000], [T.selbst + 0.15, 6500], [T.voll, 8000]];
function scoreAt(t) {
  for (const [k, v] of SCORE_STEPS) if (t < k) return v;
  return Math.round(lerp(8000, 10000, smooth(T.voll, T.voll + 0.5, t)) / 50) * 50;
}
const SMASH = T.zerst + 0.2;
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); LADY.root.visible = true; resetPose(LADY); LADY.root.rotation.set(0, 0, 0);
  LADY.arms[1].rotation.set(-2.9, 0, -0.15); LADY.arms[0].rotation.set(-0.2, 0, 0.25); LADY.expr = "smile";
  MEDAL.visible = t > T.feminist - 0.2 && t < T.trotzdem; HAMMER.visible = IN(T.zerst - 0.6, T.braucht, t); PAD.visible = IN(T.selbst - 0.3, T.voll, t); CHECK.visible = IN(T.geld - 0.2, T.buch, t); FLOWERS.visible = IN(T.gluck - 0.1, T.r1, t); PLATE.visible = IN(T.opa - 0.1, T.anders, t); BILLS.forEach((b) => (b.visible = false)); STACK.visible = false; BOOK.visible = IN(T.buch - 0.1, T.leer, t); OPENBOOK.visible = IN(T.leer - 0.05, T.feminist, t); GUARD.forEach((g) => g.tears.forEach((q) => (q.visible = false)));
  CRIB.visible = t < T.r1; RAIN.visible = IN(T.trotzdem - 0.3, T.frage, t);
  // 1) Platz: Frauen flanieren
  if (t < T.geboren) WOMEN.forEach((c, i) => { const a = i * 0.79 + t * 0.12 * (i % 2 ? 1 : -1); const r = 5.5 + (i % 3) * 1.6; walkTo(c, V(Math.cos(a) * r, 0, -15 + Math.sin(a) * r * 0.6), V(Math.cos(a + 0.3) * r, 0, -15 + Math.sin(a + 0.3) * r * 0.6), 0, 99, t); walkPose(c, t * 6 + i, 0.8, 0.8); });
  // 2) Säugling in der Zelle
  if (IN(T.geboren - 0.1, T.verdien + 0.1, t)) { const b = at(BABY, 40.75, -200 + 0.72, -1.2, 0); b.arms.forEach((a, i) => a.rotation.set(-2.0, 0, i ? 0.25 : -0.25)); b.expr = t > 2.2 ? "fear" : "neutral"; b.closed = 0; }
  // 3) Männer hinterm Tor, Wärterinnen davor
  if (IN(T.verdien - 0.1, T.r1, t)) { MEN.forEach((c, i) => { const p = at(c, -29.4 + i * 1.4, 0, -0.9 - (i % 2) * 0.4, Math.sin(i * 2) * 0.2); sad(p); if (i === 1) { p.arms.forEach((a, k) => a.rotation.set(-1.75, 0, k ? 0.3 : -0.3)); p.neck.rotation.x = 0; } });
    at(GUARD[0], -24.6, 0, 1.4, -0.4); GUARD[0].arms[0].rotation.set(0, 0, 0.4); GUARD[0].arms[1].rotation.set(0, 0, -0.4); GUARD[0].expr = "squint"; at(GUARD[1], -31.6, 0, 1.6, 0.3); GUARD[1].expr = "squint"; }
  // 4) Anzeige 0 / 10.000 – Männer drunter
  if (IN(T.punkte - 0.1, T.gluck, t)) MEN.forEach((c, i) => { const p = at(c, -38 + i * 1.5, 0, -2.4, Math.PI + (i - 1) * 0.25); p.neck.rotation.x = -0.5; p.expr = "fear"; });
  // 5) Regel eins – Messlatte
  if (IN(T.r1 - 0.1, T.r2, t)) { const u = smooth(T.drin, T.drin + 0.9, t); const s = at(SHORTY, lerp(-20.5, -26.8, u), 0, lerp(0.75, 0.9, u), u > 0.01 ? -Math.PI / 2 : 0.05); s.expr = t < T.drin - 0.6 ? "smile" : "fear";
    if (u > 0.01 && u < 0.99) walkPose(s, t * 7, 0.8, 0.8); else { s.neck.rotation.x = t < T.drin - 0.6 ? -0.15 : 0.3; }
    const g = at(GUARD[0], -18.9, 0, 1.6, -1.1); g.expr = "squint"; if (t > 5.6) { g.arms[1].rotation.set(-2.2, 0, -0.2); g.neck.rotation.y = Math.sin(t * 9) * 0.35; } at(GUARD[1], -25.6, 0, 1.4, -0.6).expr = "squint"; }
  // 6) Regel zwei – Mann mit Klebeband vor dem Plakat
  if (IN(T.r2 - 0.1, T.r3, t)) { const c = at(TAPEMAN, -5.6, 0, -3.2, 0.45 + 0.2); c.expr = "fear"; c.arms[1].rotation.set(-0.9 + Math.sin(t * 5) * 0.15, 0, -0.3); c.neck.rotation.y = Math.sin(t * 1.6) * 0.2;
    at(WOMEN[0], -3.4, 0, -2.0, -1.0).expr = "smile"; WOMEN[0].talk = 0.2 + Math.abs(Math.sin(t * 13)) * 0.4; WOMEN[0].arms[0].rotation.set(-1.0, 0, 0.5); at(WOMEN[3], -2.6, 0, -3.4, -1.3).expr = "smile"; WOMEN[3].talk = Math.abs(Math.sin(t * 11 + 1)) * 0.5; }
  // 7–8) Klassenzimmer
  if (IN(T.bruder - 0.1, T.j15, t)) { const CX = 0, CY = -200;
    const kidSeat = [[-2.6, -1.0], [2.6, -1.0], [-2.6, 1.2], [2.6, 1.2], [0, -1.0]];
    KIDS.forEach((c, i) => { const [x, z] = kidSeat[i]; sitAt(c, CX + x, CY + 0.45, z + 0.62, Math.PI); c.arms.forEach((a) => a.rotation.set(-1.1, 0, 0)); if (t > T.dino + 0.3) { c.expr = "shock"; c.neck.rotation.y = x > 0 ? -0.9 : 0.9; } });
    const g = sitAt(GIRL, CX + kidSeat[4][0], CY + 0.45, kidSeat[4][1] + 0.62, Math.PI); g.arms.forEach((a) => a.rotation.set(-1.1, 0, 0)); if (t > T.dino + 0.15) { g.expr = "angry"; g.root.rotation.y = Math.PI - 0.6; g.neck.rotation.x = -0.2; }
    const sp = t > T.bruder + 0.9; const b = sp ? at(BRO, CX, CY, 1.95, Math.PI) : sitAt(BRO, CX, CY + 0.45, 1.82, Math.PI);
    if (sp) { b.arms[1].rotation.set(-2.7, 0, -0.1); b.arms[0].rotation.set(-0.4, 0, 0.5); b.expr = t > T.dino ? "laugh" : "smile"; b.talk = talkAmt(t, "B"); } else b.arms.forEach((a) => a.rotation.set(-1.1, 0, 0));
    const tc = at(TEACHER, CX + 0.6, CY, -3.5, 0); tc.expr = t > T.dino + 0.3 ? "angry" : "neutral"; if (t > T.dino + 0.3) tc.arms[1].rotation.set(-2.0, 0, -0.1); }
  // 9) 15 Jahre – Bruder (erwachsen) in der Zelle
  if (IN(T.j15 - 0.1, T.onkel, t)) { const b = sitAt(BROBIG, 38.75, -200 + 0.66, -1.5, Math.PI / 2); b.expr = "fear"; b.neck.rotation.x = 0.3; b.arms.forEach((a, i) => a.rotation.set(-0.9, 0, i ? -0.25 : 0.25)); }
  // 10–11) Onkel hält die Tür auf
  if (IN(T.onkel - 0.1, T.j20, t)) { const u = at(UNCLE, 22.35, 0.5, 1.25, Math.PI / 2 + 0.5); u.expr = "smile"; u.arms[0].rotation.set(-1.4, 0, 0.5); u.arms[1].rotation.set(-0.5, 0, -0.4);
    if (t > T.allein) { u.expr = "shock"; u.root.position.z += 0.0; }
    const l = LADYB; walkTo(l, V(28.5, 0, 2.9), V(23.6, 0, 2.5), T.onkel, T.onkel + 1.5, t); if (t > T.allein - 0.1) { resetPose(l); l.root.rotation.y = -Math.PI / 2 - 0.35; l.expr = "angry"; l.talk = talkAmt(t, "W"); l.arms[0].rotation.set(-1.9, 0, 0.3 + Math.sin(t * 9) * 0.2); l.neck.rotation.x = Math.sin(t * 8) * 0.08; } }
  // 12) 20 Jahre – Onkel hinterm Tor
  if (IN(T.j20 - 0.1, T.opa, t)) { const u = at(UNCLE, -28.2, 0, -0.95, 0); sad(u); u.arms.forEach((a, k) => a.rotation.set(-1.75, 0, k ? 0.35 : -0.35)); u.neck.rotation.x = 0.15; at(GUARD[1], -25.4, 0, 1.3, -0.5).expr = "squint"; }
  // 13) Aber ich war anders
  if (IN(T.anders - 0.1, T.abwasch, t)) { const m = at(ME, -33.2, 0, -4.0, 0.15); m.expr = "smile"; m.arms[0].rotation.set(0.2, 0, 0.9); m.arms[1].rotation.set(0.2, 0, -0.9); m.neck.rotation.x = -0.1; MEN.forEach((c, i) => { at(c, -38.5 + i * 1.1, 0, -6.5 - i * 0.6, 0.6); sad(c); }); }
  // 14) Gratis Binden & Tampons
  if (IN(T.binden - 0.1, T.notruf, t)) { const m = at(ME, -1.4, 0, 15.1, 0); m.expr = "smile"; m.arms[1].rotation.set(-2.6, 0, -0.1); m.arms[0].rotation.set(-2.3, 0, 0.2);
    const w = walkTo(WOMEN[1], V(-6, 0, 13.6), V(2.4, 0, 13.6), T.binden, T.binden + 2.4, t); WOMEN[1].expr = "smile"; at(WOMEN[2], 3.2, 0, 14.75, 0.1).expr = "smile"; WOMEN[2].arms[1].rotation.set(-1.4, 0, 0); WOMEN[2].neck.rotation.y = -0.7; at(GUARD[0], -4.4, 0, 13.4, 0.6).expr = "squint"; }
  // 15) Notrufknöpfe
  if (IN(T.notruf - 0.1, T.selbst, t)) { const m = at(ME, 11.35, 0, 3.6, 0.6 + Math.PI); m.expr = "smile"; m.arms[1].rotation.set(-2.0, 0, -0.05); const k = Math.max(0, Math.sin((t - T.notruf) * 8)); m.arms[0].rotation.set(-0.3, 0, 0.3);
    m.root.rotation.y = Math.PI * 0.78; m.arms[1].rotation.x = -1.9 - k * 0.15; walkTo(WOMEN[4], V(18, 0, 2.6), V(14.2, 0, 3.0), T.notruf, T.notruf + 1.2, t); WOMEN[4].expr = "smile"; if (t > T.notruf + 1.2) WOMEN[4].arms[1].rotation.set(-2.6, 0, -0.3); }
  // 16) Selbstverteidigung
  if (IN(T.selbst - 0.1, T.voll, t)) { const kick = T.selbst + 0.55; const kk = smooth(kick - 0.25, kick, t) * (1 - smooth(kick + 0.3, kick + 0.6, t)); const fall = smooth(kick, kick + 0.35, t);
    const w = at(WOMEN[6], 38.4, 0.1, -5, Math.PI / 2); w.expr = "angry"; w.legs[1].rotation.x = -1.5 * kk; w.root.rotation.z = 0.25 * kk; w.arms[0].rotation.set(-1.4, 0, 0.4); w.arms[1].rotation.set(-1.0, 0, -0.6);
    const m = at(ME, 39.5 + fall * 0.5, 0.1, -5, -Math.PI / 2); m.expr = fall > 0.1 ? "shock" : "smile"; m.root.rotation.x = -1.35 * fall; m.arms.forEach((a, i) => a.rotation.set(-1.2 - fall * 1.2, 0, i ? -0.4 : 0.4));
    at(WOMEN[7], 41.6, 0.1, -5.6, -Math.PI / 2 + 0.3).expr = "angry"; WOMEN[7].arms.forEach((a, i) => a.rotation.set(-1.4, 0, i ? -0.3 : 0.3 + Math.sin(t * 12) * 0.3)); at(WOMEN[5], 36.4, 0.1, -3.2, 0.8).expr = "laugh"; clap(WOMEN[5], t, 2); }
  // 17–18) 10.000 Punkte, Endlich frei
  if (IN(T.voll - 0.1, T.mayor, t)) { if (t < T.frei) { const m = at(ME, -36.5, 0, -2.6, Math.PI); m.neck.rotation.x = -0.55; if (t > T.voll + 0.5) cheer(m, t); else m.expr = "shock"; }
    else { walkTo(ME, V(-28, 0, -2.0), V(-28, 0, 4.4), T.frei, T.statue, t); cheer(ME, t); ME.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 13 + i * 3) * 0.5)); at(GUARD[0], -25.3, 0, 1.6, -0.9); clap(GUARD[0], t); } }
  // 19–21) Statue
  if (IN(T.statue - 0.1, T.geld, t)) { const smashed = t >= SMASH; MYSTAT.root.visible = !smashed; if (!smashed) { at(MYSTAT, MYST.x, 1.7, MYST.z, 0); MYSTAT.arms[0].rotation.set(0, 0, 0.9); MYSTAT.arms[1].rotation.set(-2.9, 0, -0.2); MYSTAT.expr = "smile"; MYSTAT.root.visible = true; }
    const ring = [[3.4, -1.2], [4.6, -0.2], [9.6, -0.9], [10.2, -2.4], [3.0, -3.6], [10.6, -4.4]]; ring.forEach(([x, z], i) => { const c = at(WOMEN[i], x, 0, z, Math.atan2(MYST.x - x, MYST.z - z)); if (t < T.zerst) clap(c, t, i); else if (t < T.braucht) { c.expr = "shock"; c.arms.forEach((a, k) => a.rotation.set(-2.2, 0, k ? -0.4 : 0.4)); } else { clap(c, t, i); c.root.rotation.y = Math.atan2(7.4 - x, -1.2 - z); } });
    const m = at(ME, MYST.x, 0, -1.25, Math.PI); m.expr = "smile";
    if (t < T.zerst - 0.4) { m.root.rotation.y = 0.3; m.arms[1].rotation.set(-2.9, 0, -0.2); m.arms[0].rotation.set(0, 0, 0.6); m.root.position.x -= 1.6; }
    else if (t < T.braucht) { const sw = smooth(SMASH - 0.25, SMASH, t); m.arms[1].rotation.set(lerp(-3.1, -1.0, sw), 0, 0.15); m.arms[0].rotation.set(lerp(-3.1, -1.0, sw), 0, -0.15); m.expr = "angry"; m.root.rotation.x = 0.2 * sw; }
    else { m.root.rotation.y = 0; m.talk = talkAmt(t, "N"); m.arms[0].rotation.set(-1.6, 0, -0.6); m.arms[1].rotation.set(0.1, 0, -0.15); m.expr = "smile"; m.neck.rotation.y = Math.sin(t * 1.4) * 0.12; } }
  // 22) Scheck ans Frauenhilfswerk
  if (IN(T.geld - 0.1, T.buch, t)) { const m = at(ME, 1.75, 0, -3.5, -Math.PI / 2); m.expr = "smile"; m.arms[0].rotation.set(-1.55, 0, 0.35); m.arms[1].rotation.set(-1.55, 0, -0.1);
    const w = at(WOMEN[5], -1.75, 0, -3.5, Math.PI / 2); w.expr = t > T.geld + 0.7 ? "laugh" : "smile"; w.arms[0].rotation.set(-1.55, 0, 0.1); w.arms[1].rotation.set(-1.55, 0, -0.35);
    CHECK.position.set(0, 1.42, -3.35); CHECK.rotation.set(0, 0, Math.sin(t * 3) * 0.02); [1, 2, 3].forEach((k, i) => clap(at(WOMEN[k], -2.6 + i * 2.6, 0, -6.2, 0), t, k)); }
  // 23) Größter Feminist der Stadt
  if (IN(T.feminist - 0.1, T.jede, t)) { const m = at(ME, 0, 0.74, -8.4, 0); cheer(m, t); for (let i = 0; i < 8; i++) { const c = at(WOMEN[i], -4.2 + (i % 4) * 2.8 + (i > 3 ? 1.3 : 0), 0, -3.8 + (i > 3 ? 1.6 : 0), Math.PI); if (i % 2) cheer(c, t, i); else clap(c, t, i); } }
  // Neu: Punkte nur fürs Frauen-glücklich-Machen
  if (IN(T.gluck - 0.1, T.r1, t)) { const m = at(MEN[0], 2.2, 0, -1.5, -Math.PI / 2); m.expr = "smile"; m.arms[1].rotation.set(-1.5, 0, 0.1); const w = at(WOMEN[0], 0.9, 0, -1.5, Math.PI / 2); w.expr = t > T.gluck + 0.6 ? "laugh" : "smile"; w.arms.forEach((a, i) => a.rotation.set(-1.2, 0, i ? 0.5 : -0.5));
    FLOWERS.position.set(1.62, 0.62, -1.38); FLOWERS.rotation.set(0, 0, Math.PI / 2 - 0.2); at(WOMEN[4], -0.6, 0, -3.6, 0.8); clap(WOMEN[4], t, 3); }
  // Neu: Regel drei – „Nicht alle Männer!“
  if (IN(T.r3 - 0.1, T.bruder, t)) { const g = t > T.minus; const m = at(MEN[1], 3.0, 0, -4.5, 0); m.talk = talkAmt(t, "M"); m.expr = g ? "fear" : "shock"; if (!g) { m.arms[1].rotation.set(-2.6, 0, -0.1); m.arms[0].rotation.set(-0.8, 0, 0.5); } else sad(m);
    [[1, 0.8, -3.2], [2, 5.0, -3.0], [4, 2.0, -6.6], [6, 4.4, -6.2]].forEach(([k, x, z]) => { const c = at(WOMEN[k], x, 0, z, Math.atan2(3 - x, -4.5 - z)); c.expr = t > T.notall + 0.3 ? "angry" : "neutral"; if (t > T.notall + 0.3) c.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -1.0 : 1.0)); });
    if (g) { at(GUARD[0], 2.0, 0, -4.2, Math.PI / 2 - 0.3).expr = "squint"; GUARD[0].arms[1].rotation.set(-1.3, 0, -0.4); at(GUARD[1], 4.0, 0, -4.2, -Math.PI / 2 + 0.3).expr = "squint"; GUARD[1].arms[0].rotation.set(-1.3, 0, 0.4); } }
  // Neu: Opa & Oma am Café-Tisch, dann lebenslänglich
  if (IN(T.opa - 0.1, T.lebens, t)) { const o = sitAt(OPA, OPAT.x - 0.85, 0.07, OPAT.z, Math.PI / 2); o.expr = "smile"; o.talk = talkAmt(t, "O"); const sw = t > T.sandw; o.arms[1].rotation.set(sw ? -1.4 : -1.1, 0, 0); o.arms[0].rotation.set(-1.1, 0, 0);
    PLATE.position.set(sw ? OPAT.x - 0.25 : OPAT.x - 0.3, sw ? 0.95 : 0.82, OPAT.z + (sw ? 0.12 : 0)); const a = sitAt(OMA, OPAT.x + 0.85, 0.07, OPAT.z, -Math.PI / 2); a.arms.forEach((q) => q.rotation.set(-1.1, 0, 0)); a.expr = t > T.sandw + 0.6 ? "angry" : "smile"; if (t > T.sandw + 0.6) a.arms[0].rotation.set(-0.2, 0, 1.0); }
  if (IN(T.lebens - 0.1, T.anders, t)) { const o = sitAt(OPA, 38.75, -200 + 0.66, -1.5, Math.PI / 2); sad(o); o.arms.forEach((a, i) => a.rotation.set(-1.1, 0, i ? -0.3 : 0.3)); PLATE.position.set(39.15, -200 + 0.76, -1.5); }
  // Neu: Abwasch + Spende
  if (IN(T.abwasch - 0.1, T.gehalt, t)) { const m = at(ME, SINK.x - 0.4, 0, SINK.z - 0.78, 0); m.expr = "smile"; m.arms[0].rotation.set(-1.25 + Math.sin(t * 14) * 0.18, 0, -0.2); m.arms[1].rotation.set(-1.25 - Math.sin(t * 14) * 0.18, 0, 0.2); m.neck.rotation.x = 0.3; m.neck.rotation.y = Math.sin(t * 2) * 0.15;
    const g = at(GUARD[1], SINK.x - 2.3, 0, SINK.z + 0.6, 2.0); g.expr = "smile"; g.arms[1].rotation.set(-2.2, 0, -0.3); }
  if (IN(T.gehalt - 0.1, T.binden, t)) { const m = at(ME, DBOX.x - 0.15, 0, DBOX.z + 1.0, Math.PI); m.expr = "smile"; m.arms[1].rotation.set(-1.7, 0, 0.15); m.arms[0].rotation.set(-0.3, 0, 0.3);
    BILLS.forEach((b, i) => { const u = (t - T.gehalt - i * 0.1) / 0.55; if (u < 0 || u > 1) return; b.visible = true; b.position.set(DBOX.x + 0.04 + Math.sin(i * 3) * 0.12 * (1 - u), lerp(1.25, 1.2, u) + Math.sin(u * Math.PI) * 0.35, DBOX.z + lerp(0.35, 0.0, u)); b.rotation.set(-1.2 + u * 1.2, i, u * 6 * (i % 2 ? 1 : -1)); });
    at(WOMEN[3], DBOX.x - 1.7, 0, DBOX.z + 1.3, 2.2); clap(WOMEN[3], t, 4); }
  // Neu: Bürgermeisterin, weinende Wärterinnen
  if (IN(T.mayor - 0.1, T.statue, t)) { const m = at(ME, -28.6, 0, 4.4, Math.PI / 2); m.expr = "laugh"; m.arms[0].rotation.set(-1.25 + Math.sin(t * 12) * 0.15, 0, -0.35); const y = at(MAYOR, -27.4, 0, 4.4, -Math.PI / 2); y.expr = "smile"; y.arms[1].rotation.set(-1.25 + Math.sin(t * 12) * 0.15, 0, 0.35); y.talk = 0.15 + Math.abs(Math.sin(t * 10)) * 0.3;
    [[0, -26.0, 2.0], [1, -30.2, 2.0]].forEach(([k, x, z]) => { const g = at(GUARD[k], x, 0, z, Math.atan2(-28 - x, 4.4 - z)); if (t > T.weinen - 0.1) { g.expr = "fear"; g.neck.rotation.x = 0.1; g.arms[k ? 1 : 0].rotation.set(-2.4, 0, k ? 0.6 : -0.6); g.tears.forEach((q, j) => { q.visible = true; const ph = (t * 1.6 + j * 0.5) % 1; q.position.set(q.userData.s * 0.19, -0.02 - ph * 0.34, 0.47 - ph * 0.04); }); } else clap(g, t, k); });
    [5, 7].forEach((k, i) => { const c = at(WOMEN[k], -31.5 + i * 7, 0, 6.2, i ? -2.4 : 2.4); clap(c, t, k); }); }
  // Neu: Buch mit leeren Seiten
  if (IN(T.buch - 0.1, T.feminist, t)) { const m = at(ME, 0, 0, -3.0, 0); m.expr = "smile"; m.arms.forEach((a, i) => a.rotation.set(-1.45, 0, i ? 0.3 : -0.3));
    BOOK.position.set(0, 1.28, -2.42); BOOK.rotation.set(-0.1, 0, 0); OPENBOOK.position.set(0, 1.28, -2.38); OPENBOOK.rotation.set(-0.15, 0, 0);
    [[1, -2.2, -4.4], [2, 2.2, -4.4], [5, -3.0, -2.2], [6, 3.0, -2.2]].forEach(([k, x, z], i) => { const c = at(WOMEN[k], x, 0, z, Math.atan2(-x, -3 - z)); if (t > T.leer) { c.expr = "laugh"; c.arms[0].rotation.set(-1.9, 0, 0.6); c.root.position.y += Math.abs(Math.sin(t * 12 + i)) * 0.05; } else c.expr = "smile"; }); }
  // Neu: „Du bist wie ein Bruder für mich!“
  if (IN(T.jede - 0.1, T.trotzdem, t)) { const m = at(ME, 0, 0, -3.0, 0); m.expr = t > T.bro2 + 0.5 ? "fear" : "smile"; m.arms.forEach((a, i) => a.rotation.set(0.1, 0, i ? -0.1 : 0.1));
    for (let i = 0; i < 8; i++) { if (i === 3) continue; const a = -1.1 + i * 0.32, r = 2.6; const x = Math.sin(a) * r, z = -3 + Math.cos(a) * r; const c = at(WOMEN[i], x, 0, z, Math.atan2(-x, -3 - z)); c.expr = "smile"; c.arms[0].rotation.set(-0.6, 0, 0.2); }
    const w = at(WOMEN[3], 0.75, 0, -1.95, Math.atan2(-0.75, -1.05)); w.expr = "smile"; w.talk = talkAmt(t, "W"); w.arms[1].rotation.set(-1.75, 0, 0.1); w.neck.rotation.z = 0.15; }
  // 24) Bank mit Regenwolke
  if (IN(T.trotzdem - 0.1, T.frage, t)) { const m = sitAt(ME, BENCH.x, 0.07, BENCH.z + 0.1, 0); sad(m); m.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? 0.15 : -0.15)); m.neck.rotation.x = 0.45; RAIN.position.set(BENCH.x, 3.0, BENCH.z + 0.1); }
  // 25) Frage an die Zuschauer
  if (t >= T.frage - 0.1) { const m = at(ME, 0, 0.74, -8.0, 0); m.expr = "smile"; m.arms[1].rotation.set(-1.55, 0, -0.1); m.talk = talkAmt(t, "N"); m.neck.rotation.z = Math.sin(t * 2) * 0.08;
    for (let i = 0; i < 4; i++) { const c = at(WOMEN[i], -2.6 + i * 1.75, 0.74, -9.6, 0); c.expr = "smile"; c.arms[1].rotation.set(-2.6, 0, -0.3 + Math.sin(t * 8 + i) * 0.3); } }
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
// Statuen-Trümmer, Regentropfen
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function fx(t) {
  const u = t - SMASH; CHUNKS.forEach((k, i) => { k.m.visible = u > 0 && t < T.geld + 0.1; if (!k.m.visible) return; const tt = Math.min(u, 1.6); const y = Math.max(0.15, k.y0 + k.v.y * tt - 9.8 * tt * tt * 0.5); const fly = y > 0.15 ? tt : Math.min(tt, (k.v.y + Math.sqrt(k.v.y ** 2 + 2 * 9.8 * (k.y0 - 0.15))) / 9.8);
    k.m.position.set(MYST.x + k.x0 + k.v.x * fly * 0.6, y, MYST.z + k.z0 + k.v.z * fly * 0.6); k.m.rotation.set(fly * k.rs, fly * k.rs * 0.7, 0); });
  MYPL.visible = true; MYPL.scale.y = 1;
  for (let i = 0; i < 40; i++) { const r = mulberry32(i * 31 + 5); const x = (r() - 0.5) * 1.8, z = (r() - 0.5) * 0.9; const ph = (t * 2.2 + r()) % 1; _m4.compose(V(x, -0.2 - ph * 2.8, z), _q, V(1, 1, 1)); DROPS.setMatrixAt(i, _m4); } DROPS.instanceMatrix.needsUpdate = true;
  GATE.rotation.y = -1.9 * smooth(T.frei - 0.15, T.frei + 0.5, t); DOOR.rotation.y = -1.25 * smooth(T.onkel - 0.1, T.onkel + 0.4, t);
  setScore(scoreAt(t), scoreAt(t) >= 10000);
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, sunP = [0, -6, 26]) => S.push({ s, e, f, sunP });
const UG = -200;
// 1) Luftbild → Sturzflug auf die Frauenstatue
shot(0, T.geboren, (lt, t, d) => camSpline(lt, d, [V(30, 34, 34), V(14, 16, 12), V(3.5, 3.6, -7.5)], [V(0, 0, -10), V(0, 4, -15), V(0, 7.6, -17)], ease.io, 56, 50), [0, -12, 34]);
// 2) Säugling hinter Gittern
shot(T.geboren, T.verdien, (lt, t, d) => { camSpline(lt, d, [V(40.85, UG + 1.15, 3.2), V(40.78, UG + 1.05, 2.3)], [V(40.75, UG + 1.05, -1.2)], ease.sine, 54, 46); hand(t, 0.01); });
// 3) Männer hinterm Tor (Froschperspektive von der Straße)
shot(T.verdien, T.punkte, (lt, t, d) => camSpline(lt, d, [V(-26.6, 0.55, 5.6), V(-27.4, 0.7, 4.4)], [V(-28, 2.6, -0.5), V(-28, 2.9, -0.6)], ease.sine, 56, 52), [-28, -4, 20]);
// 4) Anzeige 0 / 10.000
shot(T.punkte, T.gluck, (lt, t, d) => camSpline(lt, d, [V(-35.6, 1.4, -11.5), V(-36.2, 1.6, -9.6)], [V(-36.5, 2.6, -0.4)], ease.out, 52, 48), [-36, -6, 16]);
// 5) Messlatte (seitlich) → hohe Schräge, er muss zurück
shot(T.r1, T.drin, (lt, t, d) => { camSpline(lt, d, [V(-18.4, 1.5, 4.9), V(-19.2, 1.45, 4.1)], [V(-20.5, 1.45, 0.6)], ease.sine, 50, 46); hand(t, 0.01); }, [-20, 0, 16]);
shot(T.drin, T.r2, (lt, t, d) => camSpline(lt, d, [V(-19.0, 7.4, 8.2), V(-21.5, 6.6, 7.2)], [V(-22.4, 0.6, 0.8), V(-25.6, 0.6, 0.6)], ease.sine, 48, 50), [-23, 0, 18]);
// 6) Plakat §2 → Mann mit Klebeband (nah)
shot(T.r2, T.keine, (lt, t, d) => camSpline(lt, d, [V(-2.4, 2.4, 2.6), V(-3.6, 2.8, 0.4)], [V(-7.2, 3.3, -5.5)], ease.out, 52, 48), [-6, -4, 16]);
shot(T.keine, T.r3, (lt, t, d) => { const h = headW(TAPEMAN); camSpline(lt, d, [h.clone().add(V(0.95, 0.12, 1.75)), h.clone().add(V(0.7, 0.06, 1.35))], [h.clone().add(V(0, -0.08, 0))], ease.sine, 44, 40); }, [-6, -4, 16]);
// 7) Klassenzimmer (hohe Schräge)
shot(T.bruder, T.dino, (lt, t, d) => camSpline(lt, d, [V(4.2, UG + 3.0, 4.1), V(3.6, UG + 2.7, 3.8)], [V(-0.4, UG + 0.6, -0.8), V(0, UG + 0.9, 0.2)], ease.sine, 60, 56));
// 8) Bruder: „Dinos sind cooler als Einhörner!“
shot(T.dino, T.j15, (lt, t, d) => { const h = headW(BRO); camSpline(lt, d, [h.clone().add(V(0.7, -0.05, -1.7)), h.clone().add(V(0.45, -0.1, -1.3))], [h.clone().add(V(0, 0.05, 0))], ease.sine, 50, 46); hand(t, 0.008); });
// 9) 15 Jahre Zelle (durchs Gitter)
shot(T.j15, T.onkel, (lt, t, d) => camSpline(lt, d, [V(41.6, UG + 1.9, 3.1), V(40.8, UG + 1.55, 2.4)], [V(39.2, UG + 1.4, -1.8), V(39.0, UG + 1.3, -1.6)], ease.sine, 58, 52));
// 10) Onkel hält Tür auf
shot(T.onkel, T.allein, (lt, t, d) => camSpline(lt, d, [V(27.5, 2.0, 9.4), V(25.6, 1.8, 8.0)], [V(23.4, 1.5, 1.6), V(23.0, 1.5, 1.8)], ease.sine, 50, 46), [24, 0, 16]);
// 11) Frau: „Das schaff ich ALLEIN!“ (nah, über die Schulter vom Onkel)
shot(T.allein, T.j20, (lt, t, d) => { const h = headW(LADYB); camSpline(lt, d, [h.clone().add(V(-2.6, 0.3, 1.2)), h.clone().add(V(-2.1, 0.2, 0.9))], [h.clone().add(V(0, -0.05, 0))], ease.out, 46, 40); shakeCam(t, 0.006); }, [24, 0, 16]);
// 12) 20 Jahre – Onkel hinterm Tor
shot(T.j20, T.opa, (lt, t, d) => camSpline(lt, d, [V(-27.3, 1.65, 3.2), V(-27.7, 1.55, 2.3)], [V(-28.2, 1.55, -0.9)], ease.sine, 46, 42), [-28, -2, 14]);
// 13) Aber ich war anders – Froschperspektive
shot(T.anders, T.abwasch, (lt, t, d) => { const h = headW(ME); camSpline(lt, d, [V(-32.4, 0.45, -1.4), V(-32.8, 0.6, -1.9)], [h.clone().add(V(0, 0.1, 0))], ease.out, 54, 50); }, [-34, -6, 16]);
// 14) Binden & Tampons gratis
shot(T.binden, T.notruf, (lt, t, d) => camSpline(lt, d, [V(1.6, 1.7, 10.4), V(0.4, 1.6, 10.9)], [V(-1.4, 1.7, 15.5), V(-1.6, 1.7, 15.5)], ease.sine, 52, 50), [0, 14, 16]);
// 15) Notrufknopf – Bodenkamera
shot(T.notruf, T.selbst, (lt, t, d) => camSpline(lt, d, [V(14.6, 0.35, 7.4), V(13.8, 0.4, 6.6)], [V(12.0, 1.9, 3.1)], ease.sine, 54, 50), [12, 3, 16]);
// 16) Selbstverteidigung
shot(T.selbst, T.voll, (lt, t, d) => { camSpline(lt, d, [V(37.2, 1.6, 1.6), V(38.4, 1.45, 0.8)], [V(39.2, 0.9, -5)], ease.sine, 50, 48); const k = T.selbst + 0.55; if (t > k) shakeCam(t, 0.05 * Math.exp(-(t - k) * 6)); }, [40, -5, 16]);
// 17) 10.000 Punkte
shot(T.voll, T.frei, (lt, t, d) => camSpline(lt, d, [V(-37.6, 1.2, -10.0), V(-37.0, 1.3, -8.8)], [V(-36.5, 2.4, -0.4)], ease.out, 54, 50), [-36, -6, 16]);
// 18) Endlich frei – Tor geht auf (Froschperspektive)
shot(T.frei, T.mayor, (lt, t, d) => camSpline(lt, d, [V(-26.4, 0.4, 8.6), V(-27.2, 0.55, 7.6)], [V(-28, 2.4, 0.5), V(-28, 2.1, 2.5)], ease.sine, 54, 52), [-28, 2, 18]);
// 19) Statue – Orbit
shot(T.statue, T.zerst, (lt, t, d) => { const a = lerp(0.9, 0.2, ease.sine(clamp(lt / d))); camera.position.set(MYST.x + Math.sin(a) * 7.4, 2.6, MYST.z + Math.cos(a) * 7.4); camera.lookAt(MYST.x, 2.9, MYST.z); camera.fov = 50; camera.updateProjectionMatrix(); }, [7, -3, 18]);
// 20) Zerstört
shot(T.zerst, T.braucht, (lt, t, d) => { camSpline(lt, d, [V(11.4, 1.7, 1.9), V(11.0, 1.6, 1.6)], [V(7.4, 2.2, -3.0)], ease.sine, 52, 52); if (t > SMASH) shakeCam(t, 0.09 * Math.exp(-(t - SMASH) * 5)); }, [7, -3, 18]);
// 21) Ein Mann braucht keine Statue – Froschperspektive, langsamer Push
shot(T.braucht, T.geld, (lt, t, d) => { const h = headW(ME); camSpline(lt, d, [V(7.9, 0.5, 1.6), V(7.7, 0.65, 1.0)], [h.clone().add(V(0, 0.1, 0))], ease.sine, 52, 46); }, [7, -2, 16]);
// 22) Scheck
shot(T.geld, T.buch, (lt, t, d) => camSpline(lt, d, [V(0.7, 1.8, 3.6), V(0.2, 1.7, 2.6)], [V(0, 1.5, -3.5)], ease.sine, 54, 52), [0, -4, 16]);
// 23) Bühne – Kran nach oben
shot(T.feminist, T.jede, (lt, t, d) => camSpline(lt, d, [V(0.5, 1.4, -0.6), V(0.2, 4.0, 2.4), V(0, 7.5, 6.5)], [V(0, 2.2, -8.4), V(0, 2.8, -9), V(0, 3.4, -10)], ease.io, 54, 58), [0, -7, 20]);
// Neu
shot(T.gluck, T.r1, (lt, t, d) => camSpline(lt, d, [V(2.6, 1.55, 2.6), V(1.9, 1.45, 1.8)], [V(1.5, 1.2, -1.5)], ease.sine, 48, 44), [1, -2, 14]);
shot(T.r3, T.notall, (lt, t, d) => camSpline(lt, d, [V(7.5, 6.4, 3.4), V(6.6, 5.4, 2.4)], [V(3, 0.6, -4.6)], ease.sine, 50, 48), [3, -4, 14]);
shot(T.notall, T.minus, (lt, t, d) => { const h = headW(MEN[1]); camSpline(lt, d, [h.clone().add(V(0.6, 0.1, 2.6)), h.clone().add(V(0.4, 0.05, 2.1))], [h.clone().add(V(0, -0.1, 0))], ease.out, 44, 40); }, [3, -4, 14]);
shot(T.minus, T.bruder, (lt, t, d) => camSpline(lt, d, [V(3.2, 0.5, -0.6), V(3.0, 0.6, -1.2)], [V(3, 1.6, -4.5)], ease.sine, 56, 52), [3, -4, 14]);
shot(T.opa, T.sandw, (lt, t, d) => camSpline(lt, d, [V(OPAT.x + 1.2, 1.6, 6.4), V(OPAT.x + 0.5, 1.45, 5.4)], [V(OPAT.x, 0.95, 2.2)], ease.sine, 48, 46), [32, 2, 12]);
shot(T.sandw, T.lebens, (lt, t, d) => { const h = headW(OPA); camSpline(lt, d, [h.clone().add(V(2.7, 0.35, 1.0)), h.clone().add(V(2.4, 0.3, 0.8))], [h.clone().add(V(0, -0.12, 0))], ease.out, 46, 42); }, [32, 2, 12]);
shot(T.lebens, T.anders, (lt, t, d) => camSpline(lt, d, [V(41.7, UG + 1.7, 0.7), V(41.4, UG + 1.6, 0.4)], [V(38.8, UG + 1.0, -1.5)], ease.sine, 54, 50));
shot(T.abwasch, T.gehalt, (lt, t, d) => camSpline(lt, d, [V(SINK.x + 0.8, 1.75, SINK.z + 2.9), V(SINK.x + 0.4, 1.65, SINK.z + 2.4)], [V(SINK.x - 0.3, 1.05, SINK.z - 0.3)], ease.sine, 50, 46), [-23, -6, 14]);
shot(T.gehalt, T.binden, (lt, t, d) => camSpline(lt, d, [V(DBOX.x + 2.3, 1.45, DBOX.z + 2.0), V(DBOX.x + 1.8, 1.4, DBOX.z + 1.7)], [V(DBOX.x - 0.1, 1.0, DBOX.z + 0.3)], ease.sine, 50, 46), [-20, -6, 14]);
shot(T.mayor, T.weinen, (lt, t, d) => camSpline(lt, d, [V(-26.8, 1.5, 8.8), V(-27.6, 1.45, 7.8)], [V(-28, 1.3, 4.4)], ease.sine, 50, 46), [-28, 3, 14]);
shot(T.weinen, T.statue, (lt, t, d) => { const h = headW(GUARD[0]); camSpline(lt, d, [h.clone().add(V(-1.0, 0.05, 1.25)), h.clone().add(V(-0.75, 0.0, 0.95))], [h.clone().add(V(0, -0.08, 0))], ease.sine, 44, 40); }, [-27, 2, 12]);
shot(T.buch, T.leer, (lt, t, d) => camSpline(lt, d, [V(0.5, 1.5, 0.9), V(0.3, 1.45, 0.2)], [V(0, 1.3, -3)], ease.sine, 50, 46), [0, -3, 12]);
shot(T.leer, T.feminist, (lt, t, d) => { camSpline(lt, d, [V(0.18, 1.65, -1.2), V(0.1, 1.58, -1.45)], [V(0, 1.25, -2.4)], ease.out, 46, 42); hand(t, 0.004); }, [0, -3, 12]);
shot(T.jede, T.bro2, (lt, t, d) => camSpline(lt, d, [V(1.5, 5.2, 2.6), V(0.8, 4.4, 1.6)], [V(0, 1.0, -3.0)], ease.sine, 52, 50), [0, -3, 14]);
shot(T.bro2, T.trotzdem, (lt, t, d) => { const h = headW(WOMEN[3]); camSpline(lt, d, [V(-1.7, 1.6, -2.5), V(-1.5, 1.6, -2.4)], [h.clone().add(V(0, -0.05, 0))], ease.sine, 44, 42); }, [0, -3, 12]);
// 24) Bank im Regen
shot(T.trotzdem, T.cut, (lt, t, d) => camSpline(lt, d, [V(BENCH.x + 1.2, 1.4, 6.2), V(BENCH.x + 0.4, 1.25, 4.6)], [V(BENCH.x, 1.05, BENCH.z), V(BENCH.x, 1.1, BENCH.z)], ease.sine, 50, 44), [48, 2, 14]);
// 25) Frage an die Zuschauer – Blick in die Kamera
shot(T.cut, DURATION + 1, (lt, t, d) => { const h = headW(ME); camSpline(lt, d, [h.clone().add(V(0.4, 0.1, 3.0)), h.clone().add(V(0.15, 0.05, 2.1))], [h.clone().add(V(0, -0.25, 0))], ease.out, 46, 42); }, [0, -7, 16]);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  cast(t); fx(t);
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); const ug = s.f.toString().includes("UG"); sun.intensity = ug ? 0.35 : 2.1; hemi.intensity = ug ? 0.35 : 0.8; TOWN.environmentIntensity = ug ? 0.15 : 0.3;
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  // Blitze: 10.000 erreicht, Statue zerstört, harter Schnitt nach „Freun…“
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.voll + 0.5, 0.35, 0.55, "#eaffef"); fl(SMASH, 0.25, 0.3, "#fff4d0"); fl(T.frei + 0.1, 0.3, 0.35, "#ffffff");
  if (t > SMASH && t < SMASH + 0.35) { const k = 1 - (t - SMASH) / 0.35; g.rgb.value = 0.8 * k; }
  if (t >= T.trotzdem - 0.1 && t < T.cut) { g.sat.value = 0.55; g.vig.value = 0.55; }
  camera.near = 0.05; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.95;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
