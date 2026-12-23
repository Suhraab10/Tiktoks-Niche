// =====================================================================
// Video 130 „Spielautomat“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU];
const SET = (k) => [5, 6, 7, 11].includes(k) ? "brain" : k === 9 ? "lab" : "cas";
const SC = { cas: CAS, brain: BRN, lab: LAB };
const ENVS = { cas: { bg: "#0a0610", fog: "#0a0610", fd: 0.03, sun: 0.9, sunC: "#ffd0a0", hemi: 0.45, sat: 1.15, warm: 0.08, vig: 0.5, r: 7, bloom: 0.45, thr: 0.85 },
  brain: { bg: "#0a0818", fog: "#0a0818", fd: 0.03, sun: 0.9, sunC: "#c8b8ff", hemi: 0.45, sat: 1.15, warm: 0.0, vig: 0.5, r: 7, bloom: 0.5, thr: 0.8 },
  lab: { bg: "#e8eef4", fog: "#e8eef4", fd: 0.02, sun: 2.2, sunC: "#ffffff", hemi: 0.8, sat: 1.08, warm: 0.0, vig: 0.35, r: 6, bloom: 0.2, thr: 0.95 } };
const FLASH = [[T.stopp3, "#ff4a4a", 0.3], [T.kirsche10, "#ff4a4a", 0.3], [T.fuenfzig, "#ffe14a", 0.4], [T.feiert, "#ffffff", 0.4], [T.dopamin, "#ffe14a", 0.3]];
const DUP = V(0.5, 0, 1.15);          // Spieler vor dem Hebel
// Walzen-Plan: Start, Stoppzeiten, Ergebnis (Symbolindex: 0=7, 1=🍒, 2=🔔, 3=🍋, 4=💎, 5=BAR, 6=🍉, 7=⭐)
const SPINS = [{ t0: 0.55, ts: [T.stopp1 + 0.05, T.stopp2 + 0.05, T.stopp3 + 0.05], r: [0, 0, 1] },
  { t0: T.s8 + 0.45, ts: [T.s9 - 1.3, T.s9 - 1.0, T.s9 - 0.7], r: [3, 5, 6] },
  { t0: T.s10 + 0.2, ts: [T.sieben1 + 0.05, T.sieben2 + 0.05, T.kirsche10 + 0.05], r: [0, 0, 1] },
  { t0: T.s12 + 0.3, ts: [T.fuenfzig - 0.9, T.fuenfzig - 0.6, T.fuenfzig - 0.3], r: [1, 1, 3] },
  { t0: T.s14 + 0.2, ts: [T.s15 - 1.0, T.s15 - 0.8, T.s15 - 0.6], r: [2, 7, 4] },
  { t0: T.s17 + 1.6, ts: [T.ende + 5, T.ende + 5.2, T.ende + 5.4], r: [0, 0, 0] }];
const PULLS = SPINS.map((q) => q.t0 - 0.35);
function reels(Sl, t, plan, rest = [6, 3, 2]) { let q = null; for (const p of plan) if (t >= p.t0) q = p;
  Sl.reels.forEach((R, i) => { if (!q) { R.rotation.x = symA(rest[i]); return; } const end = symA(q.r[i]) + 2 * PI * 40, sp = 5 + i * 1.5, ts = q.ts[i];
    const u = clamp((t - q.t0) / (ts - q.t0)), k = 1 - Math.pow(1 - u, 2.4); R.rotation.x = u < 1 ? end - 2 * PI * sp * (1 - k) : end + 0.1 * Math.sin((t - ts) * 24) * Math.exp(-(t - ts) * 8); }); }
const leverU = (t) => { let v = 0; for (const p of PULLS) { const u = (t - p) / 0.5; if (u > 0 && u < 1) v = Math.max(v, Math.sin(u * PI)); } return v; };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); const k = segAt(t), set = SET(k);
  if (set === "cas" && ![1, 10].includes(k)) { const d = at(DU, DUP.x, 0, DUP.z, PI); d.expr = "neutral"; const lv = leverU(t); d.arms[0].rotation.set(-2.0 + 1.0 * lv, 0, 0.15); d.arms[1].rotation.set(-0.2, 0, -0.15);
    if (k === 0) { d.expr = t > T.drei0 ? "laugh" : "squint"; if (t > 0.9) d.arms[1].rotation.set(-1.4, 0, -0.5); d.neck.rotation.set(-0.05, 0, 0); }
    if (k === 2) { const u = smooth(T.s2, T.s2 + 0.4, t); d.expr = "shock"; d.arms.forEach((a, i) => a.rotation.set(-2.9 * u, 0, (i ? -1 : 1) * 0.55 * u)); d.neck.rotation.set(0.25 * u, 0, 0); d.root.rotation.y = PI - 0.6 * u; }
    if (k === 3 || k === 4) { d.expr = k === 4 ? "squint" : "fear"; d.root.rotation.y = PI - 0.3; }
    if (k === 8) { d.expr = "squint"; d.arms[1].rotation.set(-1.4, 0, -0.5); }
    if (k === 12) { d.expr = t > T.fuenfzig ? "laugh" : "squint"; }
    if (k === 13) { d.expr = "laugh"; d.root.rotation.y = PI - 0.4; const j = Math.max(0, Math.sin((t - T.s13) * 7)); if (t < T.feiert + 1.2) { d.root.position.y = j * 0.18; d.arms.forEach((a, i) => a.rotation.set(-2.8, 0, (i ? -1 : 1) * (0.3 + 0.2 * j))); } }
    if (k === 14) { d.expr = "squint"; const u = ((t - T.s14) * 1.6) % 1; d.arms[1].rotation.set(-1.2 - 0.4 * Math.sin(u * PI), 0, -0.3); }
    if (k === 15) { const u = smooth(T.s15, T.s15 + 0.5, t); d.root.rotation.y = lerp(PI, 0.4, u); d.expr = t > T.weg ? "fear" : "shock"; d.arms.forEach((a, i) => a.rotation.set(-0.9 * u, 0, (i ? -1 : 1) * 0.7 * u)); d.neck.rotation.set(0.15 * u, 0, 0); }
    if (k === 16) { d.root.rotation.y = 0.35; d.expr = "smile"; d.arms.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? -1 : 1) * 0.9)); d.neck.rotation.set(0, 0, Math.sin(t * 2) * 0.1); }
    if (k === 17) { const turn = smooth(T.s17 + 0.9, T.s17 + 1.2, t); d.root.rotation.y = lerp(0.3, PI, turn); d.expr = "smile"; if (turn < 0.5) POSE.wave(d, t); } }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
// Dopamin-Pegel 0…1
const dopa = (t, k) => k === 5 ? 0.3 + 0.5 * smooth(T.dopamin, T.dopamin + 0.6, t) : k === 6 ? 0.55 + 0.2 * smooth(T.vorfreude, T.vorfreude + 0.5, t) : k === 7 ? (t < T.davor ? 0.45 : 1.0) : k === 11 ? 0.4 + 0.55 * smooth(T.gewinn11 - 0.2, T.gewinn11 + 0.3, t) : 0;
function fx(t) {
  const k = segAt(t), set = SET(k);
  casL.intensity = set === "cas" ? 16 : 0; brL.intensity = set === "brain" ? 12 : 0; labL.intensity = set === "lab" ? 10 : 0; SLOT.lamp.intensity = set === "cas" ? 3 + (k === 13 ? 4 * Math.abs(Math.sin(t * 10)) : 0) : 0; SLOT2.lamp.intensity = set === "brain" ? 2 : 0;
  BGSLOTS.forEach((s) => (s.lamp.intensity = 0));
  // Walzen + Hebel
  reels(SLOT, t, SPINS); SLOT.lev.rotation.x = 1.1 * leverU(t);
  if (k === 7) reels(SLOT2, t, [{ t0: T.s7 + 0.2, ts: [T.davor - 0.8, T.davor - 0.6, T.davor - 0.4], r: [0, 3, 0] }, { t0: T.davor, ts: [T.s8 + 3, T.s8 + 3.2, T.s8 + 3.4], r: [0, 0, 0] }]);
  // Lichter: Lauflicht, im Jubel wild
  const party = (k === 12 && t > T.fuenfzig) || k === 13; SLOT.bulbs.forEach((b, i) => b.material.color.set(party ? NEONC[(Math.floor(t * 14) + i) % 8] : (Math.floor(t * 6) + i) % 3 ? "#fff2b0" : "#ff6a3a"));
  // Display
  const cr = k < 8 ? "20,00 €" : k < 10 ? "19,00 €" : k < 12 ? "18,00 €" : "17,00 €";
  if (k === 12 && t > T.fuenfzig - 0.2) screenDraw(SLOT, "GEWINN", "0,50 €", "#ffe14a"); else if (k === 12 && t > T.euro - 0.1) screenDraw(SLOT, "EINSATZ", "1,00 €", "#ffffff");
  else if (k === 13) screenDraw(SLOT, "GEWINN!", "0,50 €", Math.floor(t * 6) % 2 ? "#ffe14a" : "#ff6aa8");
  else if (k === 14) { const v = lerp(17.5, 0, smooth(T.s14 + 0.3, T.s15 - 0.2, t)); screenDraw(SLOT, "GUTHABEN", v.toFixed(2).replace(".", ",") + " €", v < 3 ? "#ff6a6a" : "#39ff88"); }
  else if (k >= 15) screenDraw(SLOT, "GUTHABEN", "0,00 €", "#ff6a6a"); else screenDraw(SLOT, "GUTHABEN", cr);
  // Münzen: Jubel (aus dem Automaten) bzw. Einwurf (vom Spieler in den Automaten)
  COINS.forEach((c, i) => { c.visible = false; if (set !== "cas") return;
    if (k === 13 && t > T.feiert - 0.3) { const u = (t - T.feiert + 0.3 - i * 0.04); if (u > 0 && u < 1.4) { c.visible = true; const a = i * 2.4; c.position.set(Math.sin(a) * 0.4 * u, 0.75 + 2.6 * u - 4 * u * u, 0.6 + Math.abs(Math.cos(a)) * 0.6 * u); c.rotation.set(t * 9 + i, t * 5, 0); } }
    if (k === 14 && i < 12) { const u = ((t - T.s14) * 1.6 + i / 12) % 1; if (t - T.s14 > i / 19) { c.visible = true; const A = V(DUP.x - 0.15, 1.05, DUP.z - 0.3), B = V(0.3, 0.74, 0.5); c.position.lerpVectors(A, B, u); c.position.y += Math.sin(u * PI) * 0.25; c.rotation.set(t * 8, i, 0); c.scale.setScalar(1 - 0.5 * u); } } });
  CONF.forEach((c, i) => { c.visible = false; if (set === "cas" && ((k === 12 && t > T.fuenfzig) || k === 13)) { const t0 = k === 12 ? T.fuenfzig : T.s13; const u = ((t - t0) * 0.35 + (i * 0.618) % 1) % 1; c.visible = true; c.position.set(Math.sin(i * 3.7) * 1.6, 2.8 - u * 2.8, 0.6 + Math.cos(i * 2.1) * 1.0); c.rotation.set(t * 4 + i, t * 3 + i * 0.5, 0); } });
  // Gehirn: Dopamin-Teilchen + Leuchten
  const L = dopa(t, k); BR.mat.emissive.set("#ffb020"); BR.mat.emissiveIntensity = set === "brain" ? 0.35 * L : 0;
  DOPA.forEach((s, i) => { const u = (t * (0.25 + 0.5 * L) + i / DOPA.length) % 1, a = i * 2.39 + t * 0.3, e = Math.sin(i * 1.7) * 1.2; s.position.set(BRN.x + Math.cos(a) * Math.cos(e) * (0.6 + u * 2.4), 2.3 + Math.sin(e) * (0.5 + u * 1.6), BRN.z + Math.sin(a) * Math.cos(e) * (0.6 + u * 2.4)); s.material.opacity = set === "brain" && i < DOPA.length * L ? 0.9 * Math.sin(u * PI) : 0; s.scale.setScalar(0.1 + 0.15 * L); });
  GAUGE.visible = false; if (k === 7) { const v = t < T.gewinnen7 - 0.1 ? 0.25 : t < T.davor ? 0.45 : 0.95; gaugeDraw(lerp(0.25, v, smooth(Math.max(T.gewinnen7 - 0.1, t - 0.4), t, t)), t < T.davor ? (t > T.gewinnen7 - 0.1 ? "🏆 Gewinn" : "") : "🎰 kurz davor"); camSign(GAUGE, 0.52, 0.22, 0.34, (t - T.s7) / 0.3); }
  // Taube pickt: erst ruhig, ab „manchmal“ wie verrückt; Futter nur manchmal
  if (set === "lab") { const Tm = T.manchmal, phm = (Tm - T.s9) * 1.4, ph = (Math.min(t, Tm) - T.s9) * 1.4 + Math.max(0, t - Tm) * 4.2; const u = ((ph % 1) + 1) % 1;
    PIG.neck.rotation.x = 0.9 * Math.max(0, Math.sin(u * PI * 2)) ** 2; PIG.g.rotation.y = PI + Math.sin(t * 1.3) * 0.08; KEY.material.emissiveIntensity = u > 0.15 && u < 0.35 ? 1.6 : 0.5;
    const tn = (n) => n < phm ? T.s9 + n / 1.4 : Tm + (n - phm) / 4.2; const won = [2, 9, 15, 23].map(tn);
    GRAINS.forEach((g, i) => { const w = won[Math.floor(i / 6)]; g.visible = t > w; if (!g.visible) return; const u2 = clamp((t - w) / 0.5); g.position.set(LAB.x + 0.3 + Math.sin(i * 2.1) * 0.2 * u2, 0.2 + 0.15 * Math.sin(u2 * PI) - 0.07 * u2, LAB.z - 0.55 + Math.cos(i * 1.3) * 0.12 * u2 + 0.1 * u2); }); }
  else GRAINS.forEach((g) => (g.visible = false));
  PIG.g.visible = set === "lab";
}
// =====================================================================
// Shots
// =====================================================================
const REEL = () => LK(0, 1.3, 0.45);
// 0) Hook: Spieler zieht am Hebel
shot(0, T.s1, (lt, t, d) => camSpline(lt, d, [LK(2.3, 1.55, 3.0), LK(1.5, 1.45, 2.3)], [LK(0.25, 1.15, 0.6)], ease.out, 54, 50));
// 1) POV Walzen: Stopp, Stopp, Stopp
shot(T.s1, T.s2, (lt, t, d) => { camSpline(lt, d, [LK(0, 1.36, 2.1), LK(0, 1.33, 1.8)], [REEL()], ease.sine, 46, 44); for (const s of [T.stopp1, T.stopp2, T.stopp3]) if (IN(s + 0.05, s + 0.3, t)) shakeCam(t, 0.006); });
// 2) Reaktion
shot(T.s2, T.s3, (lt, t, d) => { camSpline(lt, d, [LK(2.4, 1.5, 3.3), LK(2.0, 1.4, 2.9)], [LK(0.4, 1.0, 0.9)], ease.io, 52, 50); sg("knapp", t, T.knapp, 0.66, 0.5); });
// 3) Rauszoomen: Frage
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [LK(1.4, 1.5, 3.0), LK(0.8, 3.2, 6.5), LK(0, 4.4, 9.0)], [LK(0.3, 1.1, 0.6), LK(0, 1.0, -0.5)], ease.io, 50, 56));
// 4) Teaser: Orbit von unten
shot(T.s4, T.s5, (lt, t, d) => orbit(lt, d, LK(0.25, 1.1, 0.5), 0.9, -0.5, 4.4, 4.0, 0.06, 52));
// 5–7) Gehirn
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [LK(BRN.x + 0.6, 2.8, 7.0), LK(BRN.x + 0.2, 2.5, 5.0)], [LK(BRN.x, 2.2, 0)], ease.out, 52, 50); sg("dopa", t, T.dopamin, 0.66, 0.55); });
shot(T.s6, T.s7, (lt, t, d) => { orbit(lt, d, LK(BRN.x, 2.2, 0), -0.5, 0.4, 5.4, 5.0, 0.1, 50); sg("kein", t, T.kein6, 0.66, 0.7); if (t > T.vorfreude) { SIGNS.kein.visible = false; sg("vor", t, T.vorfreude, 0.66, 0.7); } });
shot(T.s7, T.s8, (lt, t, d) => camSpline(lt, d, [LK(BRN.x + 0.2, 2.4, 7.2), LK(BRN.x + 0.6, 2.1, 6.2)], [LK(BRN.x + 0.7, 1.6, 0.2)], ease.io, 54, 52));
// 8) Trick 1
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [LK(-2.4, 1.5, 2.8), LK(-1.8, 1.35, 2.4)], [LK(0.25, 1.1, 0.6)], ease.io, 52, 50); sg("t1", t, T.trick1, 0.68, 0.45); if (t > T.nie) { SIGNS.t1.visible = false; sg("nie", t, T.nie, 0.66, 0.75); } });
// 9) Tauben
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [LK(LAB.x + 1.2, 1.2, LAB.z + 3.2), LK(LAB.x + 0.5, 1.0, LAB.z + 2.5)], [LK(LAB.x - 0.2, 0.6, LAB.z - 0.3)], ease.io, 50, 48); sg("taube", t, T.tauben, 0.66, 0.5); if (t > T.manchmal) { SIGNS.taube.visible = false; sg("manch", t, T.manchmal, 0.66, 0.72); } });
// 10) POV Beinahe-Gewinn
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [LK(-0.1, 1.38, 2.2), LK(0, 1.33, 1.8)], [REEL()], ease.sine, 46, 44); sg("t2", t, T.trick2, 0.68, 0.45); if (t > T.beinahe) { SIGNS.t2.visible = false; sg("beinahe", t, T.beinahe, 0.68, 0.7); } for (const s of [T.sieben1, T.sieben2, T.kirsche10]) if (IN(s + 0.05, s + 0.3, t)) shakeCam(t, 0.006); });
// 11) Gehirn reagiert
shot(T.s11, T.s12, (lt, t, d) => { orbit(lt, d, LK(BRN.x, 2.2, 0), 0.5, -0.3, 5.0, 4.6, 0.25, 50); sg("nochmal", t, T.nochmal, 0.66, 0.5); });
// 12–13) Lichter + Jubel
shot(T.s12, T.s13, (lt, t, d) => { camSpline(lt, d, [LK(0.4, 1.5, 3.8), LK(0.3, 1.4, 3.1)], [LK(0.25, 1.1, 0.5)], ease.io, 52, 50); sg("t3", t, T.trick3, 0.68, 0.45); if (t > T.euro) { SIGNS.t3.visible = false; sg("einsatz", t, T.euro, 0.68, 0.55); } if (t > T.fuenfzig) { SIGNS.einsatz.visible = false; sg("gew", t, T.fuenfzig, 0.68, 0.6); } });
shot(T.s13, T.s14, (lt, t, d) => { orbit(lt, d, LK(0.25, 1.1, 0.6), -0.6, 0.5, 4.6, 4.2, 0.15, 54); sg("minus", t, T.verloren, 0.68, 0.65); if (t > T.feiert) SIGNS.minus.visible = false; });
// 14) Auf Dauer gewinnt der Automat
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [LK(2.6, 3.2, 3.8), LK(1.9, 2.8, 3.2)], [LK(0.25, 0.9, 0.6)], ease.io, 52, 50); sg("haus", t, T.gewinnt14, 0.68, 0.75); });
// 15) Geld weg
shot(T.s15, T.s16, (lt, t, d) => { camSpline(lt, d, [LK(-1.4, 1.4, 3.4), LK(-1.0, 1.3, 3.0)], [LK(0.3, 1.0, 0.9)], ease.io, 52, 50); sg("weg", t, T.weg, 0.68, 0.5); });
// 16–17) Kommentare + Outro (endet wie der Anfang)
shot(T.s16, T.s17, (lt, t, d) => camSpline(lt, d, [LK(0.9, 1.4, 3.8), LK(0.7, 1.3, 3.2)], [LK(0.4, 1.0, 1.0)], ease.sine, 50, 48));
shot(T.s17, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(0.8, 1.35, 3.1), LK(1.6, 1.45, 2.8), LK(2.3, 1.55, 3.0)], [LK(0.4, 1.0, 1.0), LK(0.25, 1.15, 0.6)], ease.io, 48, 54));
