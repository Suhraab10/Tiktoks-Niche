// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Streit auf dem Schulhof ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.2, 0.5); view(0, -560, 1.0); yard(t); const wind = ramp(t, T.aus - 0.1, T.aus + 0.3);
  kid(t, -230, 0, 1, { turn: 0.45, look: [0.8, 0], smile: -0.5, brow: 0.5, mo: 0.3 * Math.abs(Math.sin(t * 9)) * (t < T.aus ? 1 : 0) });
  person(t, 230, BULLY, { turn: -0.45, look: [-0.8, 0], smile: -0.7, seed: 7, pose: (c) => { c.brow = 0.8; c.mo = 0.35 * Math.abs(Math.sin(t * 8 + 1)); c.armR = { a: lerp(0.3, -0.6, wind), b: lerp(0.4, 1.8, wind), h: "fist" }; c.lean = 0.08 * wind; } });
  screen(); comic("😤 STREIT", 540, 1600, 72, -0.04, pop(t, 0.3), "#ffffff"); if (t > T.aus) comic("ER HOLT AUS 😨", 540, 1730, 66, 0.04, pop(t, T.aus), "#ff5a5a"); });
// --- s1: Zack – Schlag, Zahn fliegt ---
S(T.s1, T.s2, (t) => { const Z = T.zack, hit = t > Z, L = ramp(t, Z - 0.25, Z), k = ramp(t, Z, Z + 0.35), u = ramp(t, Z + 0.05, Z + 1.3); view(0, -560, 1.0); yard(t);
  kid(t, lerp(-230, -330, k), 0, 1, { turn: 0.45, look: hit ? [0.2, -0.6] : [0.8, 0], smile: -0.8, open: hit ? 0.3 : 1.2, mo: hit ? 0.9 : 0.2, browUp: hit ? 1 : 0, pose: (c) => { if (hit) { c.tilt = -0.4 * (1 - ramp(t, Z + 0.6, Z + 1.6)); c.lean = -0.2; } } });
  person(t, lerp(230, 10, L), BULLY, { turn: -0.45, look: [-0.8, 0], smile: -0.7, seed: 7, pose: (c) => { c.brow = 0.8; c.armR = L > 0 ? { a: lerp(-0.6, -1.5, L), b: lerp(1.8, 0.0, L), h: "fist" } : { a: -0.6, b: 1.8, h: "fist" }; c.lean = lerp(0.08, -0.15, L); } });
  screen(); if (hit) { if (u < 1) tooth(lerp(300, 170, u), lerp(980, 1640, u) - 650 * Math.sin(u * Math.PI), 0.9, u * 11); else tooth(170, 1640, 0.9, 1.4); }
  WHITE = flash(t, Z, 0.15, 0.8); SHAKE = flash(t, Z, 0.4, 0.9); if (hit) { pow(330, 900, 0.8, pop(t, Z)); comic("ZACK! 💥", 540, 300, 80, -0.04, pop(t, Z), "#ffffff"); speedLines(t, 330, 900, 18, "#ffffff", 0.6 * (1 - ramp(t, Z, Z + 0.6))); } });
// --- s2: Zahn auf dem Boden – für immer weg? ---
S(T.s2, T.s3, (t) => { screen(); ctx.fillStyle = "#a8a8ae"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 60; k++) ell(hash(k, 1) * W, hash(k, 2) * H, 6, 6, "#9090a0", { lw: 0 }); tooth(540, 900, 2.2, 1.35 + Math.sin(t) * 0.02);
  comic("FÜR IMMER WEG? 😰", 540, 360, 78, -0.04, pop(t, T.immer), "#ffffff"); if (t > T.retten) comic("ODER RETTEN? 🛟", 540, 1500, 78, 0.04, pop(t, T.retten), "#ffe14a"); });
// --- s3: gute Nachricht ---
S(T.s3, T.s4, (t) => { softBg(t, "#e0ffe8", "#b0f0c0"); tooth(540, 820, 2.2, 0); sparkles(540, 800, 260, t, pop(t, T.gute)); comic("GUTE NACHRICHT 🙌", 540, 340, 76, -0.04, pop(t, T.gute), "#2a2228"); if (t > T.anwachsen) comic("KANN WIEDER ANWACHSEN ✅", 540, 1500, 60, 0.04, pop(t, T.anwachsen), "#3aa85a"); });
// --- s4: 30 Minuten ---
S(T.s4, T.s5, (t) => { softBg(t, "#fff4d8", "#ffd8a8"); const left = 1800 - (t - T.s4) * 37; emoji("⏱️", 540, 800, 300, 1); text(`${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}`, 540, 1150, 120, { font: "Nunito", weight: 900, fill: "#e8303a", stroke: "#ffffff", sw: 16 });
  comic("NUR 30 MINUTEN", 540, 380, 80, -0.04, pop(t, T.halbe), "#2a2228"); });
// --- s5: Teaser – der Fehler ---
S(T.s5, T.s6, (t) => { softBg(t, "#ffe14a", "#ffb43a"); emoji("⚠️", 540, 860, 280, pop(t, T.s5 + 0.15), Math.sin(t * 6) * 0.1); comic("DER GROSSE FEHLER", 540, 400, 76, -0.04, pop(t, T.fehler), "#2a2228"); comic("GLEICH 👀", 540, 1450, 80, 0.04, pop(t, T.gleich), "#ffffff"); WHITE = flash(t, T.s5, 0.3, 0.4); });
// --- s6: lebende Zellen an der Wurzel ---
S(T.s6, T.s7, (t) => { softBg(t, "#e8f4ff", "#c8e0f8"); tooth(540, 700, 2.6, 0, { cells: ramp(t, T.zellen - 0.2, T.zellen + 0.4) }); comic("LEBENDE ZELLEN 🟢", 540, 330, 76, -0.04, pop(t, T.zellen), "#2a8a3a"); if (t > T.klett) comic("WIE KLETT 🔗", 540, 1700, 76, 0.04, pop(t, T.klett), "#2a2228"); });
// --- s7: müssen überleben ---
S(T.s7, T.s8, (t) => { softBg(t, "#fff0f0", "#ffd0d8"); screen(); rect(240, 820, 600, 700, "#f0b8b8", { lw: 6 }); ell(540, 820, 60, 30, "#b8506a", { lw: 4 }); const d = ramp(t, T.s7 + 0.2, T.fest); tooth(540, lerp(560, 760, eio(d)), 1.7, 0, { cells: 1 });
  comic("MÜSSEN ÜBERLEBEN", 540, 330, 76, -0.04, pop(t, T.ueberleben), "#2a2228"); if (t > T.fest) comic("SONST HÄLT NICHTS ❌", 540, 1700, 66, 0.04, pop(t, T.fest), "#e8303a"); });
// --- s8: nur an der Krone anfassen ---
S(T.s8, T.s9, (t) => { softBg(t, "#e0ffe8", "#c0f0d0"); tooth(540, 800, 2.6, 0, { cells: 1 }); egoArm(1300, 200, 760, 560, {}); if (t > T.krone) { emoji("✅", 820, 560, 110, pop(t, T.krone)); } if (t > T.wurzel) { emoji("❌", 820, 1150, 130, pop(t, T.wurzel)); }
  comic("NUR AN DER KRONE ☝️", 540, 300, 72, -0.04, pop(t, T.krone), "#2a2228"); if (t > T.wurzel) comic("NIE AN DER WURZEL", 540, 1700, 72, 0.04, pop(t, T.wurzel), "#e8303a"); });
// --- s9: der große Fehler – wischen, Leitungswasser ---
S(T.s9, T.s10, (t) => { softBg(t, "#ffe0e0", "#ffb0b0"); tooth(540, 760, 2.0, 0, { cells: 1 }); if (t > T.abwischen) { emoji("🧻", 280, 1250, 160, pop(t, T.abwischen)); emoji("❌", 280, 1250, 220, pop(t, T.abwischen + 0.2)); } if (t > T.leitung) { emoji("💧", 800, 1250, 160, pop(t, T.leitung)); emoji("❌", 800, 1250, 220, pop(t, T.leitung + 0.2)); }
  comic("DER GROSSE FEHLER ❌", 540, 300, 72, -0.04, pop(t, T.s9 + 0.1), "#e8303a"); });
// --- s10: Zellen platzen / reißen ab ---
S(T.s10, T.s11, (t) => { softBg(t, "#e8f4ff", "#c8e0f8"); const b = t > T.platzen; for (let k = 0; k < 9; k++) { const x = 250 + (k % 3) * 290, y = 700 + Math.floor(k / 3) * 280, r = b ? lerp(70, 110, ramp(t, T.platzen, T.platzen + 0.4)) : 70; if (b && t > T.platzen + 0.4 + k * 0.05) { emoji("💥", x, y, 120, 1); continue; } ell(x, y, r, r, "#5ad86a", { lw: 6, stroke: "#2a8a3a" }); ell(x - r * 0.3, y - r * 0.3, r * 0.2, r * 0.2, "#c8ffd0", { lw: 0 }); }
  comic("ZELLEN PLATZEN 💥", 540, 330, 76, -0.04, pop(t, T.platzen), "#e8303a"); if (t > T.ab) comic("ODER REISSEN AB", 540, 1640, 72, 0.04, pop(t, T.ab), "#2a2228"); });
// --- s11: trocken in der Hosentasche ---
S(T.s11, T.s12, (t) => { softBg(t, "#e8e0d0", "#c8b898"); screen(); rrect(260, 500, 560, 760, 60, "#3a5a8a", { lw: 8 }); rrect(320, 560, 440, 360, 40, "#2a4a7a", { lw: 6 }); const dd = ramp(t, T.s11 + 0.3, T.halbe11 + 0.5); tooth(540, 660, 1.3, 0.3, { cells: 1, dead: dd > 0.6 });
  comic("TROCKEN = ZELLEN STERBEN", 540, 330, 62, -0.04, pop(t, T.trocken), "#2a2228"); if (t > T.halbe11) comic("NACH ~30 MIN ☠️", 540, 1600, 76, 0.04, pop(t, T.halbe11), "#e8303a"); });
// --- s12: Trick – kalte Milch ---
S(T.s12, T.s13, (t) => { softBg(t, "#e8f8ff", "#b8e0f8"); milkGlass(540, 1450, 2.0); const d = ramp(t, T.milch - 0.3, T.milch + 0.3); if (d < 1) tooth(540, lerp(300, 900, d * d), 1.2, d * 2, { cells: 1 }); else { ctx.save(); ctx.globalAlpha = 0.85; tooth(540, 1020, 1.2, 0.3, { cells: 1 }); ctx.restore(); }
  comic("TRICK: KALTE MILCH 🥛", 540, 300, 70, -0.04, pop(t, T.milch), "#3a8ae8"); });
// --- s13: Milch wie Zuhause ---
S(T.s13, T.s14, (t) => { softBg(t, "#ffffff", "#e8f4ff"); for (let k = 0; k < 7; k++) { const x = 220 + k * 105, y = 900 + Math.sin(t * 2 + k) * 30; ell(x, y, 46, 46, "#5ad86a", { lw: 5, stroke: "#2a8a3a" }); text("^‿^", x, y + 4, 30, { font: "Nunito", weight: 900, fill: "#1a4a2a" }); }
  comic("WIE ZUHAUSE 🏠", 540, 380, 80, -0.04, pop(t, T.zuhause), "#2a2228"); if (t > T.salz) comic("SALZ + NÄHRSTOFFE 🧂", 540, 1450, 66, 0.04, pop(t, T.salz), "#3a8ae8"); });
// --- s14: Zahnrettungsbox ---
S(T.s14, T.s15, (t) => { softBg(t, "#e0ffe8", "#b0f0c0"); screen(); const a = pop(t, T.box); ctx.save(); ctx.translate(540, 900); ctx.scale(a, a); rrect(-200, -220, 400, 440, 40, "#ffffff", { lw: 8 }); rect(-40, -140, 80, 220, "#e8303a", { lw: 0 }); rect(-110, -70, 220, 80, "#e8303a", { lw: 0 }); text("ZAHN-", 0, 120, 44, { font: "Nunito", weight: 900, fill: "#2a2228" }); text("RETTUNG", 0, 170, 44, { font: "Nunito", weight: 900, fill: "#2a2228" }); ctx.restore();
  comic("NOCH BESSER: BOX 🧰", 540, 330, 74, -0.04, pop(t, T.box), "#2a2228"); if (t > T.schulen) comic("AN VIELEN SCHULEN 🏫", 540, 1500, 66, 0.04, pop(t, T.schulen), "#3aa85a"); });
// --- s15: Zahnarzt setzt zurück ---
S(T.s15, T.s16, (t) => { softBg(t, "#e8f4ff", "#c8e0f8"); const u = eio(ramp(t, T.zurueck - 0.4, T.zurueck + 0.4)); teethRow(540, 1150, 1.3, u < 1 ? 2 : -1); if (u < 1) tooth(540 - 130, lerp(550, 940, u), 1.1, 0);
  comic("AB ZUM ZAHNARZT 🦷", 540, 330, 74, -0.04, pop(t, T.zahnarzt), "#2a2228"); if (t > T.zurueck) comic("ZURÜCK IN DIE LÜCKE", 540, 1600, 66, 0.04, pop(t, T.zurueck), "#3aa85a"); });
// --- s16: Schiene, wächst an ---
S(T.s16, T.s17, (t) => { softBg(t, "#fff8e0", "#ffe8b0"); teethRow(540, 1100, 1.3, -1, 2); if (t > T.schiene) { ctx.save(); ctx.globalAlpha = pop(t, T.schiene); line([[260, 1000], [820, 1000]], { lw: 12, stroke: "#9aa6b2" }); for (let k = 1; k < 5; k++) ell(215 + k * 130, 1000, 16, 16, "#c8d0d8", { lw: 4 }); ctx.restore(); }
  comic("SCHIENE DRAN 🔩", 540, 330, 76, -0.04, pop(t, T.schiene), "#2a2228"); if (t > T.angewachsen) comic("WIEDER FEST ✅", 540, 1500, 80, 0.04, pop(t, T.angewachsen), "#3aa85a"); });
// --- s17: Milchzähne nicht ---
S(T.s17, T.s18, (t) => { softBg(t, "#f0f0f0", "#d8d8d8"); tooth(540, 850, 1.3, 0); emoji("👶", 540, 520, 130, 1); emoji("❌", 540, 900, 320, pop(t, T.milchz + 0.3)); comic("MILCHZÄHNE: NEIN", 540, 330, 76, -0.04, pop(t, T.milchz), "#e8303a"); });
// --- s18: der Piç muss nachsitzen ---
S(T.s18, T.s19, (t) => { screen(); ctx.fillStyle = "#e8dcc0"; ctx.fillRect(0, 0, W, H); rrect(140, 260, 800, 420, 20, "#2a4a3a", { lw: 10, stroke: "#8a5a3a" }); text("NACHSITZEN", 540, 420, 80, { font: "PatrickHand", fill: "#f4f4f0" }); text("bis 24.12. 🎄", 540, 540, 64, { font: "PatrickHand", fill: "#f4f4f0" });
  person(t, 540, BULLY, { y: 1880, s: 1.1, turn: 0, smile: -0.8, look: [0, 0.4], seed: 7, pose: (c) => { c.brow = -0.3; } }); screen(); rect(200, 1500, 680, 50, "#b8784a", { lw: 6 }); emoji("⏰", 900, 800, 130, 1, Math.sin(t * 6) * 0.15);
  if (t > T.weihnachten) comic("BIS WEIHNACHTEN 🎄", 540, 1720, 74, 0.04, pop(t, T.weihnachten), "#e8303a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-100, -520, 1.0); yard(t); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
