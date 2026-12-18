// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Strand, Creme fliegt weg ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.2, 0.5); beach(t); const th = ramp(t, T.weg - 0.2, T.weg + 0.9); view(0, -560, 1.0); person(t, -60, PIC, { turn: 0.2, smile: 1, teeth: 1, seed: 3, pose: (c) => { c.armR = th > 0 && th < 0.4 ? { a: 2.6, b: 0.4, h: "open" } : { a: 1.0, b: 1.6, h: "fist" }; c.mo = t > T.braun ? 0.3 + 0.5 * Math.abs(Math.sin(t * 11)) : 0.1; } });
  screen(); if (th > 0 && th < 1) flasche(lerp(560, 1000, th), lerp(1050, 1500, th) - 600 * Math.sin(th * Math.PI), 0.5, "LSF", "#ff8a1a", th * 12); else if (th >= 1) flasche(1000, 1500, 0.5, "LSF", "#ff8a1a", 1.4);
  ebub(300, 600, 320, 200, pop(t, T.braun), 120, 160, () => { text("😎💪", 0, 10, 100, { font: "Noto Color Emoji" }); }); });
// --- s1: rot wie ein Hummer ---
S(T.s1, T.s2, (t) => { const r = ramp(t, T.s1, T.hummer); beach(t); screen(); ctx.save(); ctx.globalAlpha = 0.25 * r; ctx.fillStyle = "#ff7a2a"; ctx.fillRect(0, 0, W, H); ctx.restore(); view(0, -560, 1.0); person(t, -60, picSkin(r), { turn: 0, smile: r > 0.6 ? -0.9 : 0.6, seed: 3, pose: (c) => { if (t > T.brennt) { c.browUp = 1; c.open = 1.4; } } });
  screen(); text(`+${Math.floor(1 + r * 4)} h`, 860, 520, 80, { font: "Nunito", weight: 900, fill: "#ffffff" }); if (t > T.hummer) emoji("🦞", 860, 700, 150, pop(t, T.hummer)); if (t > T.brennt) { emoji("👉", 330, 1150, 100, pop(t, T.brennt)); emoji("💥", 450, 1120, 110, pop(t, T.brennt + 0.15)); } });
// --- s2: Frage – was passiert in der Haut ---
S(T.s2, T.s3, fq("Was passiert bei Sonnenbrand in deiner Haut?", (t) => { beach(t); view(0, -560, 1.0); person(t, -60, picSkin(1), { turn: 0, smile: -0.8, seed: 3 }); screen(); ctx.save(); ctx.beginPath(); ctx.arc(760, 760, 210, 0, 7); ctx.clip(); ctx.fillStyle = "#ffd8c8"; ctx.fillRect(500, 500, 520, 520); for (let k = 0; k < 7; k++) { ell(650 + (k % 3) * 110, 690 + Math.floor(k / 3) * 100, 46, 40, "#ff9a8a", { lw: 4 }); ell(650 + (k % 3) * 110, 690 + Math.floor(k / 3) * 100, 14, 14, "#a8506a", { lw: 0 }); } ctx.restore();
  ell(760, 760, 210, 210, "rgba(0,0,0,0)", { lw: 16, stroke: "#2a2228" }); line([[610, 910], [470, 1060]], { lw: 30, stroke: "#2a2228" }); emoji("❓", 860, 520, 120, pop(t, T.haut)); }));
// --- s3: UV-Licht ---
S(T.s3, T.s4, (t) => { beach(t); uvRays(t, 700, 300, 300, 1300, pop(t, T.uv)); view(0, -560, 1.0); person(t, -60, picSkin(0.6), { turn: 0, smile: 0.3, seed: 3 }); screen(); emoji("👁️", 900, 560, 90, 1); emoji("🚫", 900, 560, 130, pop(t, T.unsichtbar)); });
// --- s4: trifft die DNA ---
S(T.s4, T.s5, (t) => { cellsLayer(t, { extra: (id, x, y) => { if (id === 8 && t > T.dna) { ctx.save(); ctx.globalAlpha = 0.9; ell(x, y, 30, 28, "#ffe14a", { lw: 4 }); ctx.restore(); } } }); uvRays(t, 380, -100, 380, 600, pop(t, T.haut4)); if (t > T.dna) { rrect(560, 1020, 420, 600, 30, "#ffffff", { lw: 8 }); dna(770, 1320, 0.8, t); } });
// --- s5: Knicke und Brüche ---
S(T.s5, T.s6, (t) => { cellsLayer(t, {}); uvRays(t, 380, -100, 380, 500, 0.6); rrect(240, 560, 600, 900, 30, "#ffffff", { lw: 8 }); dna(540, 1010, 1.2, t, ramp(t, T.knicke, T.knicke + 1.5)); if (t > T.knicke) { emoji("⚡", 380, 820, 90, pop(t, T.knicke)); emoji("⚡", 720, 1150, 90, pop(t, T.knicke + 0.4)); } });
// --- s6: Teaser – braun = gesund? ---
S(T.s6, T.s7, (t) => { beach(t); view(0, -560, 1.0); person(t, -220, { ...PIC, skin: "#b8784a" }, { turn: 0.2, smile: 1, teeth: 1, seed: 3, pose: (c) => { c.armR = { a: 2.2, b: 1.6, h: "fist" }; } }); person(t, 220, picSkin(1), { turn: -0.2, smile: -0.8, seed: 4 }); screen(); emoji("⚠️", 540, 560, 200 * (1 + 0.05 * Math.sin(t * 8)), pop(t, T.gesund)); });
// --- s7: Zellen zerstören sich selbst ---
S(T.s7, T.s8, (t) => { const d = (id) => id % 3 === 1 && t > T.zerstoeren + (id % 5) * 0.25; cellsLayer(t, { col: (id) => id % 3 === 1 ? "#ff8a7a" : "#ffc0b0", skip: (id) => d(id) && t > T.zerstoeren + (id % 5) * 0.25 + 0.4, extra: (id, x, y) => { if (d(id)) emoji("💥", x, y, 120, 1 - ramp(t, T.zerstoeren + (id % 5) * 0.25, T.zerstoeren + (id % 5) * 0.25 + 0.4)); } }); });
// --- s8: so wird kein Krebs ---
S(T.s8, T.s9, (t) => { tafel(t, beach, () => { dna(380, 900, 0.9, t, 1); emoji("➡️", 560, 900, 120); emoji("🛡️", 760, 900, 220, pop(t, T.krebs)); emoji("✅", 860, 760, 120, pop(t, T.krebs + 0.3)); }, (t) => { view(0, -560, 1.0); person(t, -380, picSkin(1), { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: -0.4, seed: 3 }); }); });
// --- s9: Abwehrzellen, Gefäße weit ---
S(T.s9, T.s10, (t) => { const v = ramp(t, T.weit - 0.3, T.weit + 1); cellsLayer(t, { vessel: v }); if (t > T.abwehr) for (let k = 0; k < 7; k++) { const f = ((t - T.abwehr) * 0.4 + k / 7) % 1; ell(lerp(-60, 1140, f), 1340 + Math.sin(f * 20 + k) * 20, 26, 26, "#ffffff", { lw: 5 }); } });
// --- s10: rot, heiß, Stunden später ---
S(T.s10, T.s11, (t) => { beach(t, 0.5); screen(); ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = "#ff8a3a"; ctx.fillRect(0, 0, W, H); ctx.restore(); view(0, -560, 1.0); person(t, 0, picSkin(1), { turn: 0, smile: -1, seed: 3, pose: (c) => { c.browUp = 1; c.sweat = 1; c.armR = { a: 0.4, b: 0.3, h: "open" }; c.armL = { a: -0.4, b: -0.3, h: "open" }; } });
  screen(); for (let k = 0; k < 4; k++) { const f = (t * 0.8 + k / 4) % 1; ctx.save(); ctx.globalAlpha = 1 - f; line([[420 + k * 80, 860 - f * 200], [440 + k * 80, 820 - f * 200], [420 + k * 80, 780 - f * 200]], { lw: 6, stroke: "#ff4a2a" }); ctx.restore(); } if (t > T.stunden) { emoji("🕐", 860, 520, 120, 1, t * 3); } });
// --- s11: Haut schält sich ---
S(T.s11, T.s12, (t) => { beach(t, 0.3); view(0, -560, 1.0); person(t, 0, picSkin(0.7), { turn: 0, smile: -0.5, seed: 3 }); screen(); for (let k = 0; k < 14; k++) { const f = ((t - T.s11) * 0.4 + k / 14) % 1; ctx.save(); ctx.globalAlpha = 1 - f; ctx.translate(380 + hash(k, 2) * 320, 900 + hash(k, 3) * 400 + f * 400); ctx.rotate(f * 5 + k); shape([[-18, -10], [16, -14], [20, 10], [-14, 14]], "#fff0e0", { lw: 3 }); ctx.restore(); } if (t > T.toten) emoji("💀", 860, 560, 110, pop(t, T.toten)); });
// --- s12: Bräune = Notfallplan ---
S(T.s12, T.s13, (t) => { cellsLayer(t, { extra: (id, x, y) => { if (id === 13) { for (let a = 0; a < 6; a++) line([[x, y], [x + Math.cos(a) * 130, y + Math.sin(a) * 110]], { lw: 10, stroke: "#8a5a3a" }); ell(x, y, 60, 52, "#a8784a", { lw: 5 }); } } }); emoji("🚨", 860, 380, 140, pop(t, T.notfall), Math.sin(t * 12) * 0.15); });
// --- s13: Melanin-Sonnenschirme ---
S(T.s13, T.s14, (t) => { cellsLayer(t, { extra: (id, x, y) => { const a = ramp(t, T.melanin + (id % 6) * 0.12, T.melanin + (id % 6) * 0.12 + 0.4); if (a > 0) { ctx.save(); ctx.translate(x, y - 34); ctx.scale(a, a); ctx.beginPath(); ctx.arc(0, 0, 44, Math.PI, 0); ctx.closePath(); ctx.fillStyle = "#7a4a2a"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#1a0f10"; ctx.stroke(); ctx.restore(); } } }); uvRays(t, 380, -100, 380, 330, 0.7); });
// --- s14: braun = schon Schaden ---
S(T.s14, T.s15, (t) => { tafel(t, beach, () => { dna(540, 900, 1.0, t, 0.6); emoji("⚠️", 820, 600, 140, pop(t, T.schaden)); }, (t) => { view(0, -560, 1.0); person(t, -380, { ...PIC, skin: "#b8784a" }, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.6, seed: 3 }); person(t, 380, CAST["frau2"], { s: 0.85, turn: -0.5, look: [-0.4, -0.5], smile: 0.2, seed: 6 }); }); });
// --- s15: Bräune nur wie LSF 3 ---
S(T.s15, T.s16, (t) => { beach(t); screen(); flasche(320, 1250, 1.3, "LSF 3", "#c8a070", -0.1); flasche(760, 1250, 1.3, "LSF 50", "#ff8a1a", 0.1); if (t > T.faktor) { emoji("🤏", 320, 880, 130, pop(t, T.faktor)); emoji("💪", 760, 880, 130, pop(t, T.faktor + 0.3)); } });
// --- s16: Hautkrebs-Risiko, Jahre später ---
S(T.s16, T.s17, (t) => { tafel(t, beach, () => { line([[150, 1250], [930, 1250]], { lw: 8, stroke: "#2a2228" }); const n = Math.floor(ramp(t, T.s16, T.risiko + 0.5) * 6); for (let k = 0; k < n; k++) emoji("☀️", 200 + k * 130, 1200 - k * 10, 70); const p = []; for (let k = 0; k <= n; k++) p.push([180 + k * 130, 1150 - k * k * 14]); if (p.length > 1) line(p, { lw: 12, stroke: "#e8303a" }); if (t > T.jahre) emoji("📅", 820, 560, 140, pop(t, T.jahre)); }, (t) => { view(0, -560, 1.0); person(t, -380, picSkin(0.8), { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: -0.6, seed: 3 }); person(t, 380, CAST["oma"], { s: 0.85, turn: -0.5, look: [-0.4, -0.5], smile: 0, seed: 4 }); }); });
// --- s17: Schutz: Creme, Schatten, mittags nicht ---
S(T.s17, T.s18, (t) => { beach(t); view(0, -560, 1.0); kid(t, -40, 0, 1, { turn: 0.2, smile: 0.8, pose: (c) => { c.armR = { a: 1.0, b: 1.6, h: "fist" }; } }); screen(); flasche(620, 1120, 0.55, "LSF 50", "#ff8a1a", 0.2); if (t > T.schatten) { ctx.save(); ctx.globalAlpha = 0.25; ell(300, 1600, 300, 70, "#1a2a3a", { lw: 0 }); ctx.restore(); } if (t > T.mittags) { emoji("🕛", 860, 520, 120, pop(t, T.mittags)); emoji("❌", 860, 520, 160, pop(t, T.mittags + 0.2)); } });
// --- s18: Piç bekommt After-Sun von Mama ---
S(T.s18, T.s19, (t) => { beach(t, 0.4); view(0, -560, 1.0); person(t, -200, picSkin(1), { turn: 0.4, look: [0.6, 0], smile: -0.9, seed: 3, pose: (c) => { c.browUp = 1; } }); person(t, 220, CAST["oma"], { turn: -0.4, look: [-0.6, 0], smile: 0.6, seed: 4, pose: (c) => { c.armR = { a: 1.4, b: 0.4, h: "open" }; } });
  screen(); if (t > T.aftersun) flasche(lerp(700, 560, ramp(t, T.aftersun, T.aftersun + 0.6)), 1080, 0.45, "AFTER", "#5ac8e8", -0.2); if (t > T.frau18) { emoji("👩", 260, 560, 100, pop(t, T.frau18)); emoji("❌", 260, 560, 140, pop(t, T.frau18 + 0.2)); } emoji("🐦", 860 + Math.sin(t * 2) * 30, 380, 90); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { beach(t); view(0, -560, 1.0); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
