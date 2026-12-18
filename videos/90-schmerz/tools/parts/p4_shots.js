// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: links Piç mit Fieber ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.2, 0.5); split(t, 1, 0.3); if (t > T.testament) { ctx.save(); ctx.translate(250, 1290); ctx.rotate(-0.1); rrect(-110, -70, 220, 140, 8, "#fff8e8", { lw: 5 }); text("TESTAMENT", 0, -30, 30, { font: "PatrickHand", fill: "#2a2228" }); line([[-80, 10], [80, 10]], { lw: 3, stroke: "#8a8a8a" }); line([[-80, 40], [60, 40]], { lw: 3, stroke: "#8a8a8a" }); ctx.restore(); }
  comic("ICH STERBE 😩", 270, 1600, 60, -0.04, pop(t, 0.4), "#ffffff"); if (t > T.testament) comic("📜 TESTAMENT", 270, 1720, 54, 0.04, pop(t, T.testament), "#ffe14a"); });
// --- s1: rechts Frau in den Wehen ---
S(T.s1, T.s2, (t) => { split(t, 0.3, 1, { push: 1 }); comic("14 STD. WEHEN", 810, 1600, 50, -0.04, pop(t, T.wehen), "#ffffff"); if (t > T.weiter) comic("WEITER! 💪", 810, 1720, 54, 0.04, pop(t, T.weiter), "#ffe14a"); });
// --- s2: Frage ---
S(T.s2, T.s3, (t) => { softBg(t, "#f0e8ff", "#c8b8f0"); text("♂", 300, 900, 300, { font: "Nunito", weight: 900, fill: "#3a8ae8" }); text("♀", 780, 900, 300, { font: "Nunito", weight: 900, fill: "#e85a9a" }); text("VS", 540, 880, 90, { font: "Nunito", weight: 900, fill: "#2a2228" });
  comic("WER IST STÄRKER? 💪", 540, 340, 72, -0.04, pop(t, T.staerker), "#2a2228"); });
// --- s3: Labor-Test ---
S(T.s3, T.s4, (t) => { softBg(t, "#e8f4ff", "#c0dcf0"); comic("DER TEST 🧪", 540, 320, 78, -0.04, pop(t, T.getestet), "#2a2228"); emoji("🧊", 220, 900, 170, pop(t, T.eiswasser)); emoji("🔥", 540, 900, 170, pop(t, T.hitze)); emoji("🤜", 860, 900, 170, pop(t, T.druck)); });
// --- s4: Überraschung ---
S(T.s4, T.s5, (t) => { softBg(t, "#fff4d0", "#ffd890"); emoji("😮", 540, 880, 300 * (1 + 0.05 * Math.sin(t * 10)), pop(t, T.s4)); comic("DAS ERGEBNIS…", 540, 340, 76, -0.04, pop(t, T.ergebnis), "#2a2228"); });
// --- s5: Männer knapp vorne ---
S(T.s5, T.s6, (t) => { softBg(t, "#f4f4f4", "#dcdcdc"); bars(t, 0.78, 0.7, "👨", "👩", "#3a8ae8", "#e85a9a", T.labor); comic("IM LABOR", 540, 320, 76, -0.04, pop(t, T.labor), "#2a2228"); if (t > T.maenner5) comic("MÄNNER KNAPP VORNE", 540, 1560, 68, 0.04, pop(t, T.maenner5), "#3a8ae8"); });
// --- s6: Teaser Geburt ---
S(T.s6, T.s7, (t) => { softBg(t, "#ffe0ec", "#ffa8c8"); emoji("👶", 540, 880, 280, pop(t, T.geburt6), Math.sin(t * 3) * 0.1); comic("ABER DIE GEBURT? 🤔", 540, 340, 70, -0.04, pop(t, T.geburt6), "#2a2228"); comic("GLEICH 👀", 540, 1500, 72, 0.04, pop(t, T.gleich), "#ffffff"); });
// --- s7: Ausnahmezustand ---
S(T.s7, T.s8, (t) => { screen(); ctx.fillStyle = "#e8f4f8"; ctx.fillRect(0, 0, W, H); view(0, -560, 1.0); hbed(0, -100); lying(t, 10, -290, MAMA, { smile: 0.2, seed: 5, pose: (c) => { c.brow = 0.6; c.mo = 0.5; } }); screen(); ecg(700, 300, 260, t);
  ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 4); ell(540, 1100, 420, 220, "#ffe14a", { lw: 0 }); ctx.restore(); comic("AUSNAHMEZUSTAND ⚡", 540, 1600, 68, 0.04, pop(t, T.sonst), "#e8303a"); });
// --- s8: Endorphine ---
S(T.s8, T.s9, (t) => { softBg(t, "#fff8d8", "#ffe890"); ell(540, 900, 260, 380, "#ffd8c0", { lw: 8 }); const g = ramp(t, T.endorphin, T.endorphin + 2); for (let k = 0; k < 30 * g; k++) { const a = k * 2.4 + t, r = 60 + (k * 37) % 300; ell(540 + Math.cos(a) * r * 0.7, 900 + Math.sin(a) * r, 14, 14, "#ffb81a", { lw: 3 }); }
  comic("ENDORPHINE ✨", 540, 340, 78, -0.04, pop(t, T.endorphin), "#2a2228"); if (t > T.schmerzmittel) comic("EIGENE SCHMERZMITTEL 💊", 540, 1560, 62, 0.04, pop(t, T.schmerzmittel), "#e8303a"); });
// --- s9: Oxytocin ---
S(T.s9, T.s10, (t) => { softBg(t, "#ffe8f0", "#ffb8d0"); for (let k = 0; k < 10; k++) { const f = ((t * 0.4 + k / 10) % 1); emoji("💗", 200 + hash(k, 2) * 680, 1400 - f * 900, 80, Math.sin(f * Math.PI)); } comic("OXYTOCIN", 540, 340, 80, -0.04, pop(t, T.oxytocin), "#e85a9a"); if (t > T.beruhigt) comic("ANTREIBEN + BERUHIGEN", 540, 1600, 60, 0.04, pop(t, T.beruhigt), "#2a2228"); });
// --- s10: gebaut für den Extremfall ---
S(T.s10, T.s11, (t) => { softBg(t, "#e8ffe8", "#b8f0b8"); view(0, -560, 1.0); person(t, 0, MAMA, { turn: 0, smile: 0.9, seed: 5, pose: (c) => { c.armR = { a: 2.4, b: 1.6, h: "fist" }; c.armL = { a: -2.4, b: -1.6, h: "fist" }; } }); screen(); comic("GEBAUT FÜR DEN", 540, 320, 70, -0.04, pop(t, T.extremfall - 0.6), "#2a2228"); comic("EXTREMFALL 💪", 540, 440, 80, 0.04, pop(t, T.extremfall), "#1a8a3a"); });
// --- s11: Männergrippe nur Gejammer? ---
S(T.s11, T.s12, (t) => { screen(); ctx.fillStyle = "#e2cfa8"; ctx.fillRect(0, 0, W, H); view(0, -560, 1.0); sofa(0, -100); lying(t, 10, -330, PIC, { smile: -0.9, seed: 3, pose: (c) => { c.mo = 0.3 + 0.4 * Math.abs(Math.sin(t * 5)); c.browUp = 1; c.sweat = 1; } }); screen(); emoji("🤧", 820, 700, 140);
  comic("MÄNNERGRIPPE 🤒", 540, 300, 76, -0.04, pop(t, T.maennergrippe), "#2a2228"); if (t > T.gejammer) comic("NUR GEJAMMER?", 540, 1600, 72, 0.04, pop(t, T.gejammer), "#e8303a"); });
// --- s12: ein bisschen dran ---
S(T.s12, T.s13, (t) => { softBg(t, "#fff4d0", "#ffd890"); emoji("😳", 540, 760, 260, pop(t, T.s12)); stamp("TEILWEISE ECHT", 540, 1250, pop(t, T.dran), "#e8303a", -0.1); comic("ÜBERRASCHUNG", 540, 320, 76, -0.04, pop(t, T.s12), "#2a2228"); });
// --- s13: Östrogen hilft ---
S(T.s13, T.s14, (t) => { softBg(t, "#ffe8f4", "#ffc0dc"); const g = ramp(t, T.viren, T.viren + 2.5); for (let k = 0; k < 6; k++) virus(250 + (k % 3) * 290, 760 + Math.floor(k / 3) * 360, 60, t + k, g > (k + 1) / 7 ? 1 : 0); comic("ÖSTROGEN ♀", 540, 320, 76, -0.04, pop(t, T.oestrogen), "#e85a9a"); if (t > T.viren) comic("VIREN SCHNELLER WEG", 540, 1600, 64, 0.04, pop(t, T.viren), "#1a8a3a"); });
// --- s14: Testosteron bremst ---
S(T.s14, T.s15, (t) => { softBg(t, "#e8f0ff", "#b8ccf0"); for (let k = 0; k < 6; k++) virus(250 + (k % 3) * 290, 760 + Math.floor(k / 3) * 360, 60, t + k, k === 0 && t > T.bremst + 1 ? 1 : 0); comic("TESTOSTERON ♂", 540, 320, 76, -0.04, pop(t, T.testosteron), "#3a8ae8"); if (t > T.bremst) comic("BREMST DIE ABWEHR 🐢", 540, 1600, 64, 0.04, pop(t, T.bremst), "#e8303a"); });
// --- s15: länger krank ---
S(T.s15, T.s16, (t) => { softBg(t, "#f0f0f0", "#d0d0d0"); for (let k = 0; k < 7; k++) { const x = 160 + (k % 4) * 250, y = 760 + Math.floor(k / 4) * 260; rrect(x - 100, y - 100, 200, 200, 16, "#ffffff", { lw: 6 }); text(String(k + 1), x, y + 10, 80, { font: "Nunito", weight: 900, fill: "#2a2228" }); if (t > T.grippe + k * 0.3) emoji("🤒", x + 50, y - 60, 60); }
  comic("LÄNGER KRANK 📅", 540, 320, 76, -0.04, pop(t, T.laenger), "#2a2228"); if (t > T.staerker15) comic("UND STÄRKER", 540, 1500, 72, 0.04, pop(t, T.staerker15), "#e8303a"); });
// --- s16: Zwischenstand 1:1 ---
S(T.s16, T.s17, (t) => { screen(); ctx.fillStyle = "#1a2a3a"; ctx.fillRect(0, 0, W, H); rrect(140, 560, 800, 600, 30, "#0a1420", { lw: 10, stroke: "#ffd22a" }); text("♂", 330, 720, 120, { font: "Nunito", weight: 900, fill: "#3a8ae8" }); text("♀", 750, 720, 120, { font: "Nunito", weight: 900, fill: "#e85a9a" });
  text(t > T.labor16 ? "1" : "0", 330, 960, 160, { font: "Nunito", weight: 900, fill: "#ffffff" }); text(":", 540, 950, 140, { font: "Nunito", weight: 900, fill: "#ffffff" }); text(t > T.viren16 ? "1" : "0", 750, 960, 160, { font: "Nunito", weight: 900, fill: "#ffffff" });
  if (t > T.labor16) comic("LABOR 🧪", 330, 1300, 58, -0.04, pop(t, T.labor16), "#3a8ae8"); if (t > T.viren16) comic("VIREN 🦠", 750, 1300, 58, 0.04, pop(t, T.viren16), "#e85a9a"); });
// --- s17: Geburt kein Vergleich ---
S(T.s17, T.s18, (t) => { softBg(t, "#fff4d0", "#ffd890"); view(0, -560, 1.0); person(t, 0, MAMA, { turn: 0, smile: 1, seed: 5, pose: (c) => { c.armR = { a: 2.6, b: 0.3, h: "open" }; } }); screen(); emoji("🏆", 760, 560, 160, pop(t, T.geburt17), Math.sin(t * 4) * 0.1); emoji("👶", 380, 1220, 110, pop(t, T.geburt17));
  comic("GEBURT: KEIN VERGLEICH", 540, 320, 62, -0.04, pop(t, T.geburt17), "#2a2228"); if (t > T.nie) comic("NOCH NIE EIN MANN 🤷‍♂️", 540, 1620, 62, 0.04, pop(t, T.nie), "#e8303a"); });
// --- s18: Piç, kein Testament ---
S(T.s18, T.s19, (t) => { screen(); ctx.fillStyle = "#e2cfa8"; ctx.fillRect(0, 0, W, H); view(0, -560, 1.0); sofa(0, -100); lying(t, 10, -330, PIC, { smile: -0.4, seed: 3, pose: (c) => { c.browUp = 1; } }); screen(); text("37,8°", 540, 560, 110, { font: "Nunito", weight: 900, fill: "#e8303a" });
  if (t > T.testament18) { ctx.save(); ctx.translate(540, 1320); const r = ramp(t, T.testament18, T.testament18 + 0.6); ctx.rotate(r * 0.4); ctx.scale(1 - 0.3 * r, 1 - 0.3 * r); rrect(-130, -80, 260, 160, 8, "#fff8e8", { lw: 5 }); text("TESTAMENT", 0, -30, 36, { font: "PatrickHand", fill: "#2a2228" }); ctx.restore(); stamp("NEIN", 540, 1320, pop(t, T.testament18 + 0.3)); }
  comic("DU PIÇ 😂", 540, 1700, 76, 0.04, pop(t, T.pic18), "#ffffff"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { softBg(t, "#f0e8ff", "#c8b8f0"); view(0, -560, 1.0); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
