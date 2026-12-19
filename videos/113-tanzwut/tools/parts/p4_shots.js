// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: wahre Geschichte, Straßburg 1518 ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const trof = (t, x = 0, o = {}) => P(t, x, TROF, { seed: 6, y: -Math.abs(Math.sin(t * 7.6)) * 24, smile: o.smile ?? 0.3, look: [Math.sin(t * 2) * 0.4, -0.1], pose: (c) => { tanz(c, t); if (o.muede) { c.sweat = 1; c.eyeS = 0.6; } } });
S(0, T.s1, (t) => { strasse(t); view(0, -560, 1); trof(t); screen(); if (t > T.wahre) stamp("WAHR!", 540, 1480, pop(t, T.wahre), "#e8303a", -0.15); if (t > T.strassburg) LBL("Straßburg 1518", 540, 660, 90, "#ffe14a"); if (t > T.jahre) LBL("vor 500 Jahren", 540, 1700, 80, "#ffffff"); });
// --- s1: tagelang ---
S(T.s1, T.s2, (t) => { const n = t > T.tagelang ? Math.floor((t - T.tagelang) * 2) % 2 : 0; strasse(t, { nacht: n }); view(0, -560, 1.15); trof(t, 0, { muede: t > T.tagelang }); screen(); const tag = t > T.tagelang ? 1 + Math.floor((t - T.tagelang) * 2) : 1; LBL("Tag " + tag, 540, 420, 110, "#ffe14a"); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Was war los bei der Tanzwut von 1518?", (t) => { strasse(t); view(0, -560, 0.9); trof(t); }));
// --- s3: Frau Troffea, Chronik ---
S(T.s3, T.s4, (t) => { strasse(t); view(0, -560, 1); trof(t, -230); screen(); if (t > T.troffea) LBL("Frau Troffea", 320, 520, 80, "#ffe14a"); if (t > T.aufgeschrieben) chronik(t - T.aufgeschrieben, 780, 900, 0.75 * pop(t, T.aufgeschrieben)); if (t > T.allein) emoji("👀", 780, 1460, 110, pop(t, T.allein)); });
// --- s4: über dreißig ---
S(T.s4, T.s5, (t) => { strasse(t); menge(t, t > T.dreissig ? 14 : 4, 0.6); screen(); if (t > T.dreissig) LBL("30+", 540, 420, 160, "#ffe14a"); });
// --- s5: vierhundert ---
S(T.s5, T.s6, (t) => { strasse(t); menge(t, 28, 0.42, 120); screen(); if (t > T.vierhundert) LBL("bis zu 400", 540, 420, 130, "#e8303a"); });
// --- s6: Teaser – schlechteste Idee ---
S(T.s6, T.s7, (t) => { strasse(t); view(0, -560, 1.2); P(t, 0, HERR, { seed: 8, look: [0.3, -0.2], smile: 0.6, pose: (c) => { c.armR = { a: 2.8, b: 1.6, h: "point" }; c.browUp = 1; } }); screen(); if (t > T.schlechteste) { emoji("🤦", 820, 560, 150, pop(t, T.schlechteste)); LBL("schlechteste Idee", 540, 380, 84, "#e8303a"); } });
// --- s7: müde tanzen ---
S(T.s7, T.s8, (t) => { strasse(t); view(0, -560, 1.1); P(t, -180, HERR, { seed: 8, turn: 0.3, look: [0.5, -0.2], smile: 0.8, pose: (c) => { c.armR = { a: 2.9, b: 1.4, h: "thumb" }; } }); trof(t, 260, { muede: 1 }); screen(); emoji("💡", 360, 420, 120, pop(t, T.s7 + 0.2)); if (t > T.muede) LBL("„Einfach müde tanzen!“", 540, 600, 70, "#ffffff"); });
// --- s8: Bühne, Musiker, Tänzer ---
S(T.s8, T.s9, (t) => { strasse(t); buehne(t); menge(t, 7, 0.5, -80); screen(); if (t > T.buehne) LBL("Bühne", 540, 620, 90, "#ffe14a"); if (t > T.musiker) { emoji("🥁", 240, 960, 120, pop(t, T.musiker)); emoji("🪈", 840, 960, 120, pop(t, T.musiker + 0.15)); } if (t > T.taenzer) emoji("💰", 540, 420, 130, pop(t, T.taenzer)); });
// --- s9: Tag und Nacht ---
S(T.s9, T.s10, (t) => { const n = t > T.nacht ? Math.floor((t - T.nacht) * 2.5) % 2 : 0; strasse(t, { nacht: n }); buehne(t); menge(t, 7, 0.5, -80); screen(); noten(t, 540, 820, 380, 6); if (t > T.trommeln) emoji("🥁", 220, 520, 110, pop(t, T.trommeln)); });
// --- s10: nur schlimmer ---
S(T.s10, T.s11, (t) => { strasse(t); const n = Math.round(lerp(10, 28, ramp(t, T.schlimmer, T.s11))); menge(t, n, 0.42, 120); screen(); if (t > T.schlimmer) emoji("📈", 860, 480, 140, pop(t, T.schlimmer)); });
// --- s11: Erschöpfung ---
S(T.s11, T.s12, (t) => { strasse(t, { nacht: 1 }); menge(t, 10, 0.55, 0, 1); screen(); if (t > T.zusammen) emoji("😵", 260, 480, 130, pop(t, T.zusammen)); if (t > T.toten) emoji("🕯️", 820, 480, 130, pop(t, T.toten)); });
// --- s12: verboten ---
S(T.s12, T.s13, (t) => { strasse(t); view(0, -560, 1); P(t, 0, HERR, { seed: 8, look: [0, 0], smile: -0.6, pose: (c) => { c.brow = 1; c.armL = { a: -2.6, b: -0.6, h: "open" }; c.armR = { a: 2.6, b: 0.6, h: "open" }; } }); screen(); if (t > T.verboten) { stamp("VERBOTEN", 540, 420, pop(t, T.verboten)); emoji("🎵", 300, 640, 100); emoji("🚫", 300, 640, 150, pop(t, T.verboten + 0.2)); emoji("💃", 780, 640, 100); emoji("🚫", 780, 640, 150, pop(t, T.verboten + 0.3)); } });
// --- s13: Kapelle in den Bergen ---
S(T.s13, T.s14, (t) => { berge(t); screen(); kapelle(780, 1160, 0.9); view(0, -560, 0.5); for (let k = 0; k < 5; k++) person(t, -700 + k * 220 + (t - T.s13) * 120, MA[k], { seed: k + 20, turn: 0.8, s: 0.9, look: [0.6, 0], pose: (c) => walkPose(c, t + k) }); screen(); if (t > T.kapelle) LBL("Kapelle St. Veit", 540, 420, 84, "#ffe14a"); if (t > T.berge) emoji("⛰️", 220, 620, 110, pop(t, T.berge)); });
// --- s14: abgeklungen ---
S(T.s14, T.s15, (t) => { berge(t); screen(); kapelle(820, 1160, 0.8); view(0, -560, 1); P(t, -120, TROF, { seed: 6, look: [0, -0.1], smile: 0.8, pose: (c) => { c.eyeS = 0.3; } }); screen(); if (t > T.abgeklungen) { emoji("😮‍💨", 300, 520, 130, pop(t, T.abgeklungen)); LBL("Ruhe", 760, 420, 110, "#3aa85a"); } });
// --- s15: Hunger, Krankheiten, Angst ---
S(T.s15, T.s16, (t) => { strasse(t, { nacht: 1 }); screen(); sorgen(t, 220, 900, "🍞", "Hunger", t > T.hunger ? pop(t, T.hunger) : 0); sorgen(t, 540, 900, "🤒", "Krankheit", t > T.krankheiten ? pop(t, T.krankheiten) : 0); sorgen(t, 860, 900, "😨", "Angst", t > T.angst ? pop(t, T.angst) : 0); LBL("Warum?", 540, 480, 120, "#ffe14a"); });
// --- s16: Massenhysterie, Trance ---
S(T.s16, T.s17, (t) => { softBg(t, "#2a1a4a", "#5a2a6a"); if (t > T.trance) { ctx.save(); ctx.globalAlpha = 0.6; spiral(540, 900, 700, t, "#b88aff"); ctx.restore(); } menge(t, 7, 0.55, 0); screen(); if (t > T.massenhysterie) LBL("Massenhysterie", 540, 420, 100, "#ffe14a"); if (t > T.trance) LBL("Trance", 540, 1700, 100, "#b88aff"); });
// --- s17: Mutterkorn ---
S(T.s17, T.s18, (t) => { softBg(t, "#ffe9c8", "#f2c898"); screen(); brot(540, 900, 1.6, t > T.mutterkorn ? ramp(t, T.mutterkorn, T.mutterkorn + 0.6) : 0); if (t > T.mutterkorn) LBL("Mutterkorn 🍄", 540, 480, 96, "#7a3aef"); if (t > T.unwahrscheinlich) stamp("EHER NICHT", 540, 1380, pop(t, T.unwahrscheinlich)); });
// --- s18: Piç und die Hausaufgaben ---
S(T.s18, T.s19, (t) => { view(0, -560, 1); bgRoom({}); const hw = t > T.hausaufgaben; PICp(t, -120, { y: hw ? -Math.abs(Math.sin(t * 7.6)) * 24 : 0, smile: hw ? 1 : 0.3, teeth: hw ? 1 : 0, look: [hw ? -0.4 : 0.6, 0], pose: (c) => { if (hw) tanz(c, t); } }); screen(); rrect(640, 1150, 380, 60, 10, "#a0703a", { lw: 6 }); rect(680, 1210, 30, 300, "#7a5028", { lw: 5 }); rect(950, 1210, 30, 300, "#7a5028", { lw: 5 }); if (hw) { emoji("📚", 830, 1090, 120, pop(t, T.hausaufgaben)); emoji("😏", 260, 480, 120, pop(t, T.hausaufgaben + 0.2)); noten(t, 420, 700, 260, 5); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { strasse(t); menge(t, 7, 0.5, 0); view(0, -560, 0.9); PICp(t, 0, { y: -Math.abs(Math.sin(t * 7.6)) * 24, smile: 1, teeth: 1, pose: (c) => tanz(c, t) }); });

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
