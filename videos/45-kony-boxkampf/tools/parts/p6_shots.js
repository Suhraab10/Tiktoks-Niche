// =====================================================================
// Video 45 „Kony vs. Tätowierer“ – Figuren, Kampf, Kamera, Rendern (reine Funktion von t)
// =====================================================================
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
const ALL = [...OLD, KONY, KONYR, TATT, TATTR, REF, RGIRL, ...FANS];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; const w = c.wide || 1; c.root.scale.set(c.sc * w, c.sc, c.sc * w); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.05, 0.05)); };
const browW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC + 0.5, 0.42)); };
const IN = (a, b, t) => t >= a && t < b;
const UG = -200;
const RX = AX, RY = AY + RH;   // Ringmitte / Ringboden
// ---------- Box-Posen ----------
function guard(c, t, k = 0) { c.arms[0].rotation.set(-2.25 + Math.sin(t * 5 + k) * 0.06, 0, 0.55); c.arms[1].rotation.set(-2.2 + Math.sin(t * 5 + k + 1) * 0.06, 0, -0.55); c.neck.rotation.x = 0.18; c.expr = "angry"; c.root.position.y += Math.abs(Math.sin(t * 6 + k)) * 0.03; c.legs[0].rotation.x = 0.25; c.legs[1].rotation.x = -0.2; }
function punch(c, i, u) { const a = c.arms[i], s = i ? -1 : 1; a.rotation.x = lerp(a.rotation.x, -1.6, u); a.rotation.z = lerp(a.rotation.z, s * 0.12, u); c.root.rotation.y += s * 0.22 * u; }
const jabU = (t, t0, d = 0.22) => { const x = (t - t0) / d; return x < 0 || x > 1 ? 0 : Math.sin(x * Math.PI); };
function hitBack(c, u) { c.neck.rotation.x -= 0.5 * u; c.root.rotation.x -= 0.12 * u; c.expr = u > 0.2 ? "shock" : c.expr; }
function starAt(i, p, t, t0, size = 0.5) { const s = STAR[i]; if (t < t0 || t > t0 + 0.28) return; const u = (t - t0) / 0.28; s.visible = true; s.position.copy(p); s.scale.setScalar(size * (0.6 + u)); s.material.opacity = 1 - u; s.material.rotation = u * 1.2 + i; }
function drops(p, t, t0, dir) { if (t < t0 || t > t0 + 0.6) return; const u = t - t0; SWEATD.forEach((d, i) => { d.visible = true; const a = i * 2.39; d.position.set(p.x + dir.x * u * (1 + (i % 3) * 0.4) + Math.sin(a) * u * 0.6, p.y + u * 1.2 - u * u * 3 + Math.cos(a) * 0.1, p.z + dir.z * u + Math.cos(a) * u * 0.6); }); }
function lie(c, x, z, yaw, u) { c.root.position.set(x, RY + 0.22 * u, z); c.root.rotation.y = yaw; c.root.rotation.x = -1.5 * u; c.arms[0].rotation.set(-2.6 * u, 0, 0.6 * u); c.arms[1].rotation.set(-2.7 * u, 0, -0.5 * u); c.legs[0].rotation.x = -0.3 * u; c.legs[1].rotation.x = 0.2 * u; c.closed = u; c.expr = "neutral"; }
// ---------- Kampf: durchgehende Wege (keine Sprünge), weiche Pose-Übergänge, Handschuhe ohne Durchdringung ----------
function track(keys, t) { if (t <= keys[0][0]) return V(keys[0][1], 0, keys[0][2]); for (let i = 1; i < keys.length; i++) { const a = keys[i - 1], b = keys[i]; if (t < b[0]) { const u = smooth(a[0], b[0], t); return V(lerp(a[1], b[1], u), 0, lerp(a[2], b[2], u)); } } const l = keys[keys.length - 1]; return V(l[1], 0, l[2]); }
const JABS = [[33.85, 1, 1], [34.35, 0, 0], [34.8, 1, 0], [35.2, 0, 1]];   // [Zeit, 1 = Tätowierer schlägt, Arm]
const KF = [-0.78, 0.5], BF = [0.52, 0.5];   // Endstellung (relativ zur Ringmitte)
const KT = () => [[T.sams, -2.3, 2.3], [T.halle + 0.6, -2.3, 2.3], [T.frei + 0.3, -2.2, 0], [T.freiE + 0.3, -2.2, 0], [T.freiE + 1.3, -0.72, 0], [T.tack, -0.72, 0.1], [T.chill - 0.3, -2.25, 0.3], [T.runde + 0.2, -2.25, 0.3], [T.girl + 0.6, -2.3, 2.2], [T.bamm + 0.02, -2.3, 2.2], [T.bamm + 0.45, -2.5, 2.38], [T.move + 0.6, -2.4, 2.3], [T.gw + 0.3, -2.25, 2.1], [T.hocke + 0.2, -2.15, 2.0], [T.haken + 0.2, KF[0] - 0.2, KF[1]], [T.duck + 0.1, KF[0] - 0.5, KF[1]], [T.konter - 0.05, KF[0] - 0.5, KF[1]], [T.konter + 0.2, KF[0] + 0.12, KF[1]], [T.konter + 0.8, KF[0], KF[1]]];
const BT = () => [[T.sams, 2.3, -2.3], [T.halle + 0.6, 2.3, -2.3], [T.frei + 0.3, 2.2, 0], [T.freiE + 0.3, 2.2, 0], [T.freiE + 1.3, 0.72, 0], [T.tack, 0.8, 0.1], [T.chill - 0.3, -0.62, 0.3], [T.runde + 0.2, -0.62, 0.3], [T.girl + 0.6, 2.3, -2.2], [T.guckt, 2.3, -2.2], [T.bamm - 0.3, -1.12, 1.92], [T.erw + 0.2, -1.12, 1.92], [T.move + 1.2, BF[0], BF[1]], [T.konter + 0.15, BF[0] + 0.06, BF[1]], [T.konter + 0.6, BF[0], BF[1]]];
const GT = () => [[T.runde, -1.5, -1.6], [T.girl + 0.4, -1.5, -1.6], [T.guckt, 1.6, 1.0], [T.bamm + 0.8, 2.55, 2.45]];
let KTR, BTR, GTR;
const rP = (p) => V(RX + p.x, RY, p.z);
const lerpAng = (a, b, u) => { let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * u; };
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const gloveW = (c, i) => { c.root.updateMatrixWorld(true); return c.gl[i].localToWorld(V(0, -0.05, 0.03)); };
const gR = (c) => 0.29 * c.sc * (c.wide || 1), hR = (c) => HR * c.sc * (c.wide || 1);
function aimRot(c, i, target) { c.root.updateMatrixWorld(true); const l = c.root.worldToLocal(target.clone()).sub(c.arms[i].position).normalize(); return [Math.atan2(-l.z, -l.y), Math.asin(clamp(l.x, -1, 1))]; }
function clearance(c, i, o) { const g = gloveW(c, i); let m = g.distanceTo(headW(o)) - gR(c) - hR(o); for (const j of [0, 1]) m = Math.min(m, g.distanceTo(gloveW(o, j)) - gR(c) - gR(o)); return m; }
// Schlag: Arm von der aktuellen Pose (Deckung) aufs Ziel, aber nie in Kopf/Handschuhe des Gegners hinein
function punchAt(c, i, target, u, o) { const a = c.arms[i].rotation, b0 = [a.x, a.z], b1 = aimRot(c, i, target); (c.pb || (c.pb = {}))[i] = { b0, o };
  const set = (v) => { a.x = lerp(b0[0], b1[0], v); a.z = lerp(b0[1], b1[1], v); };
  set(u); if (u <= 0 || clearance(c, i, o) >= 0.005) return 0; let lo = 0, hi = u; for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; set(m); if (clearance(c, i, o) >= 0.005) lo = m; else hi = m; } set(lo); return 1; }
function crouch(c, amt, lean = 0) { const al = 0.95 * amt; c.legs.forEach((l, i) => (l.rotation.x = -al - lean + (i ? 1 : -1) * 0.0)); c.root.rotation.x += lean; c.root.position.y -= 0.95 * c.sc * (1 - Math.cos(al)) + 0.06 * c.sc * amt; }
function relaxed(c, t, k = 0) { c.arms[0].rotation.set(-0.35 + Math.sin(t * 2 + k) * 0.05, 0, 0.3); c.arms[1].rotation.set(-0.35 + Math.sin(t * 2 + k + 1) * 0.05, 0, -0.3); }
function stepLegs(c, tr, t) { const p0 = track(tr, t - 0.05), p1 = track(tr, t + 0.05); const sp = p0.distanceTo(p1) / 0.1; if (sp > 0.15) { const a = Math.sin(t * 9 + c.o.seed) * 0.5 * Math.min(1, sp); c.legs[0].rotation.x += a; c.legs[1].rotation.x -= a; c.root.position.y += Math.abs(Math.cos(t * 9 + c.o.seed)) * 0.02 * Math.min(1, sp); } }
function phoneOn(k) { KPHONE.visible = true; k.root.updateMatrixWorld(true); const g = gloveW(k, 1), s = k.arms[1].localToWorld(V(0, 0, 0)); const dir = g.clone().sub(s).normalize(); KPHONE.position.copy(g).addScaledVector(dir, gR(k) + 0.17); KPHONE.up.set(0, 1, 0); KPHONE.lookAt(headW(k)); }
// Phasen: Posen (nur Rotationen) – Positionen kommen aus den Wegen
const PH = [
  [-1, (k, b, t) => { guard(k, t, 0); guard(b, t, 2); k.expr = "laugh"; k.arms[1].rotation.set(-2.9, 0, -0.4 + Math.sin(t * 6) * 0.15); b.expr = "angry"; }],
  [() => T.freiE, (k, b, t) => { guard(k, t, 0); guard(b, t, 2);
    for (const [t0, w, i] of JABS) { const a = w ? b : k, o = w ? k : b; const u = jabU(t, t0, 0.3); if (u && punchAt(a, i, headW(o), u, o)) hitBack(o, 0.45 * u); } }],
  [() => T.tack, (k, b, t) => { guard(b, t, 2); POSE.shield(k, t, 1); k.expr = "fear"; b.expr = "angry"; const f = t * 8; const i = Math.floor(f) % 2; let u = Math.abs(Math.sin(f * Math.PI)) * 0.9;
    for (const [j, t0] of [[0, T.tack1], [1, T.tack1 + 0.25], [0, T.tack1 + 0.5]]) { const hh = jabU(t, t0, 0.3); if (hh) { u = 0; if (punchAt(b, j, headW(k), hh, k)) hitBack(k, hh * 0.8); } }
    if (u) { if (punchAt(b, i, headW(k), u, k)) hitBack(k, 0.25 * u); } }],
  [() => T.chill, (k, b, t) => { POSE.shield(k, t, 0.8); k.expr = "fear"; k.talk = talkAmt(t, "K"); k.neck.rotation.x = 0.1; k.root.rotation.x = -0.1; guard(b, t, 2); b.expr = "smile"; b.arms[0].rotation.x = -1.2; }],
  [() => T.runde, (k, b, t) => { relaxed(k, t, 0); relaxed(b, t, 2); k.expr = "smile"; b.expr = "neutral";
    const gp = rP(track(GTR, t)); const w = smooth(T.girl, T.girl + 0.6, t); if (w > 0) { const kh = headW(k); k.neck.rotation.y = clamp(nAng(yawTo(kh, gp) - k.root.rotation.y) * w, -1.2, 1.2); k.expr = t > T.amena ? "laugh" : "smile"; }
    if (t > T.amena - 0.2) { const u = smooth(T.amena - 0.2, T.amena + 0.3, t); k.arms[0].rotation.set(lerp(-0.35, -1.2, u), 0, lerp(0.3, 1.1, u)); k.arms[1].rotation.set(lerp(-0.35, -1.2, u), 0, lerp(-0.3, -1.1, u)); k.talk = talkAmt(t, "K"); k.root.position.y += Math.abs(Math.sin(t * 8)) * 0.03; } }],
  [() => T.guckt, (k, b, t) => { relaxed(k, t, 0); k.expr = "smile"; const gp = rP(track(GTR, t)); k.neck.rotation.y = clamp(nAng(yawTo(headW(k), gp) - k.root.rotation.y), -1.2, 1.2); k.neck.rotation.z = 0.15; guard(b, t, 2); b.expr = "angry"; }],
  [() => T.bamm - 0.3, (k, b, t) => { relaxed(k, t, 0); k.expr = "smile"; const gp = rP(track(GTR, t)); const hit = smooth(T.bamm - 0.02, T.bamm + 0.12, t); k.neck.rotation.y = clamp(nAng(yawTo(headW(k), gp) - k.root.rotation.y), -1.2, 1.2) * (1 - hit) - 0.5 * hit; k.neck.rotation.z = 0.15 * (1 - hit);
    guard(b, t, 2); b.expr = "angry"; const u = jabU(t, T.bamm - 0.2, 0.5); if (u) punchAt(b, 1, headW(k), u, k); const h = jabU(t, T.bamm, 0.7); if (h) { hitBack(k, h); k.root.rotation.z = -0.15 * h; k.closed = h; k.expr = "shock"; } }],
  [() => T.erw, (k, b, t) => { POSE.shield(k, t, 0.6); k.expr = "shock"; k.neck.rotation.z = Math.sin(t * 5) * 0.15; k.neck.rotation.x = 0.15 + Math.sin(t * 3.4) * 0.1; k.root.rotation.z = Math.sin(t * 2.6) * 0.06; guard(b, t, 2); b.expr = "smile"; }],
  [() => T.move, (k, b, t) => { guard(k, t, 0); k.expr = "smile"; const u = smooth(T.move + 0.4, T.move + 1.2, t); k.arms[1].rotation.set(lerp(-2.2, -3.0, u), 0, lerp(-0.55, -0.18, u)); k.neck.rotation.x = lerp(0.18, -0.1, u); guard(b, t, 2); b.expr = "squint"; }],
  [() => T.gw, (k, b, t) => { const u = smooth(T.gw, T.gw + 0.4, t); crouch(k, 0.75 * u, 0.12 * u); k.arms[1].rotation.set(-2.6, 0, -0.18); k.arms[0].rotation.set(-1.1, 0, 0.45); k.talk = talkAmt(t, "K"); k.expr = "laugh"; k.neck.rotation.x = -0.25; guard(b, t, 2); b.expr = "shock"; }],
  [() => T.hocke, (k, b, t) => { crouch(k, 0.75, 0.12); const ph = t * 7; k.legs[0].rotation.x += Math.sin(ph) * 0.28; k.legs[1].rotation.x -= Math.sin(ph) * 0.28; k.root.rotation.z = Math.sin(ph) * 0.09; k.root.position.y += Math.abs(Math.cos(ph)) * 0.025;
    k.arms[1].rotation.set(-2.6, 0, -0.18 + Math.sin(ph) * 0.04); k.arms[0].rotation.set(-1.1 + Math.sin(ph) * 0.2, 0, 0.45); k.expr = "laugh"; k.neck.rotation.x = -0.3; k.neck.rotation.y = 0.25; guard(b, t, 2); b.expr = "squint"; b.neck.rotation.z = 0.15; }],
  [() => T.haken, (k, b, t) => { const dd = smooth(T.duck - 0.45, T.duck - 0.1, t); crouch(k, lerp(0.75, 1.3, dd), lerp(0.12, 0.42, dd)); k.arms[1].rotation.set(-2.6, 0, -0.18); k.arms[0].rotation.set(-1.0, 0, 0.5); k.expr = dd > 0.5 ? "squint" : "laugh"; k.neck.rotation.x = lerp(-0.3, -0.45, dd);
    guard(b, t, 2); b.expr = "angry"; const w1 = smooth(T.schwing - 0.2, T.schwing + 0.25, t), w2 = smooth(T.duck - 0.3, T.duck + 0.12, t); const th = lerp(lerp(0.3, 1.35, w1), -1.05, w2);
    b.root.rotation.y += lerp(0.25 * w1, -0.55, w2); b.root.updateMatrixWorld(true); const sh = b.arms[0].localToWorld(V(0, 0, 0)); const f = V(Math.sin(b.root.rotation.y), 0, Math.cos(b.root.rotation.y)), s = V(-f.z, 0, f.x);
    const tg = sh.clone().addScaledVector(f, Math.cos(th)).addScaledVector(s, Math.sin(th)).add(V(0, 0.38, 0)); const fo = smooth(T.duck, T.duck + 0.4, t); b.arms[1].rotation.set(lerp(b.arms[1].rotation.x, -0.5, fo), 0, lerp(b.arms[1].rotation.z, -1.25, fo)); if (w1 > 0) punchAt(b, 0, tg, Math.min(1, w1 * 1.3), k); if (w2 > 0.6) b.expr = "shock"; }],
  [() => T.konter, (k, b, t) => { const up = smooth(T.konter - 0.05, T.konter + 0.25, t); crouch(k, lerp(1.3, 0.2, up), lerp(0.42, -0.05, up)); k.arms[1].rotation.set(-3.2, 0, -0.18); k.arms[0].rotation.set(-0.5, 0, 0.3); k.expr = "angry";
    const u = jabU(t, T.konter + 0.1, 0.5); if (u) punchAt(k, 0, headW(b).add(V(0, -0.3, 0)), u, b); guard(b, t, 2); const ob = 1 - smooth(T.konter + 0.6, T.schlag, t); b.arms[1].rotation.set(lerp(-2.2, -0.5, ob), 0, lerp(-0.55, -1.25, ob)); b.arms[0].rotation.set(lerp(-2.25, -0.5, ob), 0, lerp(0.55, 1.25, ob)); b.root.rotation.y -= 0.35 * (1 - smooth(T.konter, T.konter + 0.8, t)); const h = jabU(t, T.konter + 0.3, 0.7); if (h) { b.neck.rotation.x -= 0.7 * h; b.root.rotation.x -= 0.15 * h; b.expr = "shock"; b.closed = h; }
    if (t > T.konter + 0.6) { k.expr = "laugh"; k.neck.rotation.x = -0.15; } }],
  [() => T.schlag, (k, b, t) => { guard(k, t, 0); guard(b, t, 2); k.arms[1].rotation.set(-3.2, 0, -0.18); const u = smooth(T.schlag + 0.1, T.gleich + 0.15, t); if (t > T.gleich + 0.12) { hitBack(k, 1); hitBack(b, 1); k.closed = b.closed = 1; }
    const sk = V(Math.cos(k.root.rotation.y), 0, -Math.sin(k.root.rotation.y)).multiplyScalar(-0.22), sb = V(Math.cos(b.root.rotation.y), 0, -Math.sin(b.root.rotation.y)).multiplyScalar(-0.22);
    punchAt(k, 0, headW(b).add(sk).add(V(0, -0.08, 0)), u, b); punchAt(b, 0, headW(k).add(sb).add(V(0, 0.05, 0)), u, k); }],
  [() => T.boden, (k, b, t) => { const fall = smooth(T.boden, T.boden + 0.9, t); const kp = k.root.position.clone(), bp = b.root.position.clone();
    lie(k, kp.x - 0.3 * fall, kp.z, k.root.rotation.y, fall); lie(b, bp.x + 0.3 * fall, bp.z, b.root.rotation.y, fall);
    if (t > T.frage + 2.2) { const tw = Math.max(0, Math.sin((t - T.frage) * 5)) * smooth(T.frage + 2.2, T.frage + 2.6, t); k.neck.rotation.x = -0.25 * tw; b.arms[1].rotation.x -= 0.4 * tw; } }],
];
const phStart = (i) => (typeof PH[i][0] === "function" ? PH[i][0]() : PH[i][0]);
const nAng = (a) => lerpAng(0, a, 1);
// nach allen Reaktionen/Übergängen: Schlagarme nachjustieren, bis nichts mehr eindringt
function settle(c, o) { for (const i of [0, 1]) { if (clearance(c, i, o) >= 0.005) continue; const a = c.arms[i].rotation, p = c.pb && c.pb[i]; const b0 = p ? p.b0 : [-2.2, i ? -0.55 : 0.55], e0 = [a.x, a.z];
  const set = (v) => { a.x = lerp(b0[0], e0[0], v); a.z = lerp(b0[1], e0[1], v); }; let lo = 0, hi = 1; for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; set(m); if (clearance(c, i, o) >= 0.005) lo = m; else hi = m; } set(lo); } }
function place(t) { const kp = track(KTR, t), bp = track(BTR, t); const k = at(KONYR, RX + kp.x, RY, kp.z, 0), b = at(TATTR, RX + bp.x, RY, bp.z, 0); k.pb = {}; b.pb = {}; TATTR.root.scale.multiplyScalar(0.94);
  // Blick: zum Gegner; in der Pause zur eigenen Ecke; Kony schaut dem Ringgirl hinterher
  const br = smooth(T.runde, T.runde + 0.5, t) * (1 - smooth(T.girl + 0.3, T.girl + 0.9, t));
  const gw = smooth(T.girl + 0.3, T.girl + 1.0, t) * (1 - smooth(T.guckt + 0.3, T.bamm - 0.3, t)) * 0.6;
  k.root.rotation.y = lerpAng(lerpAng(yawTo(kp, bp), yawTo(kp, V(-2.9, 0, 2.9)), br), yawTo(kp, track(GTR, t)), gw);
  b.root.rotation.y = lerpAng(yawTo(bp, kp), yawTo(bp, V(2.9, 0, -2.9)), br); return { k, b }; }
function fighters(t) { if (!KTR) { KTR = KT(); BTR = BT(); GTR = GT(); }
  let i = 0; while (i + 1 < PH.length && t >= phStart(i + 1)) i++;
  const s0 = phStart(i), BL = 0.22;
  let snapK = null, snapB = null;
  if (i > 0 && t - s0 < BL) { const { k, b } = place(s0 - 1e-3); PH[i - 1][1](k, b, s0 - 1e-3); snapK = snap(k); snapB = snap(b); }
  const { k, b } = place(t); PH[i][1](k, b, t);
  if (snapK) { const w = smooth(s0, s0 + BL, t); blendFrom(k, snapK, w); blendFrom(b, snapB, w); }
  stepLegs(k, KTR, t); stepLegs(b, BTR, t); settle(k, b); settle(b, k); if (t > T.move + 0.45) phoneOn(k);
  return { k, b }; }
const PARTS = (c) => [c.root.rotation, c.neck.rotation, c.arms[0].rotation, c.arms[1].rotation, c.legs[0].rotation, c.legs[1].rotation];
function snap(c) { return { r: PARTS(c).map((e) => [e.x, e.y, e.z]), y: c.root.position.y }; }
function blendFrom(c, s, w) { PARTS(c).forEach((e, i) => { e.x = lerpAng(s.r[i][0], e.x, w); e.y = lerpAng(s.r[i][1], e.y, w); e.z = lerpAng(s.r[i][2], e.z, w); }); c.root.position.y = lerp(s.y, c.root.position.y, w); }
let RTR;
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); TATT.arms[1].visible = true; KONYR.arms[1].visible = true; [TMACH, PHONEB, BELL].forEach((o) => (o.visible = false)); BELL.visible = true; STAR.forEach((s) => (s.visible = false)); SWEATD.forEach((d) => (d.visible = false)); POVG.forEach((g) => (g.visible = false)); KPHONE.visible = false; SIGN.visible = false;
  BAG.rotation.set(0, 0, 0);
  // 1) Hook: Kony läuft in der Stadt
  if (t < T.k1) { walkTo(KONY, V(-3.5, 0, 2.4), V(1.5, 0, 2.4), -0.5, 2.0, t, 6.5); KONY.expr = "smile"; if (t > T.stirn) { at(KONY, KONY.root.position.x, 0, 2.4, 0.15); KONY.expr = "smile"; KONY.neck.rotation.x = -0.12; } }
  // 2) Studio: Kony zeigt auf seine Stirn
  if (IN(T.k1 - 0.1, T.tatt, t)) { const c = at(KONY, 79.4, UG, 0.7, 0.1); c.talk = talkAmt(t, "K"); c.expr = "laugh";
    if (t < T.wallah1) { c.arms[0].rotation.set(-2.85, 0, 0.42); c.arms[1].rotation.set(-2.85, 0, -0.42); c.expr = "smile"; } else { c.arms[0].rotation.set(-2.6, 0, 1.0 + Math.sin(t * 9) * 0.2); c.arms[1].rotation.set(-2.6, 0, -1.0 - Math.sin(t * 9 + 1) * 0.2); c.root.position.y += Math.abs(Math.sin(t * 9)) * 0.05; } }
  // 3) Der Tätowierer
  if (IN(T.tatt - 0.1, T.live, t)) { const c = at(TATT, 80.7, UG, -0.4, -0.15); c.expr = "squint"; c.arms[0].rotation.set(-1.35, 0, 1.0); c.arms[1].rotation.set(-1.0, 0, -0.5); TMACH.visible = true; const p = handW(TATT, 1); TMACH.position.copy(p); TMACH.rotation.set(0.4, 0, Math.sin(t * 60) * 0.03);
    if (t > T.legende) { c.expr = "smile"; c.neck.rotation.x = Math.sin((t - T.legende) * 6) * 0.08; } }
  // 4) Kony live im Zimmer
  if (IN(T.live - 0.1, T.views, t)) { const c = at(KONY, 120, UG, -0.5, 0); c.talk = talkAmt(t, "K"); POSE.talk(c, t); c.talk = talkAmt(t, "K"); c.expr = "smile";
    if (t < T.chat) { POSE.wave(c, t); } else if (t > T.null) { c.expr = "laugh"; c.arms[1].rotation.set(-1.7, 0.3, -0.3); c.neck.rotation.y = -0.2; } }
  // 5) Tätowierer schaut aufs Handy
  if (IN(T.views - 0.1, T.ring, t)) { const c = at(TATT, 80.4, UG, 0.2, 0.2); POSE.phoneLook(c, t); c.phone.visible = false; c.expr = t < T.schaut + 0.3 ? "neutral" : "angry"; PHONEB.visible = true; c.root.updateMatrixWorld(true);
    const hp = handW(c, 1).lerp(handW(c, 0), 0.5); PHONEB.position.copy(hp).add(V(0, 0.18, 0.05)); PHONEB.rotation.set(-0.45, c.root.rotation.y, 0);
    if (t > T.tnull) { PHONEB.visible = false; resetPose(c); POSE.selfie(c, t); c.neck.rotation.z = 0; c.arms[0].rotation.set(-1.0, 0, 0.5 + Math.abs(Math.sin(t * 3)) * 0.2); c.talk = talkAmt(t, "T"); c.expr = "angry"; } }
  // 6) Kony lacht am Handy, trainiert
  if (IN(T.deal - 0.1, T.ttrain, t)) { const c = at(KONY, 120, UG, -0.5, 0);
    if (t < T.train) { POSE.selfie(c, t); c.expr = "laugh"; c.talk = talkAmt(t, "K"); }
    else { guard(c, t); const f = t * (t > T.sheesh ? 11 : 5); punch(c, Math.floor(f) % 2, Math.abs(Math.sin(f * Math.PI))); c.expr = t > T.sheesh ? "laugh" : "angry"; c.talk = talkAmt(t, "K"); c.root.position.x += Math.sin(t * 3) * 0.15; } }
  // 7) Tätowierer im Gym mit Sandsack
  if (IN(T.ttrain - 0.1, T.sams, t)) { const c = at(TATT, 160, UG, 0.35, Math.PI); guard(c, t);
    if (t < T.bag) { const f = t * 3.2; const u = Math.abs(Math.sin(f * Math.PI)); punch(c, Math.floor(f) % 2, u); BAG.rotation.x = -0.12 * Math.max(0, Math.sin(f * Math.PI - 0.6)); }
    else if (t < T.konysg) { c.arms[1].rotation.set(-1.55, 0, -0.05); c.arms[0].rotation.set(-1.3, 0, 0.3); c.expr = "squint"; c.neck.rotation.x = 0.1; TMACH.visible = true; TMACH.position.copy(handW(c, 1)); TMACH.rotation.set(-1.4, 0, Math.sin(t * 60) * 0.03); }
    else { at(TATT, 161.0, UG, 0.7, -2.4); guard(c, t); c.expr = "laugh"; POSE.laugh(c, t); const sw = Math.sin((t - T.konysg) * 4) * Math.exp(-(t - T.konysg) * 1.2); BAG.rotation.x = -0.35 * sw; if (t < T.konysg + 0.25) punch(c, 1, jabU(t, T.konysg, 0.25)); } }
  // 8) Arena: ausverkaufte Riesentribüne, Kampf, Ringgirl, Ringrichter
  if (t >= T.sams - 0.1) {
    const hype = t < T.frei || IN(T.gleich, T.zahl, t) || IN(T.konter, T.schlag, t) || IN(T.amena, T.guckt, t) || IN(T.bamm, T.erw, t) || IN(T.gw, T.hocke, t);
    CROWD.update(t, hype);
    FANS.forEach((c, i) => { const side = i % 4, n = Math.floor(i / 4), row = n % 3, col = Math.floor(n / 3); const a = side * Math.PI / 2; const off = -4.2 + col * 2.8 + (row % 2) * 0.9; const d = sD(row) + 0.1;
      const x = RX + Math.sin(a) * d + Math.cos(a) * off, z = Math.cos(a) * d - Math.sin(a) * off; const p = at(c, x, AY + 0.5 + sH(row), z, Math.atan2(RX - x, -z));
      p.expr = hype ? "laugh" : (IN(T.tack, T.chill, t) || IN(T.bamm, T.erw, t) ? "shock" : "smile");
      p.arms[i % 2].rotation.set(-2.6 - Math.sin(t * 7 + i) * 0.3, 0, (i % 2 ? -0.3 : 0.3)); if (hype) { p.arms[1 - (i % 2)].rotation.set(-2.7, 0, i % 2 ? 0.3 : -0.3); p.root.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.08; } });
    const { k, b } = fighters(t);
    // Ringrichter: läuft, nie teleportiert
    if (!RTR) RTR = [[T.sams, 0.1, -2.0], [T.halle + 0.5, 0.1, -2.0], [T.frei - 0.1, 0, -0.9], [T.freiE + 0.5, 0, -0.9], [T.freiE + 1.3, 0.1, -2.0], [T.boden + 0.3, 0.1, -2.0], [T.boden + 1.2, -0.06, -0.95]];
    const rp = track(RTR, t); const r = at(REF, RX + rp.x, RY, rp.z, 0); const mid = k.root.position.clone().lerp(b.root.position, 0.5); r.root.rotation.y = yawTo(r.root.position, mid); r.expr = "neutral"; relaxed(r, t, 4); stepLegs(r, RTR, t);
    if (IN(T.frei - 0.1, T.freiE + 0.4, t)) { r.arms[1].rotation.set(-2.9, 0, -0.2); r.arms[0].rotation.set(-2.9, 0, 0.2); r.talk = talkAmt(t, "R"); }
    if (t > T.boden + 1.1) { r.talk = talkAmt(t, "R"); const c2 = Math.sin((t - T.zahl) * Math.PI / 0.5); r.arms[1].rotation.set(-1.6 - Math.max(0, c2) * 0.9, 0, -0.2); r.expr = "shock"; }
    // Ringgirl mit RUNDE-2-Schild
    if (IN(T.runde, T.move + 0.5, t)) { const gp = track(GTR, t); const g = at(RGIRL, RX + gp.x, RY, gp.z, 0.4); stepLegs(g, GTR, t); g.root.rotation.z = Math.sin(t * 4.5) * 0.06; g.expr = "smile";
      g.arms[0].rotation.set(-2.95, 0, 0.28); g.arms[1].rotation.set(-2.95, 0, -0.28); g.neck.rotation.z = Math.sin(t * 2) * 0.05; SIGN.visible = true; g.root.updateMatrixWorld(true);
      const hp = g.arms[0].localToWorld(V(0, -1.05, 0)).lerp(g.arms[1].localToWorld(V(0, -1.05, 0)), 0.5); SIGN.position.copy(hp).add(V(0, 0.22, 0)); SIGN.rotation.set(0, g.root.rotation.y, g.root.rotation.z * 0.5); }
  }
  LADY.root.visible = true; resetPose(LADY); LADY.arms[1].rotation.set(-2.9, 0, -0.15); LADY.arms[0].rotation.set(-0.2, 0, 0.25); LADY.expr = "smile";
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, sunP = [0, -6, 26]) => S.push({ s, e, f, sunP });
const near = (c, off, fov0 = 44, fov1 = 40, e = ease.sine, look = V(0, -0.05, 0), k = 0.75) => (lt, t, d) => { const h = headW(c); const o2 = off.clone().multiplyScalar(1.9); camSpline(lt, d, [h.clone().add(o2), h.clone().add(o2.clone().multiplyScalar(k))], [h.clone().add(look)], e, fov0, fov1); };
// POV eines Boxers: Kamera im Kopf, eigene Handschuhe vorne im Bild
function pov(me, other, col, t, punches = [0, 0], tgtOff = V(0, 0, 0), fov = 62, back = 0.1) {
  const h = headW(me), o = headW(other).add(tgtOff); const dir = o.clone().sub(h).normalize(); me.root.visible = false;
  camera.position.copy(h).addScaledVector(dir, back); camera.up.set(0, 1, 0); camera.lookAt(o); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const R = V(1, 0, 0).applyQuaternion(camera.quaternion), U = V(0, 1, 0).applyQuaternion(camera.quaternion), F = V(0, 0, -1).applyQuaternion(camera.quaternion);
  POVG.forEach((g, i) => { g.visible = true; g.mat.color.set(col); const s = i ? 1 : -1, ex = punches[i]; g.position.copy(camera.position).addScaledVector(R, s * lerp(0.2, 0.06, ex)).addScaledVector(U, lerp(-0.19, -0.04, ex) + Math.sin(t * 5 + i) * 0.01).addScaledVector(F, 0.36 + ex * 0.45); g.quaternion.copy(camera.quaternion); });
}
// 1) Luftbild → Kony auf der Straße → Stirn-Tattoo
shot(0, T.stirn, (lt, t, d) => camSpline(lt, d, [V(26, 24, 26), V(10, 9, 12), V(1.0, 2.0, 5.6)], [V(0, 0, -4), V(0, 1.6, 2.4), V(KONY.root.position.x, 1.75, 2.4)], ease.io, 56, 46), [0, 2, 30]);
shot(T.stirn, T.k1, (lt, t, d) => { const h = headW(KONY); camSpline(lt, d, [h.clone().add(V(0.15, 0.55, 1.5)), h.clone().add(V(0.05, 0.42, 0.95))], [h.clone().add(V(0, 0.38, 0))], ease.out, 40, 34); }, [0, 3, 20]);
// 2) Studio: Kony zeigt aufs Tattoo
shot(T.k1, T.wallah1, (lt, t, d) => { /*UG*/ near(KONY, V(0.1, 0.05, 1.2), 46, 40, ease.sine, V(0, 0.1, 0))(lt, t, d); hand(t, 0.006); });
shot(T.wallah1, T.tatt, (lt, t, d) => camSpline(lt, d, [V(81.6, UG + 1.2, 2.7), V(81.2, UG + 1.15, 2.5)], [V(79.5, UG + 1.4, 0.6)], ease.sine, 50, 46));
// 3) Tätowierer: Froschperspektive, Details, Legende
shot(T.tatt, T.glatze, (lt, t, d) => camSpline(lt, d, [V(81.2, UG + 0.4, 1.6), V(81.0, UG + 0.45, 1.3)], [V(80.6, UG + 1.9, -0.4)], ease.sine, 54, 50));
shot(T.glatze, T.legende, (lt, t, d) => { /*UG*/ const h = headW(TATT); camSpline(lt, d, [h.clone().add(V(0.4, 0.5, 2.3)), h.clone().add(V(0.4, -0.3, 2.2)), h.clone().add(V(0.4, -0.75, 2.1))], [h.clone().add(V(0, 0.4, 0)), h.clone().add(V(0, -0.35, 0)), h.clone().add(V(0, -0.75, 0))], ease.io, 42, 42); });
shot(T.legende, T.live, (lt, t, d) => { /*UG*/ near(TATT, V(-0.6, -0.5, 1.3), 48, 44, ease.out, V(0, 0, 0))(lt, t, d); });
// 4) Kony geht live
shot(T.live, T.chat, (lt, t, d) => camSpline(lt, d, [V(122.2, UG + 2.3, 2.4), V(121.8, UG + 2.1, 2.2)], [V(120, UG + 1.2, -0.3)], ease.sine, 54, 50));
shot(T.chat, T.views, (lt, t, d) => { /*UG*/ const h = headW(KONY); camSpline(lt, d, [V(120, UG + 1.55, 1.22), V(120, UG + 1.55, 1.12)], [h.clone().add(V(0, -0.2, 0))], ease.sine, 50, 46); hand(t, 0.004); });
// 5) Tätowierer sieht das Video
shot(T.views, T.schaut, (lt, t, d) => { /*UG*/ PHONEB.updateMatrixWorld(true); const p = PHONEB.position.clone(); const n = V(0, 0, 1).applyQuaternion(PHONEB.quaternion); camSpline(lt, d, [p.clone().addScaledVector(n, 0.95), p.clone().addScaledVector(n, 0.75)], [p], ease.out, 46, 44); });
shot(T.schaut, T.tnull, (lt, t, d) => { /*UG*/ near(TATT, V(0.35, 0.05, 1.25), 44, 38, ease.sine, V(0, 0, 0))(lt, t, d); });
shot(T.tnull, (T.tnull + T.ring) / 2 + 0.3, (lt, t, d) => { /*UG*/ TATT.root.updateMatrixWorld(true); const p = TATT.phone.localToWorld(V(0, 0, 0)), h = headW(TATT); TATT.phone.visible = false; TATT.arms[1].visible = false; camera.position.copy(p).addScaledVector(p.clone().sub(h).normalize(), 0.6); camera.up.set(0, 1, 0); camera.lookAt(h.add(V(0, -0.1, 0))); camera.fov = 62; camera.updateProjectionMatrix(); hand(t, 0.005); });
shot((T.tnull + T.ring) / 2 + 0.3, T.ring, (lt, t, d) => { /*UG*/ near(TATT, V(-0.9, -0.1, 0.9), 46, 42, ease.sine, V(0, -0.15, 0))(lt, t, d); });
shot(T.ring, T.deal, (lt, t, d) => { const c = V(-7.2, 3.4, -5.5), n = V(Math.sin(0.45), 0, Math.cos(0.45)); camSpline(lt, d, [c.clone().addScaledVector(n, 6.5).add(V(0, -1.2, 0)), c.clone().addScaledVector(n, 4.6).add(V(0, -0.6, 0))], [c], ease.out, 50, 48); }, [-4, 3, 14]);
// 6) Kony: „Deal, Bro!“ + Training
shot(T.deal, T.train, (lt, t, d) => { /*UG*/ near(KONY, V(-0.7, 0.1, 1.1), 46, 42)(lt, t, d); });
shot(T.train, T.sheesh, (lt, t, d) => camSpline(lt, d, [V(118.0, UG + 1.4, 2.4), V(118.5, UG + 1.3, 2.2)], [V(120, UG + 1.2, -0.4)], ease.sine, 52, 50));
shot(T.sheesh, T.ttrain, (lt, t, d) => { /*UG*/ near(KONY, V(-0.5, -0.2, 1.1), 46, 40, ease.out)(lt, t, d); shakeCam(t, 0.006); });
// 7) Gym
shot(T.ttrain, T.bag, (lt, t, d) => camSpline(lt, d, [V(162.6, UG + 1.3, 1.6), V(162.3, UG + 1.3, 1.3)], [V(160, UG + 1.4, -0.2)], ease.sine, 52, 48));
shot(T.bag, T.konysg, (lt, t, d) => camSpline(lt, d, [V(158.0, UG + 1.6, -0.6), V(158.2, UG + 1.6, -0.5)], [V(160, UG + 1.5, -0.1)], ease.sine, 46, 42));
shot(T.konysg, T.sams, (lt, t, d) => { /*UG*/ const p = BAG.localToWorld(V(0, -0.95, 0)); camSpline(lt, d, [p.clone().add(V(-0.9, 0.1, 2.0)), p.clone().add(V(-0.7, 0.1, 1.7))], [p], ease.out, 46, 42); });
// 8) Arena
const faceDir = (c) => { const y = c.root.rotation.y + c.neck.rotation.y; return V(Math.sin(y), 0, Math.cos(y)); };
const rotY = (v, a) => V(v.x * Math.cos(a) + v.z * Math.sin(a), v.y, -v.x * Math.sin(a) + v.z * Math.cos(a));
const fightMid = () => headW(KONYR).lerp(headW(TATTR), 0.5);
shot(T.sams, T.halle, (lt, t, d) => camSpline(lt, d, [V(RX + 16, AY + 15, 19), V(RX + 11, AY + 11, 14)], [V(RX, RY, 0)], ease.sine, 62, 56));
shot(T.halle, T.frei, (lt, t, d) => camSpline(lt, d, [V(RX - 6.2, AY + 3.6, 6.2), V(RX - 4.6, AY + 3.0, 6.6)], [V(RX + 1, RY + 0.8, -1), V(RX + 1.5, RY + 0.8, -1.5)], ease.sine, 52, 50));
shot(T.frei, T.freiE + 0.6, (lt, t, d) => camSpline(lt, d, [V(RX, RY + 1.2, 4.6), V(RX, RY + 1.3, 3.8)], [V(RX, RY + 1.4, -1.0)], ease.sine, 52, 48));
shot(T.freiE + 0.6, 34.0, (lt, t, d) => { /*UG*/ const a = lerp(-0.4, 0.6, ease.sine(clamp(lt / d))); camera.position.set(RX + Math.sin(a) * 3.0, RY + 1.6, Math.cos(a) * 3.0); camera.lookAt(RX, RY + 1.3, 0); camera.fov = 50; camera.updateProjectionMatrix(); });
shot(34.0, T.tack, (lt, t, d) => { /*UG*/ pov(KONYR, TATTR, "#d81e2c", t, [jabU(t, 34.35, 0.3), jabU(t, 35.2, 0.3)], V(0, -0.1, 0), 62, -0.25); if (jabU(t, 34.8, 0.25)) shakeCam(t, 0.015); });
shot(T.tack, T.tack1, (lt, t, d) => { /*UG*/ const h = headW(TATTR); camSpline(lt, d, [h.clone().add(V(-1.3, -0.3, 1.2)), h.clone().add(V(-1.3, -0.25, 0.9))], [h.clone().add(V(-0.6, -0.2, 0))], ease.sine, 50, 46); shakeCam(t, 0.006); });
shot(T.tack1, T.chill, (lt, t, d) => { /*UG*/ pov(KONYR, TATTR, "#d81e2c", t, [0.15, 0.15], V(0, 0, 0), 64, -0.32); shakeCam(t, 0.01 + (IN(T.tack1, T.tack1 + 0.8, t) ? 0.015 : 0)); });
shot(T.chill, T.runde, (lt, t, d) => { /*UG*/ near(KONYR, V(0.9, 0.05, 1.0), 44, 40)(lt, t, d); });
// Rundenpause: Ringgirl (Kamera fährt mit ihr, durch die Seile)
shot(T.runde, T.amena, (lt, t, d) => { /*UG*/ const g = RGIRL.root.position; const u = clamp(lt / d); camera.position.set(g.x + lerp(-0.6, 0.4, u), RY + 1.7, Math.min(g.z + 3.1, 4.1)); camera.lookAt(g.x, RY + 1.25, g.z); camera.fov = 50; camera.updateProjectionMatrix(); });
shot(T.amena, T.guckt, (lt, t, d) => { /*UG*/ const h = headW(KONYR), f = faceDir(KONYR); camSpline(lt, d, [h.clone().addScaledVector(rotY(f, 0.35), 1.6).add(V(0, 0.05, 0)), h.clone().addScaledVector(rotY(f, 0.3), 1.25)], [h.clone().add(V(0, -0.05, 0))], ease.sine, 44, 40); });
shot(T.guckt, T.bamm, (lt, t, d) => { /*UG*/ const h = headW(KONYR), f = faceDir(KONYR); const p = h.clone().addScaledVector(f, -1.25).addScaledVector(rotY(f, Math.PI / 2), -0.75).add(V(0, 0.3, 0)); camera.position.copy(p); camera.lookAt(h.clone().addScaledVector(f, 3).add(V(0, -0.2, 0))); camera.fov = 52; camera.updateProjectionMatrix(); });
shot(T.bamm, T.erw, (lt, t, d) => { /*UG*/ const m = fightMid(); const n = headW(TATTR).sub(headW(KONYR)); n.y = 0; n.normalize(); const pp = V(n.z, 0, -n.x); if (pp.z > 0) pp.multiplyScalar(-1); camSpline(lt, d, [m.clone().addScaledVector(pp, 2.4).add(V(0, 0.1, 0)), m.clone().addScaledVector(pp, 2.0)], [m], ease.out, 46, 42); if (IN(T.bamm, T.bamm + 0.35, t)) shakeCam(t, 0.03); });
shot(T.erw, T.move, (lt, t, d) => { /*UG*/ near(KONYR, V(0.3, 0.05, -1.3), 46, 42)(lt, t, d); hand(t, 0.008); });
shot(T.move, T.gw, (lt, t, d) => { /*UG*/ const h = headW(KONYR), f = faceDir(KONYR); camSpline(lt, d, [h.clone().addScaledVector(rotY(f, 0.7), 2.0).add(V(0, 0.2, 0)), h.clone().addScaledVector(rotY(f, 0.6), 1.6).add(V(0, 0.3, 0))], [h.clone().add(V(0, 0.3, 0))], ease.sine, 50, 46); });
// Gimble Walk
shot(T.gw, T.hocke, (lt, t, d) => { /*UG*/ const k = KONYR.root.position, f = V(Math.sin(KONYR.root.rotation.y), 0, Math.cos(KONYR.root.rotation.y)); camSpline(lt, d, [k.clone().addScaledVector(rotY(f, 0.45), 1.9).add(V(0, 0.3, 0)), k.clone().addScaledVector(rotY(f, 0.35), 1.6).add(V(0, 0.25, 0))], [headW(KONYR).add(V(0, 0.25, 0))], ease.out, 58, 54); });
shot(T.hocke, T.filmt, (lt, t, d) => { /*UG*/ pov(TATTR, KONYR, "#2350e0", t, [0, 0], V(0, -0.15, 0), 60, -0.3); });
shot(T.filmt, T.haken, (lt, t, d) => { /*UG*/ KPHONE.updateMatrixWorld(true); const p = KPHONE.position.clone(), h = headW(KONYR); KPHONE.visible = false; KONYR.arms[1].visible = false; camera.position.copy(p).addScaledVector(p.clone().sub(h).normalize(), 0.45); camera.up.set(0, 1, 0); camera.lookAt(h.addScaledVector(faceDir(KONYR), 0.25).add(V(0, -0.1, 0))); camera.fov = 72; camera.updateProjectionMatrix(); hand(t, 0.006); });
shot(T.haken, T.konter, (lt, t, d) => { /*UG*/ const m = V(RX + (KF[0] + BF[0]) / 2, RY + 1.0, 0.5); camSpline(lt, d, [m.clone().add(V(-0.3, 0.15, 2.6)), m.clone().add(V(-0.2, 0.1, 2.5))], [m.clone().add(V(-0.2, -0.1, 0))], ease.sine, 66, 62); });
shot(T.konter, T.schlag, (lt, t, d) => { /*UG*/ const hb = headW(TATTR); const m = V(RX + (KF[0] + BF[0]) / 2, RY, 0.5); camSpline(lt, d, [m.clone().add(V(-0.35, 0.45, 1.5)), m.clone().add(V(-0.3, 0.5, 1.35))], [hb.clone().add(V(-0.15, -0.25, 0))], ease.out, 52, 48); if (IN(T.konter + 0.15, T.konter + 0.45, t)) shakeCam(t, 0.02); });
shot(T.schlag, T.boden, (lt, t, d) => { /*UG*/ const c = fightMid(); const a = lerp(-1.2, 0.2, ease.sine(clamp(lt / d))); camera.position.set(c.x + Math.sin(a) * 2.1, c.y + 0.1, c.z + Math.cos(a) * 2.1); camera.lookAt(c); camera.fov = 46; camera.updateProjectionMatrix(); if (IN(T.gleich + 0.1, T.gleich + 0.5, t)) shakeCam(t, 0.03); });
const LM = () => V(RX + (KF[0] + BF[0]) / 2, RY, 0.5);
shot(T.boden, T.zahl, (lt, t, d) => { const c = LM(); camSpline(lt, d, [c.clone().add(V(2.4, 2.4, 1.6)), c.clone().add(V(2.0, 2.8, 1.4))], [c.clone().add(V(0, 0.2, 0))], ease.sine, 54, 52); });
shot(T.zahl, T.frage, (lt, t, d) => { /*UG*/ const h = headW(KONYR); camSpline(lt, d, [h.clone().add(V(0, 0.1, 0)), h.clone().add(V(0, 0.12, 0))], [headW(REF).add(V(0, 0.3, 0))], ease.sine, 64, 60); KONYR.root.visible = false; KPHONE.visible = false; hand(t, 0.012); });
shot(T.frage, DURATION + 1, (lt, t, d) => { /*UG*/ const c = LM(); const u = ease.out(clamp(lt / 6)); camera.position.set(c.x + 0.01, c.y + lerp(3.6, 6.4, u), c.z + 0.01); camera.up.set(-1, 0, 0); camera.lookAt(c); camera.up.set(0, 1, 0); camera.fov = 50; camera.updateProjectionMatrix(); });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  cast(t);
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const ug = camera.position.y < -100; sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); sun.intensity = ug ? 0.35 : 2.1; hemi.intensity = ug ? 0.35 : 0.8; TOWN.environmentIntensity = ug ? 0.15 : 0.3;
  const arena = ug && camera.position.x > 250; if (arena) { hemi.intensity = 0.2; TOWN.environmentIntensity = 0.12; g.vig.value = 0.45; }
  // Treffer-Effekte im Ring
  if (t > T.frei) { const kh = headW(KONYR), bh = headW(TATTR);
    for (const [t0, p, i] of [[JABS[0][0] + 0.12, kh, 0], [JABS[1][0] + 0.12, bh, 1], [JABS[2][0] + 0.12, kh, 2], [JABS[3][0] + 0.12, bh, 0], [T.tack1 + 0.12, kh, 0], [T.tack1 + 0.37, kh, 1], [T.tack1 + 0.62, kh, 2], [T.bamm + 0.05, kh, 0], [T.konter + 0.33, bh, 1], [T.gleich + 0.12, kh, 0], [T.gleich + 0.12, bh, 1]]) starAt(i, p.clone().add(V(0, 0.05, 0)), t, t0, 0.7);
    drops(kh, t, T.bamm + 0.05, V(-1, 0, 0.3)); if (t > T.konter) drops(bh, t, T.konter + 0.33, V(1, 0, -0.3)); if (t > T.gleich) drops(bh, t, T.gleich + 0.12, V(1, 0, -0.3)); }
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.freiE, 0.25, 0.3, "#ffffff"); for (const t0 of [T.tack1 + 0.12, T.tack1 + 0.37, T.tack1 + 0.62, T.bamm + 0.05, T.konter + 0.33]) fl(t0, 0.15, 0.35, "#ffffff"); fl(T.gleich + 0.12, 0.3, 0.45, "#ffffff"); fl(T.gw + 0.1, 0.2, 0.3, "#ffe0a0");
  if (t > T.gleich + 0.12 && t < T.gleich + 0.5) g.rgb.value = 0.8 * (1 - (t - T.gleich - 0.12) / 0.38);
  if (IN(T.move, T.gw, t)) { g.dark.value = 0.3 * smooth(T.move, T.move + 0.6, t); g.warm.value = 0.2; }
  if (IN(T.amena, T.guckt + 0.5, t)) { g.warm.value = 0.35; }
  if (IN(T.zahl, T.frage, t)) { g.vig.value = 0.7; g.rgb.value = 0.15; }
  if (t >= T.teil) { const u = smooth(T.teil, T.teil + 0.4, t); g.sat.value = lerp(1.12, 0.25, u); g.dark.value = 0.25 * u; }
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.95;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
// Kollisionsprüfung: kleinster Abstand Handschuh↔Kopf / Handschuh↔Handschuh / Körper↔Körper im Kampf
window.CLIP = (t0, t1, dt = 1 / 30) => { const out = []; for (let t = t0; t < t1; t += dt) { cast(t); const k = KONYR, b = TATTR; if (!k.root.visible || !b.root.visible) continue; let m = 9, what = "";
  for (const [c, o] of [[k, b], [b, k]]) for (const i of [0, 1]) { const g = gloveW(c, i); const dh = g.distanceTo(headW(o)) - gR(c) - hR(o); if (dh < m) { m = dh; what = (c === k ? "K" : "T") + i + ">head"; } for (const j of [0, 1]) { const dg = g.distanceTo(gloveW(o, j)) - gR(c) - gR(o); if (dg < m) { m = dg; what = (c === k ? "K" : "T") + i + ">gl" + j; } } }
  const dh2 = headW(k).distanceTo(headW(b)) - hR(k) - hR(b); if (dh2 < m) { m = dh2; what = "heads"; }
  const kp = k.root.position, bp = b.root.position; const db = Math.hypot(kp.x - bp.x, kp.z - bp.z) - 0.85; if (db < m) { m = db; what = "bodies"; }
  let h = 9; for (const [c, o] of [[k, b], [b, k]]) for (const i of [0, 1]) h = Math.min(h, gloveW(c, i).distanceTo(headW(o)) - gR(c) - hR(o)); out.push([+t.toFixed(2), +m.toFixed(3), what, +h.toFixed(3)]); } return out; };
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
