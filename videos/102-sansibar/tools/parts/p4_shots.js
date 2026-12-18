// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: 38 Minuten ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const kh = (t, x, o = {}) => { P(t, x, KHALID, { seed: 9, ...o }); screen(); turban(540 + (o.tx || 0) + x * (o.z || 1), o.ty || 905, o.z || 1); };
const taf = (t, draw) => tafel(t, (t) => { meerKueste(t); palast(t, 760, 1290, 0.5, { flag: 1 }); }, draw, null, { fill: "#fbf4e4" });
S(0, T.s1, (t) => { meerKueste(t); schiff(t, 230, 1050, 0.6, { fire: T.s0 + 0.3 }); palast(t, 760, 1290, 0.8, { fire: 1, flag: 1 }); screen(); rrect(240, 330, 600, 260, 40, "#ffffff", { lw: 10 }); text(t > T.minuten0 ? "38 MIN" : "⏱️", 540, 500, 150, { font: "Lilita One", fill: "#e8303a" }); if (t > T.mathestunde) emoji("📐", 860, 1560, 110, pop(t, T.mathestunde)); });
// --- s1: 27. August 1896, Sansibar ---
S(T.s1, T.s2, (t) => { meerKueste(t, { dawn: 1 }); palast(t, 700, 1290, 0.85, { flag: 1 }); screen(); if (t > T.august) { rrect(120, 260, 520, 130, 20, "#fbf4e4", { lw: 8, stroke: "#5a3a20" }); text("27.08.1896", 380, 345, 84, { font: "Lilita One", fill: "#5a3a20" }); } uhrBlatt(200, 1500, 110, 8, 55); if (t > T.sansibar1) { emoji("📍", 860, 480, 110, pop(t, T.sansibar1)); text("SANSIBAR", 860, 600, 64, { font: "Lilita One", fill: "#ffffff" }); } });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Wie kann ein Krieg nur 38 Minuten dauern?", (t) => { meerKueste(t); for (let k = 0; k < 3; k++) schiff(t, 160 + k * 160, 900 + k * 90, 0.4 + k * 0.06); palast(t, 820, 1290, 0.7, { flag: 1 }); screen(); emoji("🤔", 540, 1600, 110, pop(t, T.s2 + 0.4)); }, 2));
// --- s3: Sultan stirbt ---
S(T.s3, T.s4, (t) => { meerKueste(t, { dawn: 1 }); palast(t, 540, 1290, 1.0, { flag: 1, flagDrop: ramp(t, T.sultan3, T.sultan3 + 1) * 0.3 }); screen(); if (t > T.sultan3) emoji("🕯️", 860, 600, 110, pop(t, T.sultan3)); });
// --- s4: Khalid macht sich zum Sultan ---
S(T.s4, T.s5, (t) => { meerKueste(t); palast(t, 540, 1290, 1.0, { flag: 1 }); view(0, -560, 1); kh(t, 0, { smile: 0.9, teeth: 1, look: [0, 0.2], pose: (c) => { c.armR = { a: 2.5, b: 0.5, h: "open" }; c.armL = { a: -2.5, b: -0.5, h: "open" }; } }); if (t > T.khalid) text("KHALID", 540, 1700, 80, { font: "Lilita One", fill: "#ffffff" }); if (t > T.sultan4) emoji("👑", 540, 760, 120, pop(t, T.sultan4)); });
// --- s5: Briten wollten einen anderen ---
S(T.s5, T.s6, (t) => { meerKueste(t); schiff(t, 760, 1060, 0.7); view(0, -560, 1); P(t, -150, ADMIRAL, { seed: 5, turn: 0.2, look: [0.2, 0], smile: -0.9, pose: (c) => { c.browUp = -1; c.armR = { a: 1.8, b: 0.4, h: "point" }; } }); screen(); adHut(390, 885); if (t > T.problem) emoji("😠", 860, 560, 110, pop(t, T.problem)); if (t > T.briten5) emoji("🇬🇧", 220, 560, 100, pop(t, T.briten5)); });
// --- s6: Teaser eiskalt ---
S(T.s6, T.s7, (t) => { meerKueste(t, { dawn: 1 }); for (let k = 0; k < 5; k++) schiff(t, 100 + k * 220, 980 + (k % 2) * 80, 0.35); screen(); if (t > T.eiskalt) emoji("🥶", 220, 560, 110, pop(t, T.eiskalt)); emoji("👀", 860, 560, 110, pop(t, T.gleich)); });
// --- s7: Ultimatum bis 9 Uhr ---
S(T.s7, T.s8, (t) => taf(t, () => { rrect(240, 300, 600, 1200, 20, "#f0e0b0", { lw: 8, stroke: "#7a5a3a" }); text("ULTIMATUM", 540, 450, 90, { font: "Lilita One", fill: "#7a1a1a" }); for (let k = 0; k < 5; k++) line([[300, 560 + k * 70], [780, 560 + k * 70]], { lw: 5, stroke: "#b8a080" }); uhrBlatt(540, 1150, 170, 9, 0); if (t > T.verschwindest) text("RAUS BIS 9:00!", 540, 1420, 80, { font: "Lilita One", fill: "#e8303a" }); }));
// --- s8: Khalid sagt nein, 3000 Männer ---
S(T.s8, T.s9, (t) => { meerKueste(t); palast(t, 540, 1290, 1.0, { flag: 1 }); screen(); for (let k = 0; k < 14; k++) { ctx.save(); ctx.translate(80 + k * 72, 1420 + (k % 2) * 40); ctx.scale(0.3, 0.3); person(t, 0, k % 3 ? CAST["max"] : CAST["tim"], { seed: k, smile: -0.4 }); ctx.restore(); } view(0, -560, 1); kh(t, 0, { smile: -0.6, look: [0, 0.1], pose: (c) => { c.armR = { a: 0.6, b: 0.2, h: "open" }; c.armL = { a: -0.6, b: -0.2, h: "open" }; c.tilt = 0.15 * Math.sin(t * 8) * (t > T.nein ? 1 : 0); } }); if (t > T.nein) emoji("🙅", 860, 560, 110, pop(t, T.nein)); if (t > T.dreitausend) text("~3000", 540, 1780, 90, { font: "Lilita One", fill: "#ffffff" }); });
// --- s9: fünf Kriegsschiffe ---
S(T.s9, T.s10, (t) => { meerKueste(t); for (let k = 0; k < 5; k++) if (t > T.fuenf - 0.4 + k * 0.15) schiff(t, 120 + k * 210, 900 + (k % 2) * 120, 0.45); screen(); if (t > T.fuenf) text("5", 860, 560, 140, { font: "Lilita One", fill: "#ffffff" }); });
// --- s10: 9:02 – Schiffe schießen ---
S(T.s10, T.s11, (t) => { meerKueste(t); for (let k = 0; k < 3; k++) schiff(t, 160 + k * 150, 880 + k * 110, 0.5, { fire: T.schiessen + k * 0.2 }); palast(t, 860, 1290, 0.6, { flag: 1, fire: ramp(t, T.schiessen + 0.6, T.schiessen + 1.5) }); screen(); rrect(320, 250, 440, 160, 30, "#ffffff", { lw: 8 }); text("9:02", 540, 365, 110, { font: "Lilita One", fill: "#e8303a" }); if (t > T.schiessen) { for (let k = 0; k < 3; k++) { const f = ((t - T.schiessen) * 1.2 + k / 3) % 1; ell(lerp(450, 860, f), lerp(1000, 1050, f) - Math.sin(f * Math.PI) * 200, 10, 10, "#1a1a1a", { lw: 0 }); } } });
// --- s11: Palast brennt und stürzt ein ---
S(T.s11, T.s12, (t) => { meerKueste(t); palast(t, 540, 1290, 1.0, { flag: 1, fire: 1, ruin: 0.45 * ramp(t, T.stuerzt - 0.2, T.stuerzt + 0.6) }); screen(); if (t > T.stuerzt) emoji("💥", 860, 560, 120, pop(t, T.stuerzt)); });
// --- s12: Jacht versenkt ---
S(T.s12, T.s13, (t) => { meerKueste(t); schiff(t, 230, 960, 0.5, { fire: T.jacht }); jacht(t, 740, 1100, 0.9, ramp(t, T.versenkt - 0.3, T.versenkt + 1.5)); screen(); if (t > T.jacht) { text("DIE \"MARINE\"", 740, 820, 64, { font: "Lilita One", fill: "#ffffff" }); } if (t > T.versenkt) emoji("🫧", 760, 1060, 90, pop(t, T.versenkt + 0.5)); });
// --- s13: 9:40 – vorbei, Fahne runter ---
S(T.s13, T.s14, (t) => { meerKueste(t); palast(t, 540, 1290, 1.0, { flag: 1, fire: 0.5, ruin: 0.45, flagDrop: ramp(t, T.fahne, T.fahne + 0.8) }); screen(); rrect(320, 250, 440, 160, 30, "#ffffff", { lw: 8 }); text("9:40", 540, 365, 110, { font: "Lilita One", fill: "#2a2a2a" }); if (t > T.vorbei) emoji("🏳️", 860, 560, 110, pop(t, T.vorbei)); });
// --- s14: Verluste ---
S(T.s14, T.s15, (t) => taf(t, () => { text("SANSIBAR", 300, 420, 72, { font: "Lilita One", fill: "#c8102e" }); text("BRITEN", 780, 420, 72, { font: "Lilita One", fill: "#1a2a6a" }); line([[540, 340], [540, 1450]], { lw: 6, stroke: "#b8a080" }); if (t > T.fuenfhundert) { text("~500", 300, 800, 140, { font: "Lilita One", fill: "#2a2a2a" }); text("Tote & Verletzte", 300, 920, 46, { font: "Lilita One", fill: "#5a5a5a" }); } if (t > T.seemann) { text("1", 780, 800, 140, { font: "Lilita One", fill: "#2a2a2a" }); text("Verletzter", 780, 920, 46, { font: "Lilita One", fill: "#5a5a5a" }); } }));
// --- s15: Khalid flieht zur deutschen Botschaft ---
S(T.s15, T.s16, (t) => { meerKueste(t); screen(); rect(640, 600, 420, 700, "#f4ecdc", { lw: 6 }); rrect(670, 640, 360, 80, 10, "#2a2a2a", { lw: 4 }); text("KONSULAT", 850, 690, 50, { font: "Lilita One", fill: "#ffffff" }); rect(800, 1000, 120, 300, "#5a3a20", { lw: 5 }); rect(670, 740, 360, 30, "#1a1a1a", { lw: 0 }); rect(670, 770, 360, 30, "#d8001a", { lw: 0 }); rect(670, 800, 360, 30, "#ffce00", { lw: 0 }); view(0, -560, 1); const run = ramp(t, T.hintertuer - 0.3, T.deutschen + 1); kh(t, lerp(-420, 280, run), { tx: 50, smile: -0.6, turn: 0.6, look: [1, 0], pose: (c) => runPose(c, t, 1) }); screen(); if (t > T.hintertuer) emoji("🏃", 220, 560, 110, pop(t, T.hintertuer)); });
// --- s16: Rechnung für die Munition ---
S(T.s16, T.s17, (t) => taf(t, () => { rrect(240, 300, 600, 1200, 20, "#ffffff", { lw: 8 }); text("RECHNUNG", 540, 450, 96, { font: "Lilita One", fill: "#1a2a6a" }); for (let k = 0; k < 4; k++) { emoji("💣", 330, 620 + k * 150, 70, 1); line([[400, 620 + k * 150], [760, 620 + k * 150]], { lw: 5, stroke: "#b8b8b8" }); } if (t > T.bezahlen) { text("ZAHLT:", 540, 1270, 70, { font: "Lilita One", fill: "#2a2a2a" }); text("SANSIBAR", 540, 1380, 90, { font: "Lilita One", fill: "#c8102e" }); emoji("💸", 820, 380, 110, pop(t, T.bezahlen)); } }));
// --- s17: kürzester Krieg ---
S(T.s17, T.s18, (t) => { meerKueste(t); palast(t, 540, 1290, 1.0, { ruin: 1, fire: 0.3 }); screen(); emoji("🏆", 540, 600, 240, pop(t, T.kuerzester - 0.3)); if (t > T.kuerzester) text("KÜRZESTER KRIEG", 540, 820, 90, { font: "Lilita One", fill: "#ffd23a" }); });
// --- s18: Piç bindet Schuhe ---
S(T.s18, T.s19, (t) => { park(t); view(0, -560, 1); P(t, -100, PIC, { seed: 4, smile: -0.4, look: [0, 0.8], turn: 0.1, pose: (c) => { c.lean = 0.5; c.armL = { a: -0.3, b: -0.4, h: "open" }; c.armR = { a: 0.3, b: 0.4, h: "open" }; c.browUp = 1; } }); screen(); rrect(700, 300, 300, 160, 30, "#ffffff", { lw: 8 }); text(String(Math.min(99, Math.floor((t - T.s18) * 12))) + " MIN", 850, 405, 72, { font: "Lilita One", fill: "#e8303a" }); if (t > T.schuhe) emoji("👟", 540, 1450, 100, pop(t, T.schuhe)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { meerKueste(t); view(0, -560, 1); P(t, 0, PIC, { seed: 4, smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

const FOC = [[540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000]];
SHOTS.forEach((sh, i) => (sh.f = FOC[i]));
// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; GRAY = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  // Bildwechsel alle ~1,8 s: neuer Ausschnitt (Zoom/Schwenk um den Fokus) + leichte Fahrt – als Vektor-Transform
  const BD = sh.b - sh.a, bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0, 0, 0], [1.04, 0, 0, 0]][(bk + SHOTS.indexOf(sh)) % 2], bz = FR[0] * (1 + 0.02 * bu), pnx = (bu - 0.5) * FR[2], pny = (bu - 0.5) * FR[3], ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
  BASE = [ca, sa, -sa, ca, fx - ca * fx + sa * fy + pnx, fy - sa * fx - ca * fy + pny];
  ctx.save(); screen(); sh.fn(t, lt, sh.b - sh.a); ctx.restore(); BASE = [1, 0, 0, 1, 0, 0];
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = GRAY > 0 ? `grayscale(${GRAY.toFixed(2)})` : HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
    { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { const tz = 1.05 - 0.05 * te, tr = 0; main.translate(W / 2, H / 2); main.rotate(tr); main.scale(tz, tz); main.translate(-W / 2, -H / 2); } }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); // Übergang am Shot-Anfang: Wischer / Zoom-Stoß / Dreh / Kran – im Wechsel
  { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { main.save(); main.globalAlpha = 0.12; for (const k of [-1, 1]) { if (ty === 0) main.drawImage(buf, k * 70 * (1 - te), 0); else if (ty === 3) main.drawImage(buf, 0, k * 90 * (1 - te)); else { const z = 1 + k * 0.05 * (1 - te); main.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } } main.restore(); } } main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.15 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.load("40px 'Lilita One'"); await document.fonts.ready; ready = true; renderAt(pending); })();
