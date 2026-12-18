// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Opa sagt Autobahn ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const HH = (t, x, o = {}, z = 1) => { hitler(t, x, o); screen(); hitlerGesicht(540 + x * z, 960, z); };
const tafL = (t, draw) => tafel(t, (t) => land(t), draw, null, { fill: "#fbf6ea" });
S(0, T.s1, (t) => { room2(t); P(t, -200, OPA, { seed: 6, turn: 0.4, look: [0.6, 0], smile: 0.4, pose: (c) => { c.open = 0.4 + 0.4 * Math.sin(t * 8); c.armR = { a: 1.8, b: 0.5, h: "point" }; } }); P(t, 230, CAST["tim"], { seed: 4, turn: -0.4, look: [-0.6, 0], smile: -0.3, pose: (c) => { c.browUp = 1; } }); screen(); ebub(300, 520, 380, 220, pop(t, T.autobahn0 - 0.3), 40, 330, () => { emoji("🛣️", -60, 0, 110, 1); emoji("👍", 80, 0, 100, pop(t, T.autobahn0)); }); });
// --- s1: hört man oft ---
S(T.s1, T.s2, (t) => { room2(t); P(t, -200, OPA, { seed: 6, turn: 0.4, look: [0.6, 0], smile: 0.6, pose: (c) => { c.armR = { a: 2.4, b: 0.5, h: "thumb" }; } }); P(t, 230, CAST["tim"], { seed: 4, turn: -0.2, look: [0, 0], smile: -0.4, pose: (c) => { c.eyeS = 0.5; } }); screen(); emoji("🙄", 860, 560, 110, pop(t, T.s1 + 0.3)); });
// --- s2: Mythos? ---
S(T.s2, T.s3, fq("Hat Hitler die Autobahn erfunden?", (t) => { land(t); screen(); oldtimer(t, 540, 1650, 1.2, "#3a3a3a"); emoji("🤔", 860, 1250, 110, pop(t, T.mythos2)); }, 2));
// --- s3: Nein ---
S(T.s3, T.s4, (t) => { land(t); view(0, -560, 1); HH(t, 0, { smile: -0.5, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.4, b: 0.6, h: "open" }; } }); if (t > T.nein) stamp("NEIN!", 540, 600, pop(t, T.nein)); });
// --- s4: AVUS 1921 ---
S(T.s4, T.s5, (t) => { land(t, { schild: "AVUS", schild2: "BERLIN 1921" }); screen(); oldtimer(t, lerp(-200, 1300, ((t - T.s4) * 0.25) % 1), 1700, 1.2, "#7a2a1a"); if (t > T.kreuzungen) { emoji("🚦", 220, 600, 100, 1); emoji("❌", 220, 600, 140, pop(t, T.kreuzungen)); } });
// --- s5: Italien 1924 ---
S(T.s5, T.s6, (t) => { land(t, { schild: "AUTOSTRADA", schild2: "1924", schildCol: "#2a8a4a" }); screen(); oldtimer(t, lerp(1300, -200, ((t - T.s5) * 0.25) % 1), 1700, 1.2, "#c8302a", -1); if (t > T.italien) emoji("🇮🇹", 220, 600, 120, pop(t, T.italien)); });
// --- s6: Teaser peinlich ---
S(T.s6, T.s7, (t) => { land(t, { grau: 1 }); view(0, -560, 1); HH(t, 0, { smile: -0.8, look: [-0.5, 0], pose: (c) => { c.sweat = 1; c.browUp = 1; } }); emoji("😬", 220, 600, 110, pop(t, T.peinlichste)); emoji("👀", 860, 600, 110, pop(t, T.gleich)); });
// --- s7: HaFraBa-Plan ---
S(T.s7, T.s8, (t) => tafL(t, () => { karte(t, () => { const a = ramp(t, T.hamburg - 0.2, T.basel + 0.3); ort(560, 400, "HAMBURG", pop(t, T.hamburg)); ort(480, 900, "FRANKFURT", pop(t, T.frankfurt)); ort(420, 1380, "BASEL", pop(t, T.basel)); ctx.save(); ctx.setLineDash([24, 18]); line([[560, 400], [lerp(560, 480, Math.min(1, a * 2)), lerp(400, 900, Math.min(1, a * 2))]], { lw: 12, stroke: "#1a5aa8" }); if (a > 0.5) line([[480, 900], [lerp(480, 420, (a - 0.5) * 2), lerp(900, 1380, (a - 0.5) * 2)]], { lw: 12, stroke: "#1a5aa8" }); ctx.restore(); }); if (t > T.ingenieure) emoji("📐", 820, 380, 100, pop(t, T.ingenieure)); }));
// --- s8: Hitlers Partei war dagegen ---
S(T.s8, T.s9, (t) => { parlament(t); view(0, -560, 1); HH(t, 0, { smile: -0.9, look: [0, 0.1], pose: (c) => { c.browUp = -1; c.open = 0.6 + 0.4 * Math.sin(t * 10); c.armR = { a: 2.6, b: 0.4, h: "open" }; } }); if (t > T.dagegen) stamp("DAGEGEN!", 540, 560, pop(t, T.dagegen)); });
// --- s9: nur für Reiche ---
S(T.s9, T.s10, (t) => { parlament(t); view(0, -560, 1); HH(t, 0, { smile: -0.7, look: [0, 0.1], pose: (c) => { c.open = 0.6 + 0.4 * Math.sin(t * 10); c.armL = { a: -1.8, b: -0.4, h: "point" }; } }); ebub(760, 520, 340, 220, pop(t, T.reiche - 0.3), -100, 330, () => { emoji("🎩", -70, 0, 100, 1); emoji("🚗", 70, 0, 100, 1); }); });
// --- s10: Adenauer eröffnet Köln–Bonn 1932 ---
S(T.s10, T.s11, (t) => { land(t, { schild: "KÖLN – BONN", schild2: "1932" }); view(0, -560, 1); P(t, -150, { ...CAST["lehrer"], top: "#2a2a2a", glasses: false }, { seed: 8, turn: 0.2, look: [0.3, 0.2], smile: 0.6, pose: (c) => { c.armR = { a: 1.2, b: 1.0, h: "open" }; } }); screen(); const cut = t > T.bonn; line([[160, 1250], [cut ? 380 : 920, 1250]], { lw: 14, stroke: "#c8102e" }); if (cut) line([[700, 1250], [920, 1260]], { lw: 14, stroke: "#c8102e" }); emoji("✂️", 540, 1250, 90, pop(t, T.adenauer)); if (t > T.adenauer) text("ADENAUER", 390, 1720, 70, { font: "Lilita One", fill: "#ffffff" }); });
// --- s11: erste kreuzungsfreie Schnellstraße, vor Hitler ---
S(T.s11, T.s12, (t) => { land(t, { schild: "KÖLN – BONN", schild2: "1932" }); screen(); oldtimer(t, lerp(-200, 1300, ((t - T.s11) * 0.3) % 1), 1700, 1.2, "#1a3a6a"); if (t > T.jahr) { rrect(140, 330, 420, 150, 20, "#ffffff", { lw: 8 }); text("1933: HITLER", 350, 425, 60, { font: "Lilita One", fill: "#8a8a8a" }); emoji("⏳", 220, 600, 100, pop(t, T.jahr)); } });
// --- s12: zur Landstraße runtergestuft ---
S(T.s12, T.s13, (t) => { const d = t > T.landstrasse; land(t, { schild: d ? "LANDSTRASSE" : "KÖLN – BONN", schild2: d ? "" : "1932", schildCol: d ? "#e8c84a" : "#1a5aa8" }); view(0, -560, 1); HH(t, -250, { smile: 0.7, teeth: 1, turn: 0.5, look: [0.8, -0.2], pose: (c) => { c.armR = { a: 1.8, b: 0.4, h: "point" }; } }); if (d) stamp("RUNTERGESTUFT", 380, 560, pop(t, T.landstrasse)); });
// --- s13: damit die erste ihre ist ---
S(T.s13, T.s14, (t) => { land(t, { schild: "REICHS-", schild2: "AUTOBAHN" }); view(0, -560, 1); HH(t, -150, { smile: 0.9, teeth: 1, turn: 0.2, look: [0.2, 0], pose: (c) => { c.armR = { a: 2.6, b: 0.3, h: "open" }; c.armL = { a: -2.6, b: -0.3, h: "open" }; } }); screen(); if (t > T.erste) emoji("🥇", 220, 600, 120, pop(t, T.erste)); if (t > T.ihre) emoji("🤥", 860, 1250, 100, pop(t, T.ihre)); });
// --- s14: alte Pläne geklaut ---
S(T.s14, T.s15, (t) => { parlament(t); view(0, -560, 1); P(t, 250, { ...CAST["guenther"], top: "#f4f4f4" }, { seed: 5, turn: -0.4, look: [-0.6, 0], smile: -0.6, pose: (c) => { c.browUp = 1; } }); const g = ramp(t, T.plaene - 0.2, T.plaene + 0.6); HH(t, -200, { smile: 0.8, teeth: 1, turn: 0.4, look: [0.6, 0], pose: (c) => { c.armR = { a: 1.4, b: 0.4, h: "open" }; } }); screen(); ctx.save(); ctx.translate(lerp(700, 470, g), 1180); ctx.rotate(-0.1); rect(-90, -60, 180, 120, "#5a8ad8", { lw: 5 }); for (let k = 0; k < 3; k++) line([[-70, -30 + k * 30], [70, -30 + k * 30]], { lw: 4, stroke: "#ffffff" }); ctx.restore(); if (t > T.idee) stamp("MEINE IDEE!", 380, 560, pop(t, T.idee)); });
// --- s15: Jobs übertrieben ---
S(T.s15, T.s16, (t) => { land(t); screen(); for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(140 + k * 160, 1600); ctx.scale(0.45, 0.45); person(t, 0, { ...CAST["max"], top: "#6a6a5a" }, { seed: k + 2, smile: -0.6, pose: (c) => { c.lean = 0.3 + 0.2 * Math.sin(t * 4 + k); c.armR = { a: 1.0, b: 1.0, h: "open" }; } }); ctx.restore(); }
  if (t > T.millionen) { text("MILLIONEN?", 540, 420, 100, { font: "Lilita One", fill: "#ffffff" }); if (t > T.uebertrieben) emoji("❌", 860, 400, 130, pop(t, T.uebertrieben)); } if (t > T.hunderttausend) text("~100.000", 540, 600, 110, { font: "Lilita One", fill: "#ffd23a" }); if (t > T.geld) emoji("🪙", 860, 1150, 90, pop(t, T.geld)); });
// --- s16: geklaut und Werbung ---
S(T.s16, T.s17, (t) => { land(t); screen(); plakat(300, 760, 1.0, "AUTOBAHN!"); hitlerKopfPlakat(300, 860); view(0, -560, 1); HH(t, 250, { smile: 0.9, teeth: 1, turn: -0.3, look: [-0.5, 0], pose: (c) => { c.armL = { a: -1.8, b: -0.4, h: "point" }; } }); if (t > T.geklaut) stamp("GEKLAUT", 300, 1250, pop(t, T.geklaut)); });
// --- s17: das Beste ---
S(T.s17, T.s18, (t) => { land(t); screen(); oldtimer(t, 540, 1700, 1.5, "#2a2a2a"); emoji("🥁", 540, 700, 140, pop(t, T.s17 + 0.2)); });
// --- s18: kein Führerschein ---
S(T.s18, T.s19, (t) => { land(t); view(0, -560, 1); HH(t, 0, { smile: -0.6, look: [0, 0.2], pose: (c) => { c.browUp = 1; c.armR = { a: 0.9, b: 0.4, h: "open" }; c.armL = { a: -0.9, b: -0.4, h: "open" }; } }); fuehrerschein(540, 500, 1.0, pop(t, T.fuehrerschein - 0.3)); if (t > T.fuehrerschein) emoji("❌", 760, 420, 160, pop(t, T.fuehrerschein + 0.2)); if (t > T.fuehrerschein + 0.6) emoji("🤡", 220, 1250, 110, pop(t, T.fuehrerschein + 0.6)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { land(t); screen(); oldtimer(t, lerp(-200, 1300, ((t - T.s19) * 0.25) % 1), 1700, 1.2, "#1a3a6a"); });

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
