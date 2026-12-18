// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Bett, Licht aus, Spinne an der Decke ---
S(0, T.s1, (t) => { zimmer(t); schlaefer(t, ICH, { awake: 1, smile: -0.2, pose: (c) => { c.look = [0.3, -1]; } }); screen(); spinne(t, lerp(200, 520, ramp(t, T.spinne0 - 0.5, T.s1)), 160, 1.0, { walk: 1, rot: Math.PI }); if (t > T.licht - 0.1) nacht(t); });
// --- s1: Kumpel Piç: 8 Spinnen im Jahr ---
S(T.s1, T.s2, (t) => { zimmer(t); view(0, -560, 1.0); person(t, -230, ICH, { turn: 0.4, look: [0.6, 0], smile: -0.5, seed: 3, pose: (c) => { c.browUp = 1; } }); person(t, 240, PIC, { turn: -0.4, look: [-0.6, 0], smile: 0.9, teeth: 1, seed: 4, pose: (c) => { c.armR = { a: 2.3, b: 0.5, h: "open" }; } }); screen(); spinne(t, 400, 160, 0.9, { rot: Math.PI }); nacht(t, [[880, 420, 520], [540, 1100, 500]]);
  ebub(720, 560, 360, 260, pop(t, T.acht - 0.2), 100, 160, () => { for (let k = 0; k < 8; k++) if (t > T.acht + k * 0.08) text("🕷️", -120 + (k % 4) * 80, -40 + Math.floor(k / 4) * 80, 60, { font: "Noto Color Emoji" }); }); if (t > T.verschluckt) emoji("😱", 310, 640, 110, pop(t, T.verschluckt)); });
// --- s2: Mythos? Spinne seilt sich ab ---
S(T.s2, T.s3, fq("Verschluckst du im Schlaf 8 Spinnen im Jahr?", (t) => { zimmer(t); schlaefer(t, ICH, { mo: 0.6 }); screen(); const y = lerp(160, 900, ramp(t, T.s2, T.wirklich + 0.3)); faden(560, 0, y); spinne(t, 560, y, 1.1); nacht(t); screen(); emoji("❓", 860, 640, 140, pop(t, T.wirklich)); }));
// --- s3: Nein – Spinne krabbelt zurück ---
S(T.s3, T.s4, (t) => { zimmer(t); schlaefer(t, ICH, { mo: 0.6 }); screen(); const y = lerp(900, 160, ramp(t, T.nein, T.nein + 1.5)); faden(560, 0, y); spinne(t, 560, y, 1.1, { scared: 1 }); nacht(t); screen(); emoji("❌", 860, 640, 150, pop(t, T.nein)); });
// --- s4: für die Spinne bist du ein Monster ---
S(T.s4, T.s5, (t) => { zimmer(t); view(-200, -235, 2.8); bett(0, -100); lying(t, 60, -290, ICH, { smile: 0.1, seed: 5, pose: (c) => { c.eyeS = 0.08; c.mo = 0.5 + 0.3 * Math.sin(t * 3); } }); decke(60, -140, t); screen(); spinne(t, 860, 600, 2.2, { scared: t > T.monster }); nacht(t); if (t > T.monster) { const s = 1 + 0.03 * Math.sin(t * 30); ctx.save(); ctx.translate(540, 960); ctx.scale(s, s); ctx.translate(-540, -960); ctx.restore(); } });
// --- s5: Herz, Lunge, Schnarchen ---
S(T.s5, T.s6, (t) => { zimmer(t); schlaefer(t, ICH, { mo: 0.3 + 0.4 * Math.abs(Math.sin(t * 2)) }); screen(); spinne(t, 820, 160, 0.9, { rot: Math.PI }); nacht(t); screen();
  if (t > T.herz) { const b = 1 + 0.25 * Math.max(0, Math.sin(t * 8)); emoji("❤️", 470, 1040, 80 * b, 1); wellen(t, 470, 1040, 2, "#ff5a6a", 40); } if (t > T.lunge) emoji("🫁", 600, 1020, 90, pop(t, T.lunge)); if (t > T.schnarchst) for (let k = 0; k < 3; k++) { const f = (t * 0.8 + k / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - f; text("Z", 340 + f * 200, 900 - f * 300, 60 + f * 50, { font: "Lilita One", fill: "#ffffff" }); ctx.restore(); } });
// --- s6: Teaser – woher kommt die Zahl ---
S(T.s6, T.s7, (t) => { tafel(t, zimmer, () => { for (let k = 0; k < 8; k++) emoji("🕷️", 330 + (k % 4) * 140, 760 + Math.floor(k / 4) * 160, 110, pop(t, T.s6 + k * 0.1)); emoji("❓", 540, 1150, 170, pop(t, T.zahl)); }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0, seed: 3 }); person(t, 380, PIC, { s: 0.85, turn: -0.5, look: [-0.4, -0.5], smile: 0.6, seed: 4 }); }); nacht(t, [[540, 700, 800]]); });
// --- s7: feine Haare spüren Vibration ---
S(T.s7, T.s8, (t) => { tafel(t, zimmer, () => { spinne(t, 540, 860, 4.0, { hair: t > T.haaren - 0.3 }); if (t > T.vibration) wellen(t, 540, 1250, 3, "#e8603a", 40); }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.2, seed: 3 }); }); nacht(t, [[540, 700, 800]]); });
// --- s8: Körper vibriert = Warnsignal ---
S(T.s8, T.s9, (t) => { zimmer(t); schlaefer(t, ICH, { mo: 0.4 }); screen(); wellen(t, 480, 1030, 3, "#ffe14a", 80); spinne(t, 840, 300, 1.0, { scared: 1, rot: Math.PI }); nacht(t); screen(); if (t > T.warnsignal) emoji("⚠️", 840, 520, 120, pop(t, T.warnsignal)); });
// --- s9: Atem wie ein Sturm ---
S(T.s9, T.s10, (t) => { zimmer(t); view(-190, -225, 2.6); bett(0, -100); lying(t, 60, -290, ICH, { smile: 0, seed: 5, pose: (c) => { c.eyeS = 0.08; c.mo = 0.7; } }); decke(60, -140, t); screen(); const g = t > T.atem ? 1 : 0; for (let k = 0; k < 6; k++) { const f = (t * 1.4 + k / 6) % 1; ctx.save(); ctx.globalAlpha = g * (1 - f) * 0.8; line([[560 + f * 400, 940 + k * 30 - 60], [660 + f * 400, 920 + k * 30 - 60 + Math.sin(f * 10) * 20], [760 + f * 400, 940 + k * 30 - 60]], { lw: 8, stroke: "#e8f0ff" }); ctx.restore(); }
  const blow = t > T.sturm ? ramp(t, T.sturm, T.sturm + 1) : 0; spinne(t, 820 + blow * 300, 720 - blow * 200, 1.6, { scared: 1, rot: blow * 6 }); nacht(t); });
// --- s10: kein Ort für Spinnen – sie geht ---
S(T.s10, T.s11, (t) => { zimmer(t); schlaefer(t, ICH, { mo: 0.3 }); screen(); spinne(t, lerp(300, 1150, ramp(t, T.s10, T.s11)), 160, 0.9, { walk: 1, rot: Math.PI }); nacht(t); screen(); if (t > T.freiwillig) emoji("🙅", 300, 600, 110, pop(t, T.freiwillig)); });
// --- s11: Lippen spüren, aufwachen ---
S(T.s11, T.s12, (t) => { zimmer(t); const w = t > T.aufwachen; schlaefer(t, ICH, { awake: w, mo: w ? 1 : 0.3, smile: w ? -0.8 : 0, pose: (c) => { if (w) c.browUp = 1; } }); screen(); if (t > T.lippen && !w) { faden(300, 0, 960); spinne(t, 300, 960, 0.7); } nacht(t); screen(); if (w) emoji("😳", 860, 600, 120, pop(t, T.aufwachen)); });
// --- s12: woher die Acht ---
S(T.s12, T.s13, (t) => { tafel(t, zimmer, () => { const a = pop(t, T.acht12); ctx.save(); ctx.translate(540, 880); ctx.scale(a, a); text("8", 0, 0, 520, { font: "Lilita One", fill: "#2a2228" }); ctx.restore(); emoji("❓", 820, 650, 140, pop(t, T.acht12 + 0.3)); }, (t) => { view(0, -560, 1.0); person(t, 380, PIC, { s: 0.85, turn: -0.5, look: [-0.4, -0.5], smile: 0.4, seed: 4 }); }); nacht(t, [[540, 700, 800]]); });
// --- s13: angeblich erfunden, um Unsinn zu testen ---
S(T.s13, T.s14, (t) => { tafel(t, zimmer, () => { rrect(220, 560, 640, 760, 10, "#ffffff", { lw: 6 }); rect(260, 600, 560, 70, "#2a2228", { lw: 0 }); for (let k = 0; k < 8; k++) emoji("🕷️", 320 + (k % 4) * 140, 760 + Math.floor(k / 4) * 110, 80, pop(t, T.erfunden + k * 0.05)); for (let k = 0; k < 5; k++) rect(260, 1000 + k * 50, 560 - (k % 2) * 140, 18, "#a8a0a0", { lw: 0 }); if (t > T.unsinn) emoji("🤥", 820, 620, 140, pop(t, T.unsinn)); }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: -0.3, seed: 3, pose: (c) => { c.browUp = 1; } }); }); nacht(t, [[540, 700, 800]]); });
// --- s14: Quelle nie gefunden ---
S(T.s14, T.s15, (t) => { tafel(t, zimmer, () => { rrect(220, 560, 640, 760, 10, "#ffffff", { lw: 6 }); for (let k = 0; k < 9; k++) rect(260, 620 + k * 70, 560 - (k % 3) * 120, 22, "#a8a0a0", { lw: 0 }); const x = 400 + Math.sin(t * 2) * 180, y = 900 + Math.cos(t * 1.6) * 200; ell(x, y, 100, 100, "rgba(200,230,255,0.4)", { lw: 14 }); line([[x + 70, y + 70], [x + 170, y + 170]], { lw: 24 }); if (t > T.quelle) emoji("❌", 760, 620, 150, pop(t, T.quelle)); }, (t) => { view(0, -560, 1.0); person(t, 380, PIC, { s: 0.85, turn: -0.5, look: [-0.4, -0.5], smile: -0.2, seed: 4, pose: (c) => { c.browUp = 1; } }); }); nacht(t, [[540, 700, 800]]); });
// --- s15: Mythos über einen Mythos – Handy ---
S(T.s15, T.s16, (t) => { zimmer(t); view(0, -560, 1.0); person(t, -60, ICH, { turn: 0.1, look: [0.2, 0.5], smile: 0.6, seed: 3, pose: (c) => { c.armR = { a: 0.9, b: 1.6, h: "fist" }; } }); screen(); const z = 1 + ((t - T.s15) * 0.35) % 1; ctx.save(); ctx.translate(640, 1060); for (let k = 0; k < 5; k++) { const s = Math.pow(0.6, k) * z; rrect(-150 * s, -260 * s, 300 * s, 520 * s, 30 * s, k % 2 ? "#ffffff" : "#2a2228", { lw: 4 }); } emoji("🕷️", 0, 0, 60 * z * 0.13, 1); ctx.restore(); nacht(t, [[640, 1060, 400]]); screen(); if (t > T.internet) emoji("🤯", 300, 600, 110, pop(t, T.internet)); });
// --- s16: Spinnen fressen Mücken ---
S(T.s16, T.s17, (t) => { zimmer(t); screen(); netz(280, 240, 220); for (let k = 0; k < 3; k++) muecke(200 + k * 80, 200 + k * 50, 1.4); spinne(t, 280, 240, 1.1); for (let k = 0; k < 3; k++) muecke(700 + Math.sin(t * 5 + k) * 120, 700 + Math.cos(t * 4 + k) * 80 + k * 60, 1.6); schlaefer(t, ICH, { mo: 0.2, smile: 0.4 }); nacht(t, [[880, 420, 520], [280, 240, 400]]); screen(); if (t > T.muecken) emoji("😋", 520, 320, 90, pop(t, T.muecken)); });
// --- s17: lass sie in Ruhe ---
S(T.s17, T.s18, (t) => { zimmer(t); schlaefer(t, ICH, { mo: 0.1, smile: 0.7 }); screen(); spinne(t, 640, 160, 0.9, { rot: Math.PI }); nacht(t); screen(); if (t > T.ruhe) { emoji("😴", 300, 700, 110, pop(t, T.ruhe)); emoji("🤝", 640, 340, 80, pop(t, T.ruhe + 0.3)); } });
// --- s18: Kumpel Piç schnarcht mit offenem Mund ---
S(T.s18, T.s19, (t) => { zimmer(t); schlaefer(t, PIC, { mo: 1.0 + 0.2 * Math.sin(t * 4), smile: 0 }); screen(); spinne(t, 820, 160, 0.9, { rot: Math.PI, scared: 1 }); nacht(t); screen(); for (let k = 0; k < 3; k++) { const f = (t * 0.9 + k / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - f; text("Z", 340 + f * 220, 900 - f * 320, 60 + f * 60, { font: "Lilita One", fill: "#ffffff" }); ctx.restore(); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { zimmer(t); view(0, -560, 1.0); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); spinne(t, 820, 160, 0.9, { rot: Math.PI }); });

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
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
