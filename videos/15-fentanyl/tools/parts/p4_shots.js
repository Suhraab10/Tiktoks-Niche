// ===== Shots Video 15: Was passiert, wenn man Fentanyl nimmt? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, RED = 0;
// Bus-Szene: Mann zusammengeklappt, Teens lachen/filmen
function busScene(t, o = {}) {
  bgBus(t, { speed: o.speed ?? 900, dark: o.dark || 0 });
  busSeat(0); busSeat(-900, 1, "#3f62a8");
  sitter(CAST.mann, { x: 30, fold: o.fold ?? 1, breath: o.breath, face: manFace(o.fold ?? 1, { blue: o.blue || 0, open: o.eyes ?? lerp(1, 0.12, o.fold ?? 1) }) });
  if (o.teens !== false) {
    const k = talk("K", t), laugh = o.laugh ?? 1;
    const tc = pose({ x: 590, y: FLOOR, turn: -0.55, smile: laugh ? 0.9 : -0.3, mo: laugh ? Math.max(k, 0.25 + 0.2 * Math.sin(t * 16)) : 0, teeth: laugh, open: laugh ? 0.55 : 1.1, eyeS: laugh ? 1 : 1.2, look: [-0.7, 0.3], browUp: laugh ? 0 : 1,
      armL: { a: -2.05, b: 0.35, h: "fist" }, armR: { a: 0.3 + 0.1 * Math.sin(t * 9), b: -0.9, h: "open" } });
    tc.hop = laugh ? Math.abs(Math.sin(t * 9)) * 6 : 0; tc.extra = (R, AL) => phone(AL.w[0] - 10, AL.w[1] - 70, 0.42, { rec: true, rot: -0.1 });
    if (o.teenPose) Object.assign(tc, o.teenPose(tc));
    drawChar(tc, CAST.teen);
    if (o.friend !== false) {
      const fc = pose({ x: 860, y: FLOOR, turn: -0.35, smile: laugh ? 0.85 : -0.3, mo: laugh ? 0.4 + 0.25 * Math.sin(t * 14) : 0, teeth: laugh, open: laugh ? 0.5 : 1.1, look: [-0.8, 0.3],
        armL: { a: -1.7, b: -0.1, h: "point" }, armR: { a: 0.4, b: -1.6, h: "fist" } });
      fc.hop = laugh ? Math.abs(Math.sin(t * 8 + 1)) * 6 : 0; if (o.friendPose) Object.assign(fc, o.friendPose(fc)); drawChar(fc, CAST.freund);
    }
  }
}
const info = (t) => { setCam(0, 0, 1); applyCam(); bgInfo(t); };
const label = (str, x, y, size, a, col = "#fff") => comic(str, x, y, size, 0, a, col);

// A: Bus – „Haha, guck mal!“
S(0, T.s1, (t, lt) => { setCam(lerp(420, 390, lt / 4), -480, 0.86 + lt * 0.015); applyCam(); busScene(t); });
// B: Freeze – „Lustig? Ganz und gar nicht.“
S(T.s1, T.s2, (t, lt) => { const u = eio(clamp(lt / 1.6)); setCam(lerp(390, 200, u), lerp(-480, -380, u), lerp(0.92, 1.4, u), 0, lt < 0.25 ? 3 : 0); applyCam(); busScene(T.s1 - 0.05); GREY = clamp(lt / 0.3); });
// C: Nahaufnahme Fold → Röntgen
S(T.s2, T.s3, (t, lt) => {
  const xr = ramp(t, T.koerper, T.koerper + 0.5);
  setCam(150, -330, 1.05 + lt * 0.04); applyCam(); busScene(t, { teens: false, speed: 500 });
  if (xr < 1) { const a = clamp((lt - 0.4) / 0.3) * (1 - xr); line([[200, -550], [260, -420]], { lw: 9, stroke: "#f2c94a", alpha: a }); label("FENTANYL-FOLD", 150, -610, 84, a, "#f2c94a"); }
  if (xr > 0) {
    screen(); ctx.fillStyle = `rgba(12,28,60,${0.88 * xr})`; ctx.fillRect(0, 0, W, H); applyCam();
    ctx.save(); ctx.globalAlpha = xr; ctx.translate(180, -330); ctx.rotate(0.9); brain(0, -20, 0.2, { glow: 0.4 * Math.sin(t * 6) + 0.6 }); ctx.restore();
    ctx.save(); ctx.globalAlpha = xr; lungs(300, -170, 0.38, (Math.sin(t * 2) + 1) / 2); heart(250, -140, 40 + 4 * Math.sin(t * 9), "#e8423e"); ctx.restore();
  }
});
// D: Opioid, 50×, 2 mg
S(T.s3, T.j1, (t, lt) => {
  info(t);
  const a1 = pop(t, T.s3 + 0.1), p50 = pop(t, T.fuenfzig, 0.3), mg = ramp(t, T.mg - 0.1, T.mg + 0.3);
  if (mg < 1) {
    ctx.save(); ctx.globalAlpha = 1 - mg;
    const mf = 1 - ramp(t, T.fuenfzig - 0.2, T.fuenfzig + 0.1); ctx.save(); ctx.globalAlpha *= mf; ctx.translate(0, -150); ctx.scale(a1, a1); molecule(0, 0, 3.2, t); ctx.restore(); label("OPIOID", 0, -520, 140, a1 * mf, "#ff6a5a");
    if (p50 > 0) {
      rrect(-420, 260 - 120, 240, 120, 20, "#cfd8e2", { lw: 6 }); label("Heroin", -300, 330, 60, 1);
      const hb = 120 + 900 * eout(clamp((t - T.fuenfzig) / 0.6)); rrect(160, 260 - hb * 0.6, 240, hb * 0.6, 20, "#e8423e", { lw: 6 }); label("Fentanyl", 280, 330, 60, 1);
      comic("×50", 0, -640, 200, -0.08, p50, "#ffd84a");
    }
    ctx.restore();
  }
  if (mg > 0) {
    const z = 1 + eio(ramp(t, T.koern, T.koern + 0.8)) * 1.8, zc = (z - 1) / 1.8; ctx.save(); ctx.globalAlpha = mg; ctx.translate(-170 * zc * z, -330 * zc * z + 200 * zc); ctx.scale(z, z);
    ell(-170, 120, 260, 260, "#c9874a", { lw: 7, inner: () => ell(-170, 120, 215, 215, "#b87a40", { lw: 4 }) }); text("1", -170, 120, 220, { font: "Nunito", weight: "900", fill: "#a86a34" });
    for (let k = 0; k < 6; k++) ell(170 + (hash(k, 1, 9) - 0.5) * 50, 330 + (hash(k, 2, 9) - 0.5) * 24, 6, 5, "#f4f2ee", { lw: 2.5 });
    line([[230, 280], [330, 150]], { lw: 6, stroke: "#fff" });
    ctx.restore();
    label("2 mg", 0, -560, 170, pop(t, T.mg), "#fff"); label("= TÖDLICH", 0, -400, 120, pop(t, T.mg + 0.5), "#ff4a3a");
    label("1-Cent-Münze", -170, 540, 50, mg * (1 - ramp(t, T.koern, T.koern + 0.3)), "#cfd8e2");
  }
});
// E: Gehirn → Synapse → Dopamin
S(T.s4, T.s5, (t, lt) => {
  info(t, "#160f2a"); const zi = eio(ramp(t, T.s4 + 1.4, T.s4 + 2.2));
  if (zi < 1) { ctx.save(); ctx.globalAlpha = 1 - zi; const z = 1 + zi * 3; ctx.scale(z, z); brain(0, -100, 1.15, {}); ell(-40, -60, 60, 60, null, { lw: 8, stroke: "#ffd84a" }); ctx.restore(); label("GEHIRN", 0, -620, 110, pop(t, T.s4 + 0.1) * (1 - zi)); }
  if (zi > 0) {
    ctx.save(); ctx.globalAlpha = zi; ctx.scale(0.75, 0.75);
    synapse(t, { drug: Math.max(0, t - T.s4 - 2.0), dopa: ramp(t, T.dopa, T.dopa + 0.8) });
    ctx.restore();
    label("Rezeptoren", 0, 520, 70, zi * (1 - ramp(t, T.dopa, T.dopa + 0.3)), "#9fd0ff");
    label("DOPAMIN", 0, -720, 140, pop(t, T.dopa + 0.2), "#ffd84a");
  }
});
// F: Balken – Essen, Zocken, Liebe, Fentanyl
S(T.s5, T.j2, (t, lt) => {
  const den = t > T.denkt - 0.05 ? 1 : 0;
  info(t, "#1a1430");
  if (den < 1) {
    ctx.save(); ctx.globalAlpha = 1 - den;
    const items = [["Essen", 260, "#7fd35a"], ["Zocken", 330, "#3aa0ff"], ["Liebe", 400, "#ff6aa8"], ["Fentanyl", 2600, "#e8423e"]];
    const ts = [T.s5 + 0.05, T.s5 + 0.6, T.s5 + 1.3, T.s5 + 2.0];
    label("DOPAMIN", 0, -760, 110, 1, "#ffd84a");
    line([[-460, 560], [460, 560]], { lw: 8, stroke: "#fff" });
    items.forEach(([n, h, c], i) => {
      const u = eout(clamp((t - ts[i]) / (i === 3 ? 1.2 : 0.4))), x = -345 + i * 230, hh = h * u;
      if (u <= 0) return; rrect(x - 85, 560 - hh, 170, hh, 18, c, { lw: 6 }); label(n, x, 630, 52, 1);
      if (i === 0) { ell(x, 560 - hh - 60, 60, 24, "#c9874a", { lw: 4 }); rect(x - 60, 560 - hh - 52, 120, 16, "#7fd35a", { lw: 3 }); ell(x, 560 - hh - 30, 60, 20, "#c9874a", { lw: 4 }); }
      if (i === 1) { rrect(x - 60, 560 - hh - 90, 120, 64, 26, "#2a2d33", { lw: 4 }); ell(x - 28, 560 - hh - 58, 10, 10, "#3aa0ff", { lw: 0 }); ell(x + 28, 560 - hh - 58, 10, 10, "#e8423e", { lw: 0 }); }
      if (i === 2) heart(x, 560 - hh - 60, 50, "#ff6aa8");
    });
    if (t > ts[3] + 0.5) { comic("KEIN VERGLEICH", 60, -460, 96, -0.1, pop(t, ts[3] + 0.5), "#ff4a3a"); RED = 0.25 * clamp(1 - (t - ts[3] - 0.5)); }
    ctx.restore();
  }
  if (den > 0) { ctx.save(); ctx.globalAlpha = den; brain(0, 150, 1.0, { face: { heart: true, smile: 1 }, glow: 1 }); ctx.restore(); thought(0, -560, 820, 300, "Das Wichtigste der Welt!", 78, den); }
});
// G: Toleranz – Rezeptoren verschwinden, Dosis wächst
S(T.s6, T.s7, (t, lt) => {
  info(t, "#160f2a");
  const alive = lerp(8, 3, eio(ramp(t, T.s6 + 0.8, T.mehr)));
  ctx.save(); ctx.translate(0, -250); ctx.scale(0.6, 0.6); synapse(t, { alive, dopa: lerp(0.8, 0.2, ramp(t, T.s6 + 0.8, T.mehr)), drug: 2 }); ctx.restore();
  label("Gehirn stumpft ab", 0, -780, 92, pop(t, T.s6 + 0.9), "#9fd0ff");
  const ds = [[T.mehr, "1×", 0.5], [T.mehr + 0.6, "2×", 0.8], [T.noch, "4×", 1.2], [T.noch + 0.5, "8×", 1.8]];
  ds.forEach(([t0, s, sz], i) => { const p = pop(t, t0); if (p <= 0) return; const x = -390 + i * 260, y = 600; for (let k = 0; k < 5 * sz * sz; k++) ell(x + (hash(k, i, 5) - 0.5) * 100 * sz, y - hash(k, i + 9, 5) * 70 * sz, 14, 11, "#f4f2ee", { lw: 2.5, alpha: p }); label(s, x, y + 110, 90 * Math.min(1.4, p), 1, i === 3 ? "#ff4a3a" : "#fff"); });
  if (t > T.noch + 0.5) RED = 0.2 * clamp(1 - (t - T.noch - 0.5) * 2);
});
// H: Entzug – grau, zittern
S(T.s7, T.s8, (t, lt) => {
  const sh = t > T.entzug ? 1 : 0.2;
  setCam(-170 + noise(t * 20, 3) * 6 * sh, -560, 1.25 + lt * 0.02, 0, sh * 0.6); applyCam(); bgBedroom({});
  const c = pose({ x: -180 + noise(t * 30, 1) * 8 * sh, y: -160 + 118, turn: 0.2, noShadow: true, smile: -0.9, mo: 0.15 + 0.1 * Math.sin(t * 20), teeth: 1, brow: -1, eyeS: 1.1, open: 0.8, look: [0, 0.4], sweat: t > T.schweiss ? 1 : 0.3, blush: 0 });
  c.legL = { a: -1.4, b: 1.5 }; c.legR = { a: -1.3, b: 1.4 }; c.lean = 0.25; c.armL = { a: 1.2, b: 1.3, h: "fist" }; c.armR = { a: -1.2, b: -1.3, h: "fist" }; c.tilt = 0.1 + noise(t * 25, 4) * 0.05 * sh;
  drawChar(c, CAST.mann);
  GREY = 0.85;
  const W4 = [[T.schmerz, "SCHMERZEN", -170, -1080, -0.06], [T.zittern, "ZITTERN", -170, -960, 0.05], [T.schweiss, "SCHWEISS", -170, -300, 0.04], [T.panik, "PANIK", -170, -180, -0.05]];
  for (const [t0, s, x, y, r] of W4) comic(s, x, y, 104, r, pop(t, t0), "#e8423e");
  label("ENTZUG", -170, -1100, 130, pop(t, T.entzug) * (t < T.schmerz + 0.1 ? 1 : 0), "#fff");
});
// I: Graph – Hochs werden kleiner, Normal sinkt
S(T.s8, T.j3, (t, lt) => {
  info(t, "#12182a");
  const x0 = -440, x1 = 440, y0 = 180, prog = clamp((t - T.s8 - 0.2) / 3.6);
  line([[x0, -640], [x0, 560], [x1, 560]], { lw: 8, stroke: "#fff" }); label("Gefühl", x0 + 120, -690, 58, 1, "#cfd8e2"); label("Zeit", x1 - 40, 620, 52, 1, "#cfd8e2");
  ctx.save(); ctx.setLineDash([22, 18]); line([[x0, y0], [x1, y0]], { lw: 5, stroke: "#7fd35a", wob: 0 }); ctx.restore(); label("normal", x1 - 90, y0 - 44, 48, 1, "#7fd35a");
  const f = (u) => { const base = y0 + u * 300, k = u * 4, ph = k % 1, peak = 600 * Math.pow(1 - u, 1.6); return base - peak * Math.exp(-Math.pow((ph - 0.25) * 9, 2)); };
  const pts = []; for (let i = 0; i <= 160 * prog; i++) { const u = i / 160; pts.push([lerp(x0, x1, u), f(u)]); }
  if (pts.length > 1) line(pts, { lw: 10, stroke: "#ffd84a", wob: 0.8 });
  comic("high", -320, -380, 64, -0.1, pop(t, T.s8 + 0.8), "#ffd84a");
  label("nur noch „normal“?", 160, -220, 64, pop(t, T.normal), "#fff");
  if (t > T.sucht) { screen(); ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, W, H); applyCam(); comic("SUCHT", 0, 0, 230, -0.05, pop(t, T.sucht, 0.25), "#ff4a3a"); for (let k = 0; k < 9; k++) ell(-480 + k * 120, 170 + Math.sin(k) * 10, 44, 28, null, { lw: 12, stroke: "#9aa3ad", rot: k % 2 ? 1.2 : 0, alpha: pop(t, T.sucht + 0.2) }); RED = 0.25; }
});
// J: Röntgen-Kopf – Hirnstamm = Atemzentrum
S(T.s9, T.s10, (t, lt) => {
  const z = 1 + eio(ramp(t, T.atmung - 0.4, T.atmung + 0.6)) * 0.3;
  setCam(0, -480 - (z - 1) * 900, 0.78 * z); applyCam(); bgInfo(t, "#0e1a30");
  // Kopf + Körper als Röntgen-Umriss
  shape([[-160, -1260], [120, -1300], [300, -1150], [330, -950], [380, -860], [320, -820], [330, -720], [260, -640], [120, -620], [90, -520], [360, -420], [420, 300], [-420, 300], [-380, -420], [-90, -520], [-90, -640], [-260, -760], [-300, -1000]], "rgba(140,200,255,0.12)", { lw: 6, stroke: "#8fd0ff" });
  brain(10, -1010, 0.52, { stem: t > T.atmung, glow: 0.6 });
  lungs(0, -90, 0.95, (Math.sin(t * 2.2) + 1) / 2, {}); heart(70, -30, 60 + 5 * Math.sin(t * 9), "#e8423e");
  if (t > T.atmung) { line([[60, -830], [300, -760]], { lw: 7, stroke: "#ff6a5a" }); label("Atemzentrum", 250, -700, 64, pop(t, T.atmung), "#ff6a5a"); }
  label("Hirnstamm", -230, -1350, 70, pop(t, T.s9 + 1.4) * (t < T.atmung ? 1 : 0), "#ffd84a");
});
// K: Atmung verlangsamt, Sauerstoff sinkt, Lippen blau
const RATE = (tt) => lerp(16, 3, clamp((tt - T.s10) / (T.s11 - T.s10)));
S(T.s10, T.s11, (t, lt) => {
  if (t < T.lippen) {
    info(t, "#0e1a30");
    const ph = (t - T.s10) * RATE(t) / 60 * Math.PI * 2 + (T.s10 * 2.2); lungs(0, -620, 1.0, (Math.sin(ph) + 1) / 2, { col: t > T.sauer ? "#c88aa8" : "#ef8f8f" });
    meter(-440, -150, 880, "Atemzüge / min", RATE(t), 16, "#5ef08a");
    meter(-440, 10, 880, "Sauerstoff", lerp(98, 74, ramp(t, T.sauer, T.lippen)), 100, t > T.sauer ? "#ff6a5a" : "#5ef08a", " %");
  } else {
    const u = ramp(t, T.lippen, T.lippen + 0.8);
    setCam(220, -320, 2.5 + u * 0.3); applyCam(); busScene(t, { teens: false, speed: 300, fold: 0.55, blue: u, eyes: 0.18 });
  }
});
// L: zurück im Bus – kein Goonen, Gehirn schaltet ab
S(T.s11, T.s12, (t, lt) => {
  setCam(390, -560, 0.86 + lt * 0.015); applyCam(); busScene(t, { fold: 1, blue: 1, laugh: 0, dark: 0.15, speed: 700, teenPose: () => ({ armL: { a: -0.6, b: -0.4, h: "fist" } }), friendPose: () => ({ armL: { a: -0.3, b: 0.1, h: "open" } }) });
  const g = ramp(t, T.goonen, T.goonen + 0.3); if (g > 0 && t < T.abschalt) { comic("GOONEN", 200, -1200, 120, -0.06, g, "#fff"); line([[-60, -1150], [460, -1250]], { lw: 18, stroke: "#e8423e", alpha: g }); }
  if (t > T.abschalt) { const u = ramp(t, T.abschalt, T.s12); ctx.save(); ctx.translate(250, -1150); brain(0, 0, 0.42, { col: `hsl(350,${lerp(70, 5, u)}%,${lerp(80, 45, u)}%)` }); rrect(-150, 260, 300, 70, 16, "#1a2a44", { lw: 5 }); rrect(-140, 270, 280 * (1 - u * 0.9), 50, 12, u > 0.6 ? "#e8423e" : "#f2c94a", { lw: 0 }); ctx.restore(); }
});
// M: Monitor – Atmung hört auf
S(T.s12, T.s13, (t, lt) => {
  setCam(0, 0, 1); applyCam(); ctx.fillStyle = "#05070a"; ctx.fillRect(-2000, -2000, 4000, 4000);
  const stop = T.stopp + 0.3;
  monitor(t, -470, -380, 940, 520, (tt) => 25, (tt) => (tt < stop ? 1 : 0.0), t > stop ? "#e8423e" : "#5ef08a", 0);
  label(t > stop ? "0" : "3", 330, 260, 130, 1, t > stop ? "#e8423e" : "#5ef08a"); label("Atemzüge / min", -100, 260, 56, 1, "#9aa3ad");
  if (t > stop) RED = 0.15 + 0.1 * Math.sin(t * 6);
});
// N: Hilfe – 112 + Naloxon
S(T.s13, T.j4, (t, lt) => {
  const call = t > T.notruf - 0.2, nal = t > T.naloxon - 0.3;
  setCam(lerp(400, 440, lt / 6), -560, 0.82); applyCam();
  busScene(t, { fold: 1, blue: 0.7, laugh: 0, speed: 0, dark: 0.05,
    teenPose: (c) => ({ x: 520, armL: { a: call ? -2.6 : -1.2, b: call ? 1.3 : 0.3, h: "fist" }, extra: (R, AL) => phone(AL.w[0] - 10, AL.w[1] - 60, 0.42, { call, scr: call ? "#2a6a3a" : "#2a3a50", rot: 0.1 }), look: [-0.4, 0.4], smile: -0.4, mo: 0, browUp: 1 }),
    friendPose: () => ({ x: lerp(860, 760, ramp(t, T.naloxon - 0.6, T.naloxon)), armL: { a: -1.4, b: 0, h: "fist" }, smile: -0.3, mo: 0, browUp: 1, extra: (R, AL) => { if (nal) naloxon(AL.w[0] - 20, AL.w[1] - 50, 0.4); } }) });
  if (call) comic("112", 470, -1180, 160, -0.08, pop(t, T.notruf - 0.2), "#ff4a3a");
  if (nal) comic("NALOXON", 620, -1000, 96, 0.06, pop(t, T.naloxon), "#fff");
  comic("NICHT FILMEN", 330, -1250, 90, -0.04, pop(t, T.s13 + 1.0) * (call ? 0 : 1), "#ffd84a");
});
// O: Ende – Hilfe-Nummer (Karte in info.html)
S(T.s14, T.ende + 1, (t, lt) => { setCam(400, -560, 0.82); applyCam(); busScene(t, { fold: 0.8, blue: 0.4, laugh: 0, speed: 0, dark: 0.45, teenPose: () => ({ x: 520, armL: { a: -2.6, b: 1.3, h: "fist" } }), friendPose: () => ({ x: 760, armL: { a: -1.4, b: 0, h: "fist" }, smile: -0.3, mo: 0 }) }); });

// ===== Gags (schwarzer Humor, auf Kosten der Droge) =====
function sadBar(x, base, h, col, t, o = {}) {
  rrect(x - 110, base - h, 220, h, 20, col, { lw: 6 });
  const fy = base - h * 0.55;
  for (const sd of [-1, 1]) { ell(x + sd * 42, fy, 24, 28, "#fbf8f2", { lw: 4.5 }); flatEll(x + sd * 42 + (o.lookX || 0) * 8, fy + 8, 10, 10, "#1c1210"); line([[x + sd * 62, fy - 40 - (o.angry ? 0 : 10)], [x + sd * 22, fy - 40 + (o.angry ? 14 : -4)]], { lw: 6 }); }
  const m = o.mo || 0; if (m > 0.07) ell(x, fy + 70, 26, 10 + m * 22, MOUTHC, { lw: 5 }); else line([[x - 34, fy + 80], [x, fy + 64 + (o.angry ? 0 : 0)], [x + 34, fy + 80]], { lw: 6 });
}
function skull(x, y, r) { ell(x, y, r, r * 0.95, "#f4f2ee", { lw: 5 }); rect(x - r * 0.5, y + r * 0.6, r, r * 0.45, "#f4f2ee", { lw: 5 }); flatEll(x - r * 0.38, y, r * 0.26, r * 0.3, "#1c1210"); flatEll(x + r * 0.38, y, r * 0.26, r * 0.3, "#1c1210"); for (let k = -1; k <= 1; k++) line([[x + k * r * 0.22, y + r * 0.62], [x + k * r * 0.22, y + r * 1.0]], { lw: 4 }); }
// J1: Heroin, der Ex-Endgegner
S(T.j1, T.s4, (t, lt) => {
  info(t);
  const k = talk("R", t);
  rrect(160, 560 - 900, 260, 900, 22, "#e8423e", { lw: 6 }); label("Fentanyl", 290, 630, 60, 1);
  sadBar(-260, 560, 360 + Math.sin(t * 2) * 4, "#cfd8e2", t, { mo: k, lookX: 1 }); label("Heroin", -260, 630, 60, 1);
  const fall = eio(clamp(lt / 1.0)); ctx.save(); ctx.translate(-260 - fall * 120, 560 - 360 - 50 + fall * 380); ctx.rotate(-fall * 2.6);
  shape([[-70, 40], [-80, -40], [-40, 0], [0, -60], [40, 0], [80, -40], [70, 40]], "#f2c94a", { lw: 5 }); ctx.restore();
  comic("EX-ENDGEGNER", 0, -560, 110, -0.08, pop(t, T.j1 + 0.9), "#cfd8e2");
});
// J2: Sorry an deine Freundin
S(T.j2, T.s6, (t, lt) => {
  info(t, "#1a1430");
  line([[-460, 560], [460, 560]], { lw: 8, stroke: "#fff" });
  rrect(-345 - 85, 560 - 260, 170, 260, 18, "#7fd35a", { lw: 6 }); rrect(-115 - 85, 560 - 330, 170, 330, 18, "#3aa0ff", { lw: 6 });
  rrect(115 - 85, 560 - 400, 170, 400, 18, "#ff6aa8", { lw: 6 }); rrect(345 - 85, -1200, 170, 1760, 18, "#e8423e", { lw: 6 });
  const br = eout(clamp((lt - 0.5) / 0.6));
  ctx.save(); ctx.beginPath(); ctx.rect(-2000, -2000, 2115, 4000); ctx.clip(); ctx.translate(-br * 40, br * 30); ctx.rotate(-br * 0.3); heart(115, 100, 80, "#ff6aa8"); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(115, -2000, 2000, 4000); ctx.clip(); ctx.translate(br * 40, br * 50); ctx.rotate(br * 0.3); heart(115, 100, 80, "#ff6aa8"); ctx.restore();
  ["Essen", "Zocken", "Liebe", "Fentanyl"].forEach((n, i) => label(n, -345 + i * 230, 630, 52, 1));
  comic("SORRY.", 0, -520, 150, -0.06, pop(t, T.j2 + 0.2), "#ff6aa8");
});
// J3: die treuesten Kunden der Welt
S(T.j3, T.s9, (t, lt) => {
  info(t, "#12182a");
  ctx.save(); ctx.rotate(-0.05);
  rrect(-450, -420, 900, 560, 40, "#f6efe0", { lw: 7 });
  rect(-450, -420, 900, 130, "#e8423e", { lw: 0 }); text("FENTANYL", 0, -380, 76, { font: "Nunito", weight: "900", fill: "#fff" });
  text("TREUEKARTE", 0, -230, 64, { font: "Nunito", weight: "900", fill: "#3b1d16" });
  for (let k = 0; k < 10; k++) {
    const x = -340 + (k % 5) * 170, y = -100 + Math.floor(k / 5) * 160; ell(x, y, 58, 58, null, { lw: 5, stroke: "#9a8a78" });
    if (k < 9 && t > T.j3 + 0.25 + k * 0.18) { ctx.save(); ctx.translate(x, y); ctx.rotate(hash(k, 1, 7) - 0.5); ell(0, 0, 50, 50, "#e8423e", { lw: 0, alpha: 0.85 }); text("✔", 0, 4, 60, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore(); }
    if (k === 9 && t > T.j3b) { const p = pop(t, T.j3b, 0.25); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); skull(0, -8, 46); ctx.restore(); }
  }
  ctx.restore();
  comic("100 % Kundenbindung", 0, 360, 80, 0.04, pop(t, T.j3 + 0.6), "#ffd84a");
});
// J4: Naloxon, der Türsteher
S(T.j4, T.s14, (t, lt) => {
  info(t, "#160f2a");
  ctx.save(); ctx.translate(0, -200); ctx.scale(0.7, 0.7); synapse(t, {});
  for (let k = 0; k < 8; k++) {
    const x = -560 + k * 160, kick = T.j4 + 0.4 + k * 0.12, u = clamp((t - kick) / 1.2);
    if (u <= 0) molecule(x, 300, 0.8, t + k);
    else { molecule(x + (hash(k, 3, 1) - 0.5) * 900 * u, 300 - 1600 * u + 900 * u * u, 0.8, t * 6 + k); }
    const v = eout(clamp((t - kick + 0.25) / 0.35)); if (v > 0) { const bx = lerp(x + 300, x, v), by = lerp(-100, 300, v); ctx.save(); ctx.translate(bx, by); ctx.scale(1.1, 1.1); for (const [dx, dy] of [[0, 0], [38, -22], [-38, -22], [0, -44]]) ell(dx, dy, 24, 24, "#3aa0ff", { lw: 4.5 }); rect(-40, -34, 34, 16, "#111", { lw: 0 }); rect(6, -34, 34, 16, "#111", { lw: 0 }); line([[-6, -28], [6, -28]], { lw: 4 }); ctx.restore(); }
  }
  ctx.restore();
  comic("NALOXON", 0, -760, 130, -0.05, pop(t, T.j4 + 0.1), "#3aa0ff");
  comic("TÜRSTEHER-MODUS", 0, 520, 90, 0.05, pop(t, T.j4b + 0.3), "#fff");
});

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0; BLACK = 0; GREY = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(255,30,20,0)"); g.addColorStop(1, `rgba(255,30,20,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (BLACK > 0) { ctx.fillStyle = "#000"; ctx.globalAlpha = BLACK; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = GREY > 0 ? `grayscale(${GREY})` : "none";
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  main.drawImage(buf, 0, 0);
  if (cut > 0) { main.filter = "none"; main.globalAlpha = 0.5 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
  main.filter = "none";
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
