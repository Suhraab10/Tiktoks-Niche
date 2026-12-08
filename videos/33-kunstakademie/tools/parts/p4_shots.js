// ===== Shots Video 33: Was wäre, wenn Adolf H. an der Kunstakademie angenommen worden wäre? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, SEPIA = 0, DARK = 0, CHIP = null;
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
function chip(str, col, t0, t) { const a = pop(t, t0, 0.25); screen(); ctx.save(); ctx.translate(540, 390); ctx.scale(a, a); const w = str.length * 26 + 70; rrect(-w / 2, -36, w, 72, 36, col, { lw: 5 }); text(str, 0, 2, 40, { font: "Nunito", weight: "900", fill: "#ffffff" }); ctx.restore(); }

// --- Hook: Flash-Forward ---
S(0, 1.9, (t, lt) => { head(t, [[0, -150, -950, 0.72], [1.9, -100, -900, 0.78]]); bgBoard(t, { hi: 1, stamp: 1 }); adolf(t, 330, 250, 1.4, { cheer: 1 }); confettiFall(t, 0); });
S(1.9, T.s1, (t, lt) => { head(t, [[1.9, 0, -470, 1.0], [T.s1, 0, -460, 1.08]], 0.5); bgAtelier(t, { day: 1, n: 8 }); easel(-260, 60, 1.4, 1); splats(t, 1.9, -260, -430); adolf(t, 260, 60, 1.2, { orate: 1, turn: -0.4, look: [-0.5, 0], smile: -0.4 }); });
// --- Wien 1907: Aufnahmeprüfung (Ich-Perspektive) ---
S(T.s1, T.a1, (t, lt) => { head(t, [[T.s1, -200, -1150, 0.52], [T.pruef, 0, -1050, 0.58], [T.neben - 0.1, 100, -1000, 0.62], [T.neben + 0.5, 620, -300, 1.05], [T.a1, 640, -290, 1.1]]);
  bgAcademy(t); examiners(t); [[-1100, 0], [-650, 1], [-1300, 3], [1150, 4], [1500, 5]].forEach(([x, k]) => { const c = pose({ x, y: 150, s: 0.95, turn: x < 0 ? 0.5 : -0.5, blinkSeed: k + 40, look: [x < 0 ? 0.4 : -0.4, 0.2] }); idle(c, t, k); c.armR = { a: 1.3, b: 0.4, h: "fist" }; drawChar(c, STUD[k]); easel(x + (x < 0 ? 260 : -260), 220, 1.0, -1); });
  easel(420, 230, 1.05, 0); adolf(t, 700, 200, 1.05, { turn: -0.5, look: [-0.4, 0.2], paint: 1 }); ctx.save(); ctx.translate(0, 900 * eio(ramp(t, T.neben - 0.1, T.neben + 0.5))); myBoard(t); ctx.restore(); });
S(T.a1, T.s2, (t, lt) => { head(t, [[T.a1, 620, -360, 1.45], [T.meister, 640, -330, 1.6], [T.s2, 650, -330, 1.65]], 0.2); bgAcademy(t); easel(420, 230, 1.05, 0);
  adolf(t, 700, 200, 1.05, t < T.meister - 0.4 ? { sheet: 1, look: [-0.2, 0] } : { orate: 1, turn: -0.2, look: [-0.3, 0] }); });
// --- In Wirklichkeit: abgelehnt (Sepia) ---
S(T.s2, T.s3, (t, lt) => { SEPIA = 1; WHITE = 0.6 * (1 - clamp(lt / 0.3)); view(0, 0, 1, 0); screen(); ctx.fillStyle = "#7a5a3a"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 12; k++) line([[0, 120 + k * 170], [W, 150 + k * 170]], { lw: 4, stroke: "#6a4a2a" });
  const z = t > T.urteil ? lerp(1, 1.35, eout(ramp(t, T.urteil, T.urteil + 0.6))) : 1; ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.rotate(-0.04);
  rect(-380, -460, 760, 620, "#f2ead6", { lw: 6 }); painting(0, -170, 600, 480, 0, "#f2ead6"); text("A. H.", 250, 110, 40, { fill: "#3b1d16" });
  if (t > T.urteil - 0.1) { ctx.save(); ctx.translate(0, 330); ctx.rotate(0.03); const a = clamp((t - T.urteil + 0.1) * 4); ctx.globalAlpha = a; rect(-400, -110, 800, 250, "#fbf6ea", { lw: 6 }); text("Probezeichnung ungenügend.", 0, -40, 54, { fill: "#2a2a6a" }); text("Wenig Köpfe.", 0, 40, 60, { fill: "#2a2a6a" }); ctx.restore(); }
  if (t > T.durch) { const s = lerp(2.4, 1, eout(clamp((t - T.durch) / 0.18))); ctx.save(); ctx.translate(0, -160); ctx.rotate(-0.18); ctx.scale(s, s); ctx.globalAlpha = clamp((t - T.durch) * 6); rrect(-280, -80, 560, 160, 16, null, { lw: 12, stroke: "#c8323a" }); text("ABGELEHNT", 0, 0, 92, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); }
  ctx.restore(); if (t > T.zweimal && t < T.urteil) { comic("1907 ✖", 330, 1350, 100, -0.06, pop(t, T.zweimal), "#ff5a4a"); comic("1908 ✖", 760, 1350, 100, 0.05, pop(t, T.acht), "#ff5a4a"); }
  CHIP = ["IN WIRKLICHKEIT", "#6a5a4a", T.s2]; });
// --- Unsere Geschichte: aufgenommen ---
S(T.s3, T.a2, (t, lt) => { WHITE = 0.7 * (1 - clamp(lt / 0.3)); head(t, [[T.s3, 0, -1250, 0.95], [T.liste, 0, -1300, 1.25], [T.a2, 0, -1250, 1.35]]); bgBoard(t, { hi: ramp(t, T.liste, T.liste + 0.3), stamp: ramp(t, T.aufg, T.aufg + 0.2) });
  const g = eout(ramp(t, T.s3 + 0.3, T.liste)); screen(); povArm(1, lerp(1000, 420, g), lerp(2200, 1140, g), "point", ARM); CHIP = ["UNSERE GESCHICHTE", "#2a8a4a", T.s3]; });
S(T.a2, T.s4, (t, lt) => { head(t, [[T.a2, 120, -560, 1.0], [T.genie - 1.2, 220, -300, 1.4], [T.s4, 240, -300, 1.45]], t > T.genie - 1.2 ? 0.4 : 0); bgBoard(t, { hi: 1, stamp: 1 });
  adolf(t, 260, 200, 1.15, t < T.genie - 1.6 ? { cheer: 1 } : { orate: 1, turn: -0.15, look: [-0.2, 0] }); });
// --- Atelier im Zeitraffer ---
S(T.s4, T.a3, (t, lt) => { const zr = t < T.s5, day = zr ? 0.5 + 0.5 * Math.cos((t - T.s4) * 4) : 1, n = Math.floor(lerp(2, 13, ramp(t, T.s4, T.s5)));
  head(t, [[T.s4, 0, -560, 0.72], [T.s5, 60, -520, 0.8], [T.pinsel, 200, -470, 1.1], [T.a3, 200, -460, 1.15]]); bgAtelier(t, { day, n });
  easel(-200, 60, 1.3, Math.floor(n) % 3); adolf(t, 260, 60, 1.15, { paint: 1, turn: -0.5, look: [-0.5, 0.1], smile: 0.3, col: ["#c8323a", "#3a6ab0", "#f0c23a"][n % 3] });
  screen(); povArm(-1, 220, 1720, "fist", ARM); rect(150, 1520, 150, 170, "#f4f2ee", { lw: 6 }); flatEll(225, 1530, 70, 18, "#5a3a22", 1);
  if (t > T.pinsel) { comic("🖌️", 760, 620, 130, 0.1, pop(t, T.pinsel)); comic("🎨", 900, 760, 120, -0.1, pop(t, T.pinsel + 0.2)); } });
S(T.a3, T.s6, (t, lt) => { head(t, [[T.a3, 100, -470, 1.4], [T.kata, 120, -450, 1.55], [T.s6, 140, -450, 1.6]], 0.6); bgAtelier(t, { day: 1, n: 13 }); easel(-200, 60, 1.3, 2); splats(t, T.a3 + 0.3, -200, -400);
  adolf(t, 260, 60, 1.15, { orate: 1, turn: -0.4, look: [-0.6, 0], smile: -0.4 }); });
// --- 1914: Krieg trotzdem ---
S(T.s6, T.s7, (t, lt) => { SEPIA = 0.45; head(t, [[T.s6, -300, -560, 0.68], [T.s7, 100, -560, 0.72]]); bgOld(t, { signs: { "0": "ZEITUNGEN", "-2": "CAFÉ" } });
  for (let k = 0; k < 6; k++) { const c = pose({ x: -900 + k * 380, y: 250 + (k % 2) * 90, s: 0.95, turn: k % 2 ? 0.3 : -0.3, blinkSeed: k + 50, brow: 0.7, smile: -0.3, look: [0, 0.4] }); idle(c, t, k); c.armL = { a: -0.9, b: -1.2, h: "open" }; drawChar(c, OLD[k % OLD.length]); }
  const u = eout(ramp(t, T.s6, T.s6 + 0.5)); screen(); newspaper(540, lerp(2400, 1250, u), 1.15, "KRIEG!", "Österreich-Ungarn erklärt Serbien den Krieg", -0.03); povArm(-1, 230, lerp(2600, 1500, u), "open", ARM23); povArm(1, 850, lerp(2600, 1500, u), "open", ARM23); });
S(T.s7, T.hyper - 0.1, (t, lt) => { SEPIA = 0.6; head(t, [[T.s7, 200, -560, 0.7], [T.hyper, 0, -580, 0.72]]); bgOld(t, { signs: { "0": "ZEITUNGEN", "2": "BÄCKEREI" } }); screen(); const u = eout(ramp(t, T.nieder - 0.4, T.nieder));
  newspaper(540, lerp(2400, 1250, u), 1.15, "WAFFENSTILLSTAND", "Der Krieg ist verloren", 0.03); povArm(-1, 230, lerp(2600, 1500, u), "open", ARM23); povArm(1, 850, lerp(2600, 1500, u), "open", ARM23); });
S(T.hyper - 0.1, T.s8, (t, lt) => { SEPIA = 1; view(-900 + lt * 140, -620, 0.64, 0.5); bgOld(t, { signs: { "-2": "BÄCKEREI", "0": "FLEISCHER" } }); wheelbarrow(t, 1); povArm(-1, 210, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); povArm(1, 870, 1560 + Math.sin(t * 9) * 8, "fist", ARM23);
  if (t > T.video - 0.2) comic("📺 LETZTES VIDEO", 540, 600, 100, -0.05, pop(t, T.video - 0.2), "#ffe14a"); });
// --- Leere Halle → er steht an der Staffelei ---
S(T.s8, T.staff - 0.2, (t, lt) => { head(t, [[T.s8, 0, -900, 0.5], [T.staff, 0, -800, 0.75]]); bgHallEmpty(t); });
S(T.staff - 0.2, T.s9, (t, lt) => { head(t, [[T.staff - 0.2, 0, -480, 0.95], [T.s9, 40, -470, 1.05]]); bgAtelier(t, { day: 1, n: 10 }); easel(-200, 60, 1.3, 1); adolf(t, 260, 60, 1.15, { paint: 1, turn: -0.5, look: [-0.5, 0.1], smile: 0.4 }); });
// --- Historiker ---
S(T.s9, T.s10, (t, lt) => { head(t, [[T.s9, 0, -450, 0.9], [T.s10, 0, -450, 1.0]]); historyBook(t, ramp(t, T.redner - 0.3, T.redner + 0.3)); screen(); povArm(-1, 180, 1700, "open", ARM); povArm(1, 900, 1700, "open", ARM); });
// --- Was hätte sein können ---
S(T.s10, T.s12, (t, lt) => { const dk = ramp(t, T.sicher, T.hass + 0.3); head(t, [[T.s10, -400, -620, 0.66], [T.s11, 300, -620, 0.7], [T.s12, 300, -600, 0.75]], dk * 0.3); bgOld(t, { signs: { "-1": "CAFÉ", "1": "SCHULE", "3": "KINO" } });
  for (let k = 0; k < 8; k++) { const d = k % 2 ? 1 : -1, x = ((-1200 + k * 330 + d * (t - T.s10) * 90) % 2600 + 2600) % 2600 - 1300, kid = k % 3 === 2; const c = pose({ x, y: 250 + (k % 3) * 80, s: kid ? 0.62 : 0.95, turn: d, blinkSeed: k + 60, smile: 0.7 - dk }); walkPose(c, t + k, 0.7); drawChar(c, kid ? EXTRA[k] : OLD[k % OLD.length]); }
  screen(); ctx.fillStyle = `rgba(20,20,40,${0.6 * dk})`; ctx.fillRect(0, 0, W, H); SEPIA = 0.3 + 0.5 * dk; });
// --- Heute: Flohmarkt ---
S(T.s12, T.ende + 1, (t, lt) => { WHITE = 0.6 * (1 - clamp(lt / 0.3)); head(t, [[T.s12, 0, -700, 0.8], [T.maler, 0, -650, 0.9], [T.s13, 0, -620, 0.95], [T.ende, 0, -700, 0.85]]); fleamarket(t);
  const c = pose({ x: 520, y: -200, s: 0.95, turn: -0.4, smile: 0.5, blinkSeed: 71, look: [-0.3, 0.2] }); idle(c, t, 71); c.armL = { a: -0.9 - 0.3 * Math.sin(t * 2), b: -1.4, h: "open" }; c.armR = { a: 0.9 + 0.3 * Math.sin(t * 2), b: 1.4, h: "open" }; drawChar(c, EXTRA[3]);
  const u = eout(ramp(t, T.maler - 0.6, T.maler)); screen(); const y = lerp(2300, 1250, u); painting(540, y, 560, 440, 1, "#c8a060"); text("A. H.", 740, y + 170, 36, { fill: "#3b1d16" }); povArm(-1, 260, y + 300, "open", ARM); povArm(1, 820, y + 300, "open", ARM);
  if (t > T.euro - 0.1) { ctx.save(); ctx.translate(320, y - 250); ctx.rotate(-0.2); const a = pop(t, T.euro - 0.1); ctx.scale(a, a); rrect(-110, -60, 220, 120, 14, "#fff6c8", { lw: 6 }); text("20 €", 0, 2, 70, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); }
  DARK = 0.45 * ramp(t, T.s13, T.s13 + 0.5); });

// Effekte
function splats(t, t0, x, y) { for (let k = 0; k < 6; k++) { const tk = t0 + k * 0.35; if (t < tk) continue; ell(x + (hash(k, 1, 91) - 0.5) * 220, y + (hash(k, 2, 91) - 0.5) * 180, 18 + hash(k, 3, 91) * 16, 14 + hash(k, 4, 91) * 12, ["#c8323a", "#3a6ab0", "#f0c23a", "#2a2a2a"][k % 4], { lw: 2 }); } }
function confettiFall(t, t0) { screen(); const u = t - t0; for (let k = 0; k < 50; k++) { const x = hash(k, 1, 31) * 1080 + Math.sin(u * 3 + k) * 40, y = -100 + (hash(k, 2, 31) * 900 + u * (400 + hash(k, 3, 31) * 500)); ctx.save(); ctx.translate(x, y); ctx.rotate(u * 6 + k); ctx.fillStyle = ["#ffd21a", "#3ec97a", "#ff5a6a", "#5b8def", "#ffffff"][k % 5]; ctx.fillRect(-10, -5, 20, 10); ctx.restore(); } }

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; SEPIA = 0; DARK = 0; CHIP = null;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, `rgba(10,10,14,${0.35 + SEPIA * 0.2})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = SEPIA > 0 ? `sepia(${0.85 * SEPIA}) contrast(${1 + 0.06 * SEPIA}) brightness(${1 - 0.05 * SEPIA})` : "none";
  main.drawImage(buf, 0, 0); main.filter = "none";
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); if (CHIP) chip(CHIP[0], CHIP[1], CHIP[2], t); main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
