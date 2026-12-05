// ===== Shots Video 13 v3: POV – Dein Flugzeug stürzt ab (schnell, Absturz auf einsamer Insel) =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
const camFace = (x, hy, z0, sy = 780, r = 0, sh = 0, sk = 0) => { const z = z0 * 1.3 + Math.max(0, z0 - 1) * 0.6; setCam(x, hy + (960 - sy) / z, z, r, sh, sk); };
let RED = 0, BLACK = 0;
const blink = (t, f = 4) => Math.floor(t * f) % 2 ? 1 : 0.25;
function ALT(t) { const K = [[0, 9800], [T.ocean, 6200], [T.alt, 3800], [T.insel, 1500], [T.pullup, 120], [T.nase, 40], [T.crash, 0]]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], clamp((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return 0; }
const cockCam = (o = {}) => { setCam(o.x ?? 0, o.y ?? -1000, o.z ?? 0.75, o.r || 0, o.shake || 0, 3); applyCam(); };
function comic(str, x, y, size, rot, a, col = "#f2c94a") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font: "Nunito", weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const BAD = { alarm: true, fail1: true, fire2: true, vs: 4200 };
const coPanic = (t, extra = {}) => Object.assign({ mo: 0.55 + 0.25 * Math.sin(t * 13), smile: -0.8, teeth: 1, eyeS: 1.35, pupil: 0.6, browUp: 1, sweat: 1, look: [-0.5, 0], armL: { a: -0.9, b: -1.4, h: "open" }, armR: { a: 0.9, b: 1.4, h: "open" } }, extra);
// A: direkt im Alarm
S(0, T.ext1, (t, lt) => {
  cockCam({ x: -120, z: 0.72, shake: 4, r: 0.03 * Math.sin(t * 7) });
  cockpit({ ...BAD, mode: "sky", fall: 900, bank: 0.12 * Math.sin(t * 3), pitch: -200, alt: ALT(t), co: coPanic(t) });
  pilotHands({ bank: 0.12 * Math.sin(t * 3), yokeShake: 1 }); RED = 0.4 * blink(t);
});
// B: außen – brennendes Flugzeug fällt
S(T.ext1, T.ecam, (t, lt) => {
  setCam(60, -40, 0.6, 0, 2.5, 1); applyCam(); sky("#3d5c86", "#a9bdd0", -3000, 2000);
  for (let i = 0; i < 9; i++) { const y = ((i * 520 - t * 2200) % 4200 + 4200) % 4200 - 2100; cloud(-1400 + hash(i, 1, 2) * 2800, y, 3 + hash(i, 2, 2) * 2, "#dfe5ec"); }
  ctx.save(); ctx.rotate(0.42 + Math.sin(t * 5) * 0.03); smokeTrail(-170, 172, 12, 1, t, "#2e2e34"); planeSide({ fire: 1, engShake: true }); ctx.restore();
  for (let i = 0; i < 16; i++) { const x = -900 + hash(i, 3, 3) * 1800, y = ((i * 300 - t * 3600) % 3400 + 3400) % 3400 - 1700; line([[x, y], [x, y + 300]], { lw: 4, stroke: "#ffffff", alpha: 0.45 }); }
}, { whip: 1 });
// C: ECAM – beide Triebwerke weg
S(T.ecam, T.hands, (t, lt) => { setCam(0, -230, 2.4 + lt * 0.2, 0, 1.5, 2); applyCam(); cockpit({ ...BAD, mode: "sky", alt: ALT(t), noCo: true }); RED = 0.3 * blink(t); }, { whip: -1 });
// C2: Hände am zitternden Steuerhorn
S(T.hands, T.warn, (t, lt) => { cockCam({ x: -500, y: -500, z: 1.0, shake: 3 }); cockpit({ ...BAD, mode: "sky", fall: 900, pitch: -260, alt: ALT(t), yokeShake: 1.5, noCo: true }); pilotHands({ yokeShake: 1.5 }); RED = 0.3 * blink(t); }, { whip: 1 });
// D: Master Warning drücken
S(T.warn, T.co1, (t, lt) => {
  setCam(-820, -800, 2.4, 0, 1.4, 4); applyCam(); cockpit({ ...BAD, mode: "sky", alt: ALT(t), noCo: true });
  const p = toScreen(-820, -820), push = ramp(lt, 0.35, 0.5) * (1 - ramp(lt, 0.7, 0.9));
  screen(); povArm(-1, p[0] + 20, p[1] + 120 - push * 60 + (1 - eout(clamp(lt / 0.35))) * 500, "point", { sleeve: "#1f2a44" }); RED = 0.3 * blink(t);
});
// E: Copilotin panisch
S(T.co1, T.ocean, (t, lt) => { camFace(780, -1200, 1.2, 760, 0, 2, 2); applyCam(); cockpit({ ...BAD, mode: "sky", alt: ALT(t), co: coPanic(t, { x: 780, y: -330, s: 1.65, armL: { a: -2.4, b: -0.4, h: "open" }, armR: { a: 2.4, b: 0.4, h: "open" } }) }); RED = 0.25 * blink(t); }, { whip: -1 });
// F: nur Meer
S(T.ocean, T.alt, (t, lt) => { cockCam({ x: 0, y: -1150, z: 0.95 + lt * 0.05, shake: 2 }); cockpit({ ...BAD, mode: "ocean", h: 900, spd: 700, pitch: 120, bank: 0.06, alt: ALT(t), co: coPanic(t, { look: [0.2, 0.5], mo: 0.2 }) }); pilotHands({ bank: 0.06, yokeShake: 0.6 }); RED = 0.2 * blink(t); }, { whip: 1 });
// G: Höhenmesser rast
S(T.alt, T.ext2, (t, lt) => { setCam(-1010, -450, 3.0, 0, 1.4, 2); applyCam(); cockpit({ ...BAD, mode: "ocean", h: 700, alt: ALT(t), noCo: true }); RED = 0.25 * blink(t); }, { whip: -1 });
// H: außen tief über dem Meer
S(T.ext2, T.insel, (t, lt) => { setCam(lt * 120, -500, 0.5, 0, 1.2, 2); applyCam(); oceanSide({ spd: 600 }); ctx.save(); ctx.translate(-200 + lt * 300, -800 + lt * 120); ctx.scale(0.6, 0.6); ctx.rotate(0.12); smokeTrail(-170, 172, 10, 0.8, t, "#3a3a40"); planeSide({ fire: 0.5 }); ctx.restore(); }, { whip: 1 });
// I: Da! Eine Insel!
S(T.insel, T.co2, (t, lt) => { const z = 1.0 + eio(clamp((lt - 0.2) / 1.2)) * 0.5; cockCam({ x: -480, y: -1250, z, shake: 1.5 }); cockpit({ ...BAD, mode: "ocean", h: 600, spd: 700, pitch: 140, isl: lerp(26000, 15000, lt / 2), alt: ALT(t), noCo: true }); pilotHands({}); RED = 0.15 * blink(t); }, { whip: -1 });
// J: Copilotin zeigt nach vorn
S(T.co2, T.ext3, (t, lt) => { camFace(780, -1200, 1.15, 760, 0, 1.5, 2); applyCam(); cockpit({ ...BAD, mode: "ocean", h: 500, isl: 13000, alt: ALT(t), co: { x: 780, y: -330, s: 1.65, turn: -0.45, mo: 0.5, smile: 0.2, teeth: 1, eyeS: 1.3, browUp: 1, look: [-0.6, 0], armL: { a: -2.0, b: -0.2, h: "point" } } }); RED = 0.15 * blink(t); }, { whip: 1 });
// K: außen – Anflug auf die Insel
S(T.ext3, T.pullup, (t, lt) => { setCam(lt * 160, -350, 0.42, 0, 1.2, 2); applyCam(); oceanSide({ spd: 500 }); islandSide(1500, -60, 0.9, t); ctx.save(); ctx.translate(-700 + lt * 500, -620 + lt * 150); ctx.scale(0.5, 0.5); ctx.rotate(0.1); smokeTrail(-170, 172, 10, 0.7, t, "#3a3a40"); planeSide({}); ctx.restore(); }, { whip: -1 });
// L: PULL UP
S(T.pullup, T.nase, (t, lt) => { setCam(-1010, -450, 2.8 + lt * 0.3, 0, 2, 2); applyCam(); cockpit({ ...BAD, mode: "beach", rush: 0.2, alt: ALT(t), noCo: true }); RED = 0.35 * blink(t, 6); }, { whip: 1 });
// M: Nase hoch – Strand rast heran
S(T.nase, T.crash, (t, lt) => { const u = eio(clamp(lt / 2.6)); cockCam({ x: -250, y: -900, z: 0.9 + u * 0.15, shake: 1 + u * 2 }); cockpit({ ...BAD, mode: "beach", rush: u, pitch: lerp(0, 160, u), yoke: u * 1.6, alt: ALT(t), co: coPanic(t, { look: [0, 0.3], mo: 0.1, armL: { a: -0.4, b: -1.6, h: "fist" } }) }); pilotHands({ yoke: u * 1.6, yokeShake: 0.8 }); RED = 0.2 * blink(t); }, { whip: -1 });
// N: Aufschlag am Strand (außen)
S(T.crash, T.inside, (t, lt) => {
  setCam(120, -260, 0.55, 0, 5, 3); applyCam(); oceanSide({ spd: 0 }); islandSide(300, 0, 1.15, t, { broken: 3 });
  ctx.save(); ctx.translate(lerp(-500, 150, eout(clamp(lt / 1.0))), -80); ctx.scale(0.62, 0.62); ctx.rotate(-0.08 + lt * 0.1); planeSide({ fire: 0.6 }); ctx.restore();
  sandSpray(150, -40, 1.3, lt / 1.1); sandSpray(500, -40, 1.0, (lt - 0.2) / 1.0);
  comic("KRACH!", 0, -900, 150, -0.08, eout(clamp(lt / 0.12)), "#ffd04a");
  screen(); ctx.fillStyle = "#fff6d8"; ctx.globalAlpha = (1 - clamp(lt / 0.15)) * 0.8; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
});
// O: drinnen – Sand knallt gegen die Scheibe, Riss, Schwarz
S(T.inside, T.black, (t, lt) => { cockCam({ x: -100, y: -1000, z: 0.8, shake: 6, r: 0.06 * Math.sin(t * 17) }); cockpit({ ...BAD, mode: "beach", rush: 1, pitch: 160, splash: clamp(lt / 0.4), crack: clamp((lt - 0.3) / 0.1), alt: 0, co: coPanic(t) }); pilotHands({ yokeShake: 3 }); RED = 0.3; });
// P: Schwarz, Piepen
S(T.black, T.wreck, (t, lt) => { screen(); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); BLACK = 0; });
// Q: Wrack-Cockpit – lebe ich?
S(T.wreck, T.ext4, (t, lt) => {
  cockCam({ x: -150, y: -1050, z: 0.82 + lt * 0.02 });
  cockpit({ mode: "wreck", pitch: 60, bank: -0.08, crack: 1, dead: 0.85, alt: 0, smoke: 1, leaves: true, co: { look: [0, 0.6], smile: -0.2, open: 0.15, hdy: 20, tilt: 0.25 } });
  pilotHands({ poseL: "open", poseR: "open" });
  BLACK = 1 - clamp(lt / 1.2);
});
// R: außen – Wrack am Strand, du stehst davor
S(T.ext4, T.wide, (t, lt) => {
  camFace(120, -800, 0.6 + lt * 0.03, 760); applyCam(); oceanSide({ spd: 40 }); islandSide(700, -40, 1.3, t, { broken: 2 });
  ctx.save(); ctx.translate(500, -170); ctx.scale(0.75, 0.75); ctx.rotate(-0.1); planeSide({}); smokeTrail(-170, 100, 8, 0.6, t, "#5a5a60"); ctx.restore();
  ctx.fillStyle = "#e9d39a"; ctx.fillRect(-4000, 60, 8000, 3000);
  pilotChar({ x: -250, y: 260, s: 1.0, turn: 0.45, look: [0.6, -0.1], smile: -0.3, open: 1.1, browUp: 0.6, armL: { a: -0.3, b: -0.2, h: "open" }, armR: { a: 0.6, b: -2.0, h: "open" } });
}, { whip: 1 });
// S: Drohne – winzige Insel mitten im Ozean
S(T.wide, T.ende, (t, lt) => {
  const z = 0.5 - eio(clamp(lt / 4.5)) * 0.32; setCam(0, -200, z); applyCam();
  ctx.fillStyle = "#2f6f9a"; ctx.fillRect(-9000, -9000, 18000, 18000);
  for (let k = 0; k < 60; k++) { const x = (hash(k, 1, 51) - 0.5) * 9000, y = (hash(k, 2, 51) - 0.5) * 9000 + Math.sin(t + k) * 20; line([[x, y], [x + 120, y]], { lw: 4, stroke: "#cfe6f2", alpha: 0.5 }); }
  ell(0, 0, 1100, 640, "#7fc3d6", { lw: 0 }); ell(0, 0, 900, 500, "#e9d39a", { lw: 6 }); ell(-60, -40, 620, 330, "#3f8a42", { lw: 6 });
  for (let k = 0; k < 9; k++) palm(-500 + k * 125, -120 + (k % 3) * 80, 0.45, 0.2, t);
  ctx.save(); ctx.translate(420, 300); ctx.scale(0.3, 0.3); ctx.rotate(-0.4); planeSide({}); ctx.restore();
  for (let k = 0; k < 9; k++) { const u = ((t * 0.3 + k / 9) % 1); ell(470 + u * 200, 260 - u * 1100, 60 + u * 160, 50 + u * 120, "#5a5a60", { lw: 0, alpha: 0.5 * (1 - u) }); }
});

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0; BLACK = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  let sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(255,30,20,0)"); g.addColorStop(1, `rgba(255,30,20,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (BLACK > 0) { ctx.fillStyle = "#000"; ctx.globalAlpha = BLACK; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  main.setTransform(1, 0, 0, 1, 0, 0);
  const wp = sh.whip && lt < 0.14 ? (1 - lt / 0.14) : 0;
  if (wp > 0) { main.globalAlpha = 1; main.drawImage(buf, sh.whip * wp * 180, 0); main.globalAlpha = 0.35; for (let k = 1; k <= 5; k++) main.drawImage(buf, sh.whip * wp * (180 - k * 60), 0); main.globalAlpha = 1; }
  else main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
