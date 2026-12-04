// ===== Shots Video 13: POV – Dein Flugzeug stürzt ab =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
const camFace = (x, hy, z0, sy = 780, r = 0, sh = 0, sk = 0) => { const z = z0 * 1.3 + Math.max(0, z0 - 1) * 0.6; setCam(x, hy + (960 - sy) / z, z, r, sh, sk); };
let RED = 0; // roter Alarm-Puls (Bildschirm)
// Höhe in Metern über die Zeit (für Höhenmesser)
function ALT(t) {
  const K = [[0, 10000], [T.faellt, 10000], [T.hoehe, 9400], [T.unter, 3200], [T.mayday, 1500], [T.tower, 900], [T.schreien, 520], [T.m300, 300], [T.m100, 100], [T.m50, 50], [T.nase, 30], [T.aufprall, 0]];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], clamp((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
  return 0;
}
// Standard-Cockpit-Kamera (Pilotensitz links)
const cockCam = (o = {}) => { setCam((o.x ?? 0), (o.y ?? -1000), o.z ?? 0.75, o.r || 0, o.shake || 0, 3); applyCam(); };
function cup(x, y, s = 1, tilt = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s); shape([[-30, -50], [30, -50], [24, 20], [-24, 20]], "#f6f3ec", { lw: 5 }); flat([[-28, -40], [28, -40], [27, -30], [-27, -30]], "#6a3a1a", 0.9); line([[30, -36], [48, -30], [46, -6], [26, 0]], { lw: 5 }); if (TNOW < T.knall) for (let k = 0; k < 2; k++) { const u = (TNOW * 0.8 + k * 0.5) % 1; line([[-8 + k * 16, -60 - u * 60], [-2 + k * 16 + Math.sin(u * 9) * 8, -90 - u * 60]], { lw: 3.5, stroke: "#ffffff", alpha: 1 - u }); } ctx.restore(); }
function mic(x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(-34, -150, 68, 150, 26, "#2a2a2e", { lw: 5 }); for (let k = 0; k < 4; k++) line([[-20, -130 + k * 14], [20, -130 + k * 14]], { lw: 3, stroke: "#6a6a70" }); rect(-10, -20, 20, 50, "#2a2a2e", { lw: 4 }); line([[0, 30], [60, 120], [120, 140]], { lw: 6, stroke: "#2a2a2e" }); ctx.restore(); }
function comic(str, x, y, size, rot, a, col = "#f2c94a") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font: "Nunito", weight: "900", fill: col, stroke: "#3b1d16", sw: size * 0.2, rot }); ctx.restore(); }
function boomBurst(x, y, s, u) { if (u <= 0 || u >= 1) return; const a = 1 - u; for (let k = 0; k < 12; k++) { const an = k / 12 * 6.283 + hash(k, 1, 7), r = (60 + 380 * eout(u)) * s; ell(x + Math.cos(an) * r, y + Math.sin(an) * r, (70 + 60 * u) * s, (60 + 50 * u) * s, k % 3 === 0 ? "#f6e27a" : k % 3 === 1 ? "#f2a33a" : "#e8553a", { lw: 5, alpha: a }); } ell(x, y, 160 * s * (1 + u), 150 * s * (1 + u), "#fff6d8", { lw: 0, alpha: a * a }); }
const BASE = { bank: 0, pitch: 0, mode: "cruise", alt: 10000 };
const co = (o) => o; // Lesbarkeit
function flood(level, t) { screen(); if (level <= 0) return; const y0 = H - level * H; ctx.save(); ctx.globalAlpha = 0.72; const p = [[0, H]]; for (let x = 0; x <= W; x += 40) p.push([x, y0 + Math.sin(x * 0.012 + t * 4) * 18 + Math.sin(x * 0.03 - t * 6) * 8]); p.push([W, H]); shape(p, "#4f86a8", { lw: 6, stroke: "#d6e6ef" }); ctx.restore();
  for (let i = 0; i < 4; i++) { const x = 120 + i * 260 + Math.sin(t * 3 + i) * 20, top = 1000 + (i % 2) * 120; ctx.save(); ctx.globalAlpha = 0.6; tube([[x, top], [x + 10, (y0 + top) / 2], [x - 10, y0]], 30 + i * 6, 40, "#8fc0da", { lw: 4, stroke: "#d6e6ef" }); ctx.restore(); }
  for (let i = 0; i < 18; i++) { const x = (i * 97 + t * 40) % W, y = y0 + 40 + ((i * 131 - t * 260) % 400 + 400) % 400; ell(x, y, 10, 10, null, { lw: 3, stroke: "#d6e6ef" }); } }
// ---------- 0: Titel – Flugzeug stürzt durch die Wolken ----------
S(0, T.t1, (t, lt) => {
  setCam(80, -60, 0.55, 0, 1.4, 1); applyCam();
  sky("#3d4f73", "#9aa9bd", -3000, 2000);
  for (let i = 0; i < 9; i++) { const y = ((i * 520 - t * 1600) % 4200 + 4200) % 4200 - 2100; cloud(-1400 + hash(i, 1, 2) * 2800, y, 3 + hash(i, 2, 2) * 2, "#d7dde6"); }
  ctx.save(); ctx.translate(0, 0); ctx.rotate(0.38 + Math.sin(t * 5) * 0.02);
  smokeTrail(-170, 172, 12, 1, t, "#3a3a40"); planeSide({ fire: 1, engShake: true });
  ctx.restore();
  speedLines && null;
  for (let i = 0; i < 14; i++) { const x = -900 + hash(i, 3, 3) * 1800, y = ((i * 300 - t * 3000) % 3400 + 3400) % 3400 - 1700; line([[x, y], [x, y + 260]], { lw: 4, stroke: "#ffffff", alpha: 0.4 }); }
  RED = 0.25 * (0.5 + 0.5 * Math.sin(t * 12));
});
// ---------- 1: Cockpit, alles ruhig ----------
S(T.t1, T.pass, (t, lt) => {
  cockCam({ x: -60 + lt * 20, z: 0.74 + lt * 0.01 });
  cockpit({ ...BASE, co: { smile: 0.5, look: [-0.8, 0.1] } }); pilotHands({});
});
// ---------- 2: Kabine ruhig ----------
S(T.pass, T.hoch, (t, lt) => { setCam(0, -520, 0.78 + lt * 0.03); applyCam(); cabin({ mood: "calm" }); }, { whip: 1 });
// ---------- 3: Außen – über den Wolken ----------
S(T.hoch, T.ruhig, (t, lt) => {
  setCam(lt * 40, -100, 0.62 + lt * 0.02); applyCam();
  sky("#4f8fd0", "#dcebf3", -3000, 600); cloudSea(t, 500, 500);
  ctx.save(); ctx.translate(0, Math.sin(t * 1.5) * 12); planeSide({}); ctx.restore();
}, { whip: -1 });
// ---------- 4: Cockpit – Kaffee ----------
S(T.ruhig, T.knall, (t, lt) => {
  camFace(600, -1150, 1.05 - lt * 0.02, 760); applyCam();
  cockpit({ ...BASE, co: { x: 600, y: -300, s: 1.6, turn: -0.5, smile: 0.8, teeth: 1, look: [-0.6, 0.1], armL: { a: -0.5, b: -1.4, h: "open" }, extra: (R, AL) => cup(AL.w[0] - 10, AL.w[1] - 30, 1) } });
});
// ---------- 5: Knall – Triebwerk explodiert ----------
S(T.knall, T.zittert, (t, lt) => {
  setCam(-60, 140, 1.05 - lt * 0.15, 0, 3, 5); applyCam();
  sky("#4f8fd0", "#dcebf3", -3000, 600); cloudSea(t, 500, 500);
  const f = clamp(lt / 0.25);
  smokeTrail(-170, 172, 10, f, t, "#3a3a40"); planeSide({ fire: f, engShake: true }); boomBurst(-20, 172, 1.4, lt / 0.7);
  comic("BUMM!", 260, -330, 150, -0.1, eout(clamp(lt / 0.12)) * (1 - ramp(lt, 0.6, 0.8)), "#ffd04a");
  screen(); ctx.fillStyle = "#fff6d8"; ctx.globalAlpha = (1 - clamp(lt / 0.18)) * 0.9; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
});
// ---------- 6: Cockpit zittert, Alarm ----------
S(T.zittert, T.brennt, (t, lt) => {
  cockCam({ x: -40, z: 0.78, shake: 3.5, r: Math.sin(t * 9) * 0.02 });
  cockpit({ ...BASE, bank: 0.08 * Math.sin(t * 4), alarm: true, fire2: true, co: { smile: -0.6, eyeS: 1.3, browUp: 1, mo: 0.4, look: [-0.5, -0.2], armL: { a: -0.5, b: -1.2, h: "open" }, armR: { a: 0.6, b: 0.4, h: "open" } } });
  pilotHands({ bank: 0.08 * Math.sin(t * 4) });
  RED = 0.35 * (Math.floor(t * 4) % 2 ? 1 : 0.2);
});
// ---------- 7: Copilotin – Triebwerk zwei brennt ----------
S(T.brennt, T.hebel, (t, lt) => {
  camFace(600, -1150, 1.25, 760, 0, 1.6, 2); applyCam();
  cockpit({ ...BASE, alarm: true, fire2: true, co: { x: 600, y: -300, s: 1.6, turn: -0.35, mo: 0.6 + 0.2 * Math.sin(t * 14), smile: -0.8, teeth: 1, eyeS: 1.35, pupil: 0.6, browUp: 1, sweat: 1, look: [-0.5, 0], armL: { a: -2.0, b: -0.2, h: "point" } } });
  RED = 0.3 * (Math.floor(t * 4) % 2 ? 1 : 0.2);
}, { whip: 1 });
// ---------- 8: Feuerhebel ziehen (POV) ----------
S(T.hebel, T.ruhe, (t, lt) => {
  setCam(150, -690, 1.9 - lt * 0.06, 0, 1.2, 4); applyCam();
  const pull = eio(ramp(lt, 0.5, 1.0));
  cockpit({ ...BASE, alarm: lt < 1.3, fire2: lt < 1.3, pull2: pull, noCo: true });
  const p = toScreen(150, -680 + pull * 40);
  screen(); povArm(1, p[0] + 30, p[1] + 60 + pull * 60, "fist", { sleeve: "#24304d" });
  comic("ZIEH!", 540, 520, 110, 0.08, eout(ramp(lt, 0.5, 0.65)) * (1 - ramp(lt, 1.3, 1.6)), "#f6f1e6");
  RED = lt < 1.3 ? 0.3 * (Math.floor(t * 4) % 2 ? 1 : 0.2) : 0;
});
// ---------- 9: Kurz Ruhe … dann fällt Triebwerk eins aus ----------
S(T.ruhe, T.faellt, (t, lt) => {
  const late = t > T.dann;
  setCam(lerp(-200, 120, eio(clamp(lt / 2))), lerp(-880, -470, eio(clamp(lt / 2))), lerp(0.85, 1.6, eio(clamp(lt / 2)))); applyCam();
  cockpit({ ...BASE, off2: true, fail1: t > T.dann + 0.35, co: { smile: -0.3, look: [-0.3, 0.3], open: 0.8 } });
  if (lt < 1.4) pilotHands({});
});
// ---------- 10: Außen – Triebwerk eins stirbt, Nase sinkt ----------
S(T.faellt, T.hoehe, (t, lt) => {
  setCam(0, -60, 0.6, 0, 1.2, 2); applyCam();
  sky("#4f8fd0", "#dcebf3", -3000, 600);
  const dive = eio(clamp(lt / 1.6)) * 0.3;
  ctx.save(); ctx.translate(0, -lt * 30); cloudSea(t, 500 - lt * 120, 500); ctx.restore();
  ctx.save(); ctx.rotate(dive); smokeTrail(-170, 172, 10, 0.6, t, "#5a5a60"); planeSide({}); ctx.restore();
  comic("STILLE.", 0, -620, 120, -0.05, eout(ramp(lt, 0.3, 0.5)), "#f6f1e6");
}, { whip: -1 });
// ---------- 11: Wir verlieren Höhe ----------
S(T.hoehe, T.schub, (t, lt) => {
  cockCam({ x: 220, y: -900, z: 0.95, shake: 2.2, r: -0.03 });
  const alt = ALT(t);
  cockpit({ ...BASE, pitch: -140, bank: -0.06, alt, alarm: true, fail1: true, off2: true, dead: 0, co: { mo: 0.5, smile: -0.7, teeth: 1, eyeS: 1.3, browUp: 1, sweat: 1, look: [-0.5, 0], armL: { a: -0.9, b: -1.4, h: "open" }, armR: { a: 0.9, b: 1.4, h: "open" } } });
  pilotHands({ bank: -0.06 });
  RED = 0.28 * (Math.floor(t * 4) % 2 ? 1 : 0.2);
});
// ---------- 12: Kein Schub, kein Flughafen (Bildschirme) ----------
S(T.schub, T.unter, (t, lt) => {
  const z = lt < 1.2 ? 0 : 1;
  if (!z) setCam(125, -410, 2.4 - lt * 0.1, 0, 0.6, 1); else setCam(-235, -410, 2.4 - (lt - 1.2) * 0.1, 0, 0.6, 1);
  applyCam();
  cockpit({ ...BASE, alt: ALT(t), fail1: true, off2: true, airport: true, noCo: true });
  if (z) { screen(); const a = eout(ramp(lt, 1.4, 1.6)); comic("✕", 640, 760, 260, 0, a, "#ff4a3a"); comic("ZU WEIT!", 540, 1000, 110, -0.06, a, "#f6f1e6"); }
}, { whip: 1 });
// ---------- 13: Unter dir: Stadt + Fluss (durch die Scheibe) ----------
S(T.unter, T.mayday, (t, lt) => {
  cockCam({ x: 0, y: -1150, z: 1.05 + lt * 0.04, shake: 1.2 });
  cockpit({ ...BASE, mode: "ground", h: 520 - lt * 40, fwd: lt * 300, pitch: 80, bank: 0.05, alt: ALT(t), fail1: true, off2: true, co: { look: [0.2, 0.6], smile: -0.4, eyeS: 1.2 } });
  pilotHands({ bank: 0.05 });
}, { whip: -1 });
// ---------- 14: Mayday! (POV, Funkknopf) ----------
S(T.mayday, T.landen, (t, lt) => {
  cockCam({ x: -150, y: -900, z: 0.9, shake: 2.2 });
  const o = { ...BASE, mode: "ground", h: 470 - lt * 40, fwd: 1200 + lt * 300, pitch: 60, bank: 0.04 * Math.sin(t * 2), alt: ALT(t), alarm: true, fail1: true, off2: true, ptt: true, co: { look: [-0.7, 0], smile: -0.5, eyeS: 1.2, browUp: 0.6 } };
  cockpit(o); pilotHands({ bank: o.bank, poseL: "fist", poseR: "point" });
  RED = 0.22 * (Math.floor(t * 4) % 2 ? 1 : 0.2);
  screen(); comic("MAYDAY!", 540, 330, 120, -0.05, eout(ramp(lt, 0.05, 0.2)) * (1 - ramp(lt, 2.0, 2.4)), "#ff5a4a");
});
// ---------- 15: Wir landen auf dem Fluss (Blick nach vorn) ----------
S(T.landen, T.tower, (t, lt) => {
  cockCam({ x: 0, y: -1150, z: 1.25 + lt * 0.08, shake: 1.6 });
  cockpit({ ...BASE, mode: "ground", h: 330 - lt * 30, fwd: 2300 + lt * 400, pitch: 40, alt: ALT(t), fail1: true, off2: true, noCo: true });
  pilotHands({});
}, { whip: 1 });
// ---------- 16: Tower ----------
S(T.tower, T.zeit, (t, lt) => {
  camFace(250, -1150, 1.1 + lt * 0.08, 760, 0, 0.6, 2); applyCam();
  towerRoom({ plane: true, mid: () => CC("lotse", { x: 250, y: -150, s: 1.45, turn: -0.2, smile: -0.6, teeth: 1, eyeS: 1.35, pupil: 0.6, browUp: 1, sweat: 1, look: [-0.3, 0.1], armL: { a: -2.4, b: -1.0, h: "open" }, armR: { a: 0.3, b: -0.3, h: "open" } }, "T") });
}, { whip: -1 });
// ---------- 17: Mikrofon für die Kabine ----------
S(T.zeit, T.mikro, (t, lt) => {
  cockCam({ x: -150, y: -900, z: 0.9, shake: 1.2 });
  cockpit({ ...BASE, mode: "ground", h: 300 - lt * 20, fwd: 3200 + lt * 300, pitch: 40, alt: ALT(t), fail1: true, off2: true, co: { look: [-0.6, 0.2], smile: -0.4, eyeS: 1.2 } });
  const grab = eio(ramp(lt, 0.4, 1.2));
  pilotHands({ noR: true });
  screen(); const x = lerp(1060, 760, grab), y = lerp(1760, 1280, grab); povArm(1, x, y, "fist", { sleeve: "#24304d" }); mic(x - 10, y - 40, 2.2, -0.3);
});
// ---------- 18: Kabine – der Kapitän spricht ----------
S(T.mikro, T.fest, (t, lt) => { setCam(0, -520, 0.8 + lt * 0.04, 0, 1, 2); applyCam(); cabin({ mood: "up" }); screen(); comic("FESTHALTEN!", 540, 420, 120, -0.05, eout(ramp(lt, 0.6, 0.8)), "#ff5a4a"); }, { whip: 1 });
S(T.fest, T.schreien, (t, lt) => { setCam(0, -520, 0.9, 0, 2.5, 2); applyCam(); cabin({ mood: "brace", masks: clamp(lt / 0.4) }); RED = 0.15; });
// ---------- 19: Passagiere schreien ----------
S(T.schreien, T.naeher, (t, lt) => { setCam(0, -560, 1.0 + lt * 0.05, 0.03 * Math.sin(t * 3), 3, 2); applyCam(); cabin({ mood: "panic", masks: 1 }); RED = 0.18 * (Math.floor(t * 4) % 2 ? 1 : 0.3); }, { whip: -1 });
// ---------- 20: Außen – tief über dem Fluss ----------
S(T.naeher, T.m300, (t, lt) => {
  setCam(lt * 160, -500, 0.5, 0, 1, 2); applyCam();
  riverSide({ bridge: 900 });
  ctx.save(); ctx.translate(-300 + lt * 420, -900 + lt * 60); ctx.scale(0.55, 0.55); ctx.rotate(0.06); smokeTrail(-170, 172, 8, 0.5, t, "#6a6a70"); planeSide({}); ctx.restore();
}, { whip: 1 });
// ---------- 21: 300 … 100 … 50 ----------
S(T.m300, T.m100, (t, lt) => {
  cockCam({ x: 0, y: -1100, z: 1.0 + lt * 0.12, shake: 1.6 });
  cockpit({ ...BASE, mode: "ground", h: 190 - lt * 90, fwd: 4400 + lt * 500, pitch: 30, alt: ALT(t), fail1: true, off2: true, noCo: true }); pilotHands({});
  RED = 0.18 * (Math.floor(t * 4) % 2 ? 1 : 0.3);
});
S(T.m100, T.m50, (t, lt) => {
  setCam(495, -410, 2.8 + lt * 0.2, 0, 1.2, 2); applyCam();
  cockpit({ ...BASE, mode: "water", pitch: 20, alt: ALT(t), alarm: true, fail1: true, off2: true, noCo: true });
  RED = 0.22 * (Math.floor(t * 4) % 2 ? 1 : 0.3);
}, { whip: -1 });
S(T.m50, T.nase, (t, lt) => {
  cockCam({ x: 0, y: -1150, z: 1.2 + lt * 0.2, shake: 2.2 });
  cockpit({ ...BASE, mode: "water", pitch: -40, alt: ALT(t), alarm: true, fail1: true, off2: true, noCo: true }); pilotHands({});
  RED = 0.25 * (Math.floor(t * 4) % 2 ? 1 : 0.3);
}, { whip: 1 });
// ---------- 22: Nase hoch … ganz ruhig (Zeitlupe, Hände ziehen) ----------
S(T.nase, T.aufprall, (t, lt) => {
  const u = eio(clamp(lt / 1.8));
  cockCam({ x: -250, y: -760, z: 0.95 + u * 0.15, shake: 0.6 });
  cockpit({ ...BASE, mode: "water", pitch: lerp(-40, 260, u), yoke: u * 1.6, alt: ALT(t), fail1: true, off2: true, co: { look: [0, 0.4], smile: -0.3, eyeS: 1.1, open: 0.9 } });
  pilotHands({ yoke: u * 1.6 });
  screen(); const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1100); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.5)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
});
// ---------- 23: Aufprall (außen) ----------
S(T.aufprall, T.wasser, (t, lt) => {
  setCam(80, -300, 0.62, 0, 4, 3); applyCam();
  riverSide({});
  ctx.save(); ctx.translate(0, -180); ctx.scale(0.7, 0.7); ctx.rotate(-0.12 + lt * 0.15); planeSide({}); ctx.restore();
  splash(-60, -130, 1.3, lt / 0.9); splash(420, -130, 1.0, (lt - 0.1) / 0.8);
  comic("PLATSCH!", 0, -900, 140, -0.08, eout(clamp(lt / 0.12)), "#f6f1e6");
});
S(T.wasser, T.stille, (t, lt) => {
  cockCam({ x: 0, y: -1050, z: 0.9, shake: 3 * (1 - clamp(lt / 1.2)), r: 0.04 * Math.sin(t * 5) * (1 - clamp(lt / 1.2)) });
  cockpit({ ...BASE, mode: "water", pitch: 120, splash: 1 - clamp(lt / 0.9), drops: 1, alt: 0, fail1: true, off2: true, co: { look: [-0.2, 0.4], smile: -0.5, eyeS: 1.25, open: 1, hdy: 10 } });
  pilotHands({}); flood(ramp(lt, 0.5, 2.4) * 0.14, t);
}, { whip: 1 });
// ---------- 24: Stille ----------
S(T.stille, T.um, (t, lt) => {
  cockCam({ x: -100, y: -950, z: 0.85 + lt * 0.03 });
  cockpit({ ...BASE, mode: "water", pitch: 140, drops: 0.7, alt: 0, dead: 0.6, fail1: true, off2: true, co: { look: [0, 0.6], smile: -0.2, open: 0.6 } });
  pilotHands({ poseL: "open", poseR: "open" }); flood(0.14 + ramp(lt, 0, 2.6) * 0.06, t);
  screen(); ctx.fillStyle = "#0a1220"; ctx.globalAlpha = 0.35; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
});
// ---------- 25: Du drehst dich um … alle leben ----------
S(T.um, T.co, (t, lt) => {
  const swing = 1 - eout(clamp(lt / 0.35));
  setCam(swing * -900, -520, 0.82 + lt * 0.02, 0, 0.5, 2); applyCam();
  cabin({ mood: t < T.alle ? "up" : "joy", masks: 1 });
  if (t > T.alle) { screen(); comic("180 / 180", 540, 360, 120, -0.05, eout(ramp(t, T.alle + 0.3, T.alle + 0.5)), "#7dff8a"); }
}, { whip: -1 });
// ---------- 26: Copilotin – geschafft ----------
S(T.co, T.frage, (t, lt) => {
  camFace(600, -1150, 1.3 + lt * 0.05, 760); applyCam();
  cockpit({ ...BASE, mode: "water", pitch: 140, drops: 0.4, alt: 0, dead: 0.6, fail1: true, off2: true, co: { x: 600, y: -300, s: 1.6, turn: -0.45, smile: 0.9, teeth: 1, look: [-0.7, 0.1], brow: -0.3, blush: 0.6, armL: { a: -1.1, b: -0.6, h: "thumb" } } });
}, { whip: 1 });
// ---------- 27: Finale – Flugzeug auf dem Fluss, Rettungsboote ----------
S(T.frage, T.ende, (t, lt) => {
  setCam(120, -300, 0.72 - eio(clamp(lt / 6)) * 0.12); applyCam();
  riverSide({});
  ctx.save(); ctx.translate(0, -70 + Math.sin(t * 1.5) * 6); ctx.scale(0.85, 0.85); planeSide({});
  for (let i = 0; i < 7; i++) { const c = pose({ x: -420 + i * 85, y: 150 + (i % 2) * 20, s: 0.3, turn: (i % 3 - 1) * 0.4, smile: 0.8, armL: { a: -2.6, b: -0.3, h: "open" }, armR: { a: 2.6 + 0.3 * Math.sin(t * 6 + i), b: 0.3, h: "open" }, noShadow: true }); drawChar(c, EXTRA[i]); }
  ctx.restore();
  boat(-820, 60, 0.9, t); boat(820, 20, 0.9, t + 1); boat(380, 330, 1.0, t + 2);
});

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  let sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 350, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(255,40,30,0)"); g.addColorStop(1, `rgba(255,40,30,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(20,15,20,0)"); g.addColorStop(1, "rgba(20,15,20,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  main.setTransform(1, 0, 0, 1, 0, 0);
  const wp = sh.whip && lt < 0.16 ? (1 - lt / 0.16) : 0;
  if (wp > 0) { main.globalAlpha = 1; main.drawImage(buf, sh.whip * wp * 160, 0); main.globalAlpha = 0.35; for (let k = 1; k <= 5; k++) main.drawImage(buf, sh.whip * wp * (160 - k * 60), 0); main.globalAlpha = 1; }
  else main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
