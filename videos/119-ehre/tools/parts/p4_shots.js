// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Leyla beschwert sich ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const mund = (t) => 0.25 + 0.5 * Math.abs(Math.sin(t * 10));
const fq3 = (txt, fn) => (t) => { fn(t); screen(); frageBanner(t, txt, T.s3 + 0.1); };
S(0, T.s1, (t) => { view(0, -560, 1.1); bgBedroom({}); P(t, 0, LEYLA, { seed: 5, look: [0, 0], smile: -0.7, pose: (c) => { c.brow = 1; c.armL = { a: 0.5, b: 2.2, h: "fist" }; c.armR = { a: -0.5, b: -2.2, h: "fist" }; if (t > T.leyla) c.mo = mund(t); } }); screen(); if (t > T.ehre) { LBL("„nur die Ehre", 540, 700, 84, "#ffe14a"); LBL("der Familie“", 540, 790, 84, "#ffe14a"); emoji("😤", 860, 960, 120, pop(t, T.ehre)); } });
// --- s1: Emre kommt um 2 Uhr, Baba macht Essen warm ---
S(T.s1, T.s2, (t) => { view(0, -560, 0.95); nachtRaum(t, 0.4); view(0, -560, 0.95); P(t, -230, EMRE, { seed: 4, turn: 0.4, look: [0.5, 0], smile: 1, teeth: 1, pose: (c) => { c.armR = { a: 1.0, b: 1.8, h: "thumb" }; } }); P(t, 260, BABA, { seed: 6, turn: -0.4, look: [-0.5, 0], smile: 1, pose: (c) => { c.armL = { a: -0.9, b: -1.2, h: "open" }; } }); screen(); uhr(860, 720, 110, 2, 0); LBL("02:00 🌙", 860, 900, 64); if (t > T.warm) teller(t, 540, 1560); if (t > T.pic) emoji("🙄", 200, 720, 120, pop(t, T.pic)); });
// --- s2: Leyla darf nichts ---
S(T.s2, T.s3, (t) => { view(0, -560, 0.9); bgBedroom({}); P(t, 0, LEYLA, { seed: 5, look: [0, 0.2], smile: -0.8, pose: (c) => { c.browUp = 1; } }); screen(); verbot("🥖", 200, 760, pop(t, T.baecker)); verbot("📱", 880, 760, pop(t, T.handy)); verbot("👭", 200, 1500, pop(t, T.freundinnen)); verbot("🏊", 880, 1500, pop(t, T.schwimmbad)); if (t > T.handy) LBL("ab 20 Uhr", 880, 920, 52); });
// --- s3: Frage ---
S(T.s3, T.s4, fq3("Warum darf der Sohn mehr als die Tochter?", (t) => { view(0, -560, 0.85); bgRoom({}); P(t, -260, EMRE, { seed: 4, look: [0.3, 0], smile: 1, teeth: 1 }); P(t, 260, LEYLA, { seed: 5, look: [-0.3, 0], smile: -0.6 }); screen(); waage(t, 540, 1380, 0.22 * Math.sin(Math.min(1, ramp(t, T.s3, T.s3 + 1)) * Math.PI / 2)); emoji("😎", 230, 1660, 80); emoji("😔", 850, 1460, 80); }));
// --- s4: Grund 1, was sagen die Leute ---
S(T.s4, T.s5, (t) => { view(0, -560, 0.6); bgRoom({}); for (let k = 0; k < 5; k++) if (k !== 2) P(t, -760 + k * 380, EXTRA[k + 2], { seed: 20 + k, turn: k < 2 ? 0.4 : -0.4, look: [k < 2 ? 0.6 : -0.6, 0], smile: -0.2, pose: (c) => { c.mo = mund(t + k); } }); P(t, 0, LEYLA, { seed: 5, look: [0, 0.2], smile: -0.6 }); screen(); LBL("Grund 1: der Ruf 👀", 540, 700, 80, "#ffe14a"); blase(240, 1000, 1, pop(t, T.leute), "Hast du gehört?"); blase(840, 1060, 1, pop(t, T.leute + 0.6), "Ihre Tochter …"); if (t > T.ruf) emoji("🏠", 540, 960, 110, pop(t, T.ruf)); });
// --- s5: Doppelmoral + Teaser ---
S(T.s5, T.s6, (t) => { if (t < T.gleich) { view(0, -560, 0.85); bgRoom({}); P(t, -260, EMRE, { seed: 4, look: [0.3, 0], smile: 1, teeth: 1, pose: (c) => { c.armL = { a: 0.8, b: 0.4, h: "open" }; c.armR = { a: -0.8, b: -0.4, h: "open" }; } }); if (t > T.tochter5) P(t, 260, LEYLA, { seed: 5, look: [-0.3, 0], smile: -0.7, pose: (c) => { c.sweat = 1; } }); screen(); if (t > T.jungs) blase(280, 760, 1, pop(t, T.jungs), "Jungs sind halt so 🤷"); if (t > T.verwandtschaft) { blase(800, 700, 1, pop(t, T.verwandtschaft), "Schande!"); blase(860, 880, 1, pop(t, T.verwandtschaft + 0.3), "Was sagen die Leute?"); } }
  else { softBg(t, "#2a1a3a", "#5a1a2a"); screen(); emoji("⚠️", 540, 900, 260, pop(t, T.gleich)); LBL("Gleich wird's ernst", 540, 700, 84, "#ffe14a"); } });
// --- s6: Grund 2, selbst so erzogen ---
S(T.s6, T.s7, (t) => { view(0, -560, 0.85); bgRoom({}); P(t, -260, DEDE, { seed: 9, turn: 0.3, look: [0.3, 0], smile: -0.6, pose: (c) => { c.brow = 1; c.armL = { a: 0.5, b: 2.2, h: "fist" }; c.armR = { a: -0.5, b: -2.2, h: "fist" }; } }); P(t, 260, BABA, { seed: 6, turn: -0.3, look: [-0.3, 0], smile: -0.6, pose: (c) => { c.brow = 1; if (t > T.weiter) { c.armL = { a: 0.5, b: 2.2, h: "fist" }; c.armR = { a: -0.5, b: -2.2, h: "fist" }; } } }); screen(); LBL("Grund 2: selbst so erzogen", 540, 700, 70, "#ffe14a"); LBL("Opa", 280, 1620, 60); LBL("Yunus", 800, 1620, 60); if (t > T.weiter) emoji("🔁", 540, 1000, 120, pop(t, T.weiter)); });
// --- s7: Grund 3, Angst vor Kontrollverlust ---
S(T.s7, T.s8, (t) => { view(0, -560, 1.05); bgRoom({}); P(t, 0, BABA, { seed: 6, look: [0, 0.1], smile: -0.7, pose: (c) => { c.sweat = 1; c.browUp = 1; c.armR = { a: 1.2, b: 1.6, h: "fist" }; } }); screen(); LBL("Grund 3: Angst 😰", 540, 700, 80, "#ffe14a"); if (t > T.entscheidungen) emoji("🧭", 200, 1000, 110, pop(t, T.entscheidungen)); if (t > T.kontrolle7) schloss(880, 1080, 0.8 * pop(t, T.kontrolle7)); });
// --- s8: Schutz? Jungs öfter in Unfälle verwickelt ---
S(T.s8, T.s9, (t) => { view(0, -560, 0.85); bgRoom({}); P(t, 260, LEYLA, { seed: 5, look: [-0.3, 0], smile: 0 }); P(t, -260, EMRE, { seed: 4, look: [0.3, 0], smile: t > T.unfaelle ? -0.6 : 0.5, pose: (c) => { if (t > T.unfaelle) c.extra = (R, AL, AR, hx, hy) => { rrect(hx - 70, hy - 70, 140, 34, 14, "#f6f2ea", { lw: 4 }); }; } }); screen(); if (t > T.schutz) emoji("🛡️", 800, 760, 130, pop(t, T.schutz)); if (t > T.unfaelle) { emoji("🚗💥", 270, 760, 100, pop(t, T.unfaelle)); emoji("🤕", 120, 1000, 90, pop(t, T.unfaelle + 0.3)); } if (t > T.schlaegereien) LBL("Jungs: öfter Unfälle & Schlägereien", 540, 1640, 54, "#ffe14a"); });
// --- s9: Kontrolle statt Sicherheit ---
S(T.s9, T.s10, (t) => { view(0, -560, 1.05); bgRoom({}); P(t, 0, BABA, { seed: 6, look: [0, 0], smile: -0.4, pose: (c) => { c.brow = 1; } }); screen(); if (t > T.sicherheit) { emoji("🛡️", 220, 820, 110, pop(t, T.sicherheit)); emoji("❌", 220, 820, 150, pop(t, T.sicherheit + 0.3)); } stamp("KONTROLLE", 540, 720, pop(t, T.kontrolle9), "#e8303a"); });
// --- s10: nicht Herkunft oder Religion ---
S(T.s10, T.s11, (t) => { softBg(t, "#e8f4ff", "#c8e0ff"); for (let k = 0; k < 5; k++) { view(0, -560, 0.55); P(t, -880 + k * 440, EXTRA[(k * 3 + 1) % 14], { seed: 40 + k, look: [0, 0.1], smile: -0.2, pose: (c) => { c.brow = 1; c.armL = { a: 0.5, b: 2.2, h: "fist" }; c.armR = { a: -0.5, b: -2.2, h: "fist" }; } }); } screen(); if (t > T.herkunft) LBL("nicht Herkunft, nicht Religion", 540, 700, 66, "#ffffff"); if (t > T.ueberall) emoji("🌍", 540, 920, 140, pop(t, T.ueberall)); });
// --- s11: Einsperren ist strafbar ---
S(T.s11, T.s12, (t) => { softBg(t, "#2a2a3a", "#4a3a4a"); screen(); tuer(t, 540, 1480, pop(t, T.einsperrt)); if (t > T.strafbar) stamp("STRAFBAR", 540, 720, pop(t, T.strafbar), "#ff4a4a"); if (t > T.freiheitsberaubung) zahl("§ 239 StGB · Freiheitsberaubung", 1660); emoji("⚖️", 160, 960, 110); });
// --- s12: Hilfenummern ---
S(T.s12, T.s13, (t) => { softBg(t, "#e8fff0", "#b8f0d0"); screen(); phone(540, 1060, 0.8, () => { rect(-272, -548, 544, 1100, "#ffffff", { lw: 0 }); text("📞 Hilfe", 0, -380, 60, { font: "Lilita One", fill: "#2a2a2a" }); if (t > T.hilfetelefon) { rrect(-230, -260, 460, 220, 30, "#e85a8a", { lw: 6 }); text("Hilfetelefon", 0, -200, 42, { font: "Lilita One", fill: "#ffffff" }); text("116 016", 0, -100, 84, { font: "Lilita One", fill: "#ffffff" }); }
  if (t > T.kummer) { rrect(-230, 40, 460, 220, 30, "#3a8ae8", { lw: 6 }); text("Nummer gegen Kummer", 0, 100, 38, { font: "Lilita One", fill: "#ffffff" }); text("116 111", 0, 200, 84, { font: "Lilita One", fill: "#ffffff" }); } text("kostenlos · anonym", 0, 420, 40, { font: "Lilita One", fill: "#2a9a4a" }); }); });
// --- s13: Leyla redet mit Baba ---
S(T.s13, T.s14, (t) => { view(0, -560, 0.9); bgRoom({}); P(t, -250, LEYLA, { seed: 5, turn: 0.4, look: [0.5, 0], smile: 0.2, pose: (c) => { c.mo = t < T.zugehoert ? mund(t) : 0; c.armR = { a: 0.9, b: 1.0, h: "open" }; } }); P(t, 250, BABA, { seed: 6, turn: -0.4, look: [-0.5, 0], smile: t > T.zugehoert ? 0.4 : -0.2 }); screen(); if (t > T.ruhig) emoji("🕊️", 540, 760, 100, pop(t, T.ruhig)); if (t > T.zugehoert) emoji("👂", 860, 760, 110, pop(t, T.zugehoert)); });
// --- s14: Bäcker + Emre muss um 12 heim ---
S(T.s14, T.s15, (t) => { if (t < T.emre14) { baecker(t); view(0, -560, 0.85); P(t, lerp(-500, -120, ramp(t, T.s14, T.s14 + 1.5)), LEYLA, { seed: 5, turn: 0.5, look: [0.4, 0], smile: 1, teeth: 1, pose: (c) => { if (t < T.s14 + 1.5) walkPose(c, t); } }); screen(); haken("🥖", 860, 1300, pop(t, T.baecker14)); }
  else { view(0, -560, 1.05); nachtRaum(t, 0.3); view(0, -560, 1.05); P(t, 0, EMRE, { seed: 4, look: [0, 0.1], smile: -0.8, pose: (c) => { c.brow = 1; c.armL = { a: 0.5, b: 2.2, h: "fist" }; c.armR = { a: -0.5, b: -2.2, h: "fist" }; } }); screen(); uhr(860, 760, 100, 12, 0); LBL("00:00", 860, 930, 64); emoji("😤", 200, 760, 110, pop(t, T.emre14)); } });
// --- s15: Kommentarfrage ---
S(T.s15, T.s16, (t) => { view(0, -560, 0.85); bgRoom({}); P(t, -260, EMRE, { seed: 4, look: [0, 0], smile: 0.3 }); P(t, 260, LEYLA, { seed: 5, look: [0, 0], smile: 0.6 }); screen(); LBL("Bruder oder Schwester?", 540, 700, 76, "#ffe14a"); if (t > T.kommentare) LBL("💬 Schreib's in die Kommentare!", 540, 1660, 58); });
// --- s16: Loop: ein Mensch ---
S(T.s16, T.s17, (t) => { view(0, -560, 1.1); bgBedroom({}); P(t, 0, LEYLA, { seed: 5, look: [0, 0], smile: 1, teeth: t > T.mensch ? 1 : 0 }); screen(); if (t > T.mensch) { LBL("ein Mensch ❤️", 540, 720, 96, "#ff7aa8"); } });
// --- s17: Outro ---
S(T.s17, T.ende + 1, (t) => { view(0, -560, 0.85); bgRoom({}); P(t, -260, EMRE, { seed: 4, look: [0, 0], smile: 0.6 }); P(t, 260, LEYLA, { seed: 5, look: [0, 0], smile: 0.8 }); });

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
