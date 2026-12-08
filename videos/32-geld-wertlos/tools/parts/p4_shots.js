// ===== Shots Video 32: Was passiert, wenn Geld plötzlich nichts mehr wert ist? (fast nur Ich-Perspektive) =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, SEPIA = 0, DARK = 0;
// Kamerafahrt zwischen Keyframes [t, x, y, z]
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
const holdNote = (x, y, k = 0) => bundle(x, y, 1.6, -0.25 + k * 0.5);

// --- Hook (Flash-Forward): Schubkarre voller Geld 1923, dann Kasse heute ---
S(0, 1.45, (t, lt) => { SEPIA = 1; head(t, [[0, -200, -620, 0.62], [1.45, 160, -620, 0.66]], 0.4); bgOld(t, { signs: { "-1": "KOLONIALWAREN", "1": "BÄCKEREI" } });
  for (let k = 0; k < 4; k++) { const c = pose({ x: -700 + k * 420 + lt * 60, y: 250 + (k % 2) * 80, s: 0.9, turn: k % 2 ? 1 : -1, blinkSeed: k }); walkPose(c, t + k, 0.8); drawChar(c, OLD[k]); }
  wheelbarrow(t, 1); povArm(-1, 210, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); povArm(1, 870, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); });
S(1.45, T.s1, (t, lt) => { head(t, [[1.45, 0, -650, 0.9], [T.s1, 0, -650, 0.95]]); bgCheckout(t, { reg: "3,49 €" }); kassierin(t, -120, 0, 1.5, { shake: 1, brow: 0.8 });
  screen(); phone(700, 1380, 0.62, scrBank("5.000.000.000 €", "Geschenk 🎁"), t, 0.12); povArm(1, 790, 1660, "fist", ARM);
  comic("✖", 330, 1100, 260, -0.1, pop(t, 1.9, 0.2), "#ff3b30"); });

// --- Küche: Frühstück, Handy vibriert ---
S(T.s1, T.s2, (t, lt) => { head(t, [[T.s1, 0, -1250, 1.0], [T.morgen + 0.2, 0, -1150, 1.0], [T.fruehst + 0.1, 0, 120, 0.95], [T.s2, 60, 180, 1.0]]);
  bgKitchen(t, { hour: 7.23 }); const vib = t > T.vibr ? t - T.vibr : 0, j = vib > 0 && vib < 1.6 ? Math.sin(t * 70) * 6 : 0;
  ctx.save(); ctx.translate(380 + j, 760); ctx.rotate(-0.35); ctx.scale(1, 0.6); phone(0, 0, 0.42, scrLock(vib), t); ctx.restore();
  if (vib > 0 && vib < 1.6) for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 2; k++) line([[380 + s * (150 + k * 30), 700 - k * 30], [380 + s * (175 + k * 30), 640 - k * 30]], { lw: 6, stroke: "#3b1d16" });
  screen(); povArm(-1, 190, 1800, "open", ARM); povArm(1, 900, 1820, "open", ARM); });
// --- Handy hoch: Überweisung ---
S(T.s2, T.s4, (t, lt) => { head(t, [[T.s2, 60, 180, 1.0], [T.s4, 40, 160, 1.05]], 0); bgKitchen(t, { hour: 7.25 }); screen(); ctx.fillStyle = "rgba(20,12,10,0.25)"; ctx.fillRect(0, 0, W, H);
  const up = eout(ramp(t, T.s2, T.s2 + 0.5)), lo = eout(ramp(t, T.s3 + 0.3, T.s3 + 0.9)), cx = 560, cy = lerp(1900, 1000, up) + lo * 120 + Math.sin(t * 1.7) * 6;
  const scr = t < T.ueber + 0.35 ? scrLock(1) : scrBank(t < T.fuenf ? "1.243,17 €" : "5.000.001.243,17 €", t < T.zweck ? "…" : "Geschenk 🎁");
  phone(cx, cy, lerp(0.8, 1.15, up) - lo * 0.1, scr, t, 0.03); povArm(1, cx + 250, cy + 640, "open", ARM);
  if (t > T.geschenk) comic("🎁", 820, 640, 150, 0.15, pop(t, T.geschenk));
  if (t > T.s3) { const f = eout(ramp(t, T.reich - 0.2, T.reich + 0.2)); povArm(-1, 230, lerp(2300, 1300, f) + Math.sin(t * 12) * 20 * f, "fist", ARM); confetti(t, T.reich - 0.1); }
  if (t > T.zehn - 0.1) { screen(); comic("⏱ 10 SEK.", 540, 520, 96, -0.05, pop(t, T.zehn - 0.1), "#ffffff"); } });
// --- Am Fenster: die ganze Straße jubelt ---
S(T.s4, T.s5, (t, lt) => { head(t, [[T.s4, -250, -330, 0.92], [T.nachbarin, 200, -330, 0.98], [T.jeder, 0, -300, 0.86], [T.s5, 0, -300, 0.9]]);
  bgStreet({ signs: { 0: "BÄCKEREI", 2: "APOTHEKE", "-2": "KIOSK" } }); neighbors(t, ramp(t, T.draussen, T.strasse + 0.6), ramp(t, T.jeder, T.jeder + 1.2));
  windowFrame(t); povArm(-1, 260, 1760, "open", ARM); });
// --- Straße: Geld regnet, Brot bleibt gleich ---
S(T.s5, T.s6, (t, lt) => { head(t, [[T.s5, 0, -520, 0.8], [T.geld5, 0, -700, 0.72], [T.brot5 - 0.2, 0, -700, 0.75], [T.brot5 + 0.4, -60, -230, 1.6], [T.s6, -60, -220, 1.7]]);
  bgStreet({ signs: { 0: "BÄCKEREI", 2: "APOTHEKE", "-2": "KIOSK" } }); for (let k = 0; k < 3; k++) bread(-120 + k * 80, -110, 0.35, 0);
  for (let k = 0; k < 6; k++) { const c = pose({ x: 420 + k * 150, y: 200 + k * 30, s: 0.9, turn: -0.6, blinkSeed: k, look: [0, -0.4] }); idle(c, t, k); c.armL = { a: -0.6, b: -0.9, h: "open" }; drawChar(c, EXTRA[(k + 5) % EXTRA.length]); }
  rainNotes(t, T.geld5 - 0.3, 1 - ramp(t, T.brot5, T.brot5 + 0.3));
  if (t > T.brot5) { screen(); comic("NUR 3 BROTE", 540, 560, 90, -0.04, pop(t, T.brot5 + 0.2), "#ffe14a"); }
  if (t < T.brot5) povHands(t, { mode: "walk", speed: 0.8, ...ARM }); });
// --- Bäckerei: Preise steigen (Zeitraffer) ---
const priceStr = (p) => p.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
S(T.s6, T.s8, (t, lt) => { const K = [[T.s6, 0, -1400, 0.82], [T.preise - 0.3, 0, -1420, 0.85], [T.preise, 0, -1650, 1.25], [T.bisschen + 0.2, 0, -1680, 1.3], [T.stunde - 0.3, 0, -1400, 0.8], [T.hyper, 0, -1300, 0.9], [T.deutsch, 0, -1800, 1.5], [T.s8, 0, -1880, 2.4]];
  head(t, K, t > T.hyper ? 0.6 : 0); bgBakery(t, { price: priceStr(brotPreis(t)), loaves: Math.round(lerp(8, 1, ramp(t, T.s6, T.s7))), wob: t > T.stunde ? 1 : 0 });
  const c = pose({ x: 380, y: -300, s: 1.05, turn: -0.3, smile: -0.1, brow: 0.5, blinkSeed: 7 }); idle(c, t, 7); c.armR = { a: -2.4 + Math.sin(t * 8) * 0.25, b: -0.5, h: "fist" }; c.look = [-0.6, -0.5]; drawChar(c, CAST.baecker);
  screen(); povArm(-1, 200, 1760, "open", ARM); holdNote(200, 1700); povArm(1, 880, 1780, "open", ARM);
  if (t > T.hyper) comic("HYPERINFLATION", 540, 700, 112, -0.05, pop(t, T.hyper) * (1 - ramp(t, T.deutsch, T.deutsch + 0.3)), "#ff5a4a");
  SEPIA = ramp(t, T.deutsch, T.s8 - 0.1); if (t > T.s8 - 0.35) WHITE = 0.6 * ramp(t, T.s8 - 0.35, T.s8); });
// --- Berlin 1923: Bäckerei ---
S(T.s8, T.s9, (t, lt) => { SEPIA = 1; head(t, [[T.s8, 0, -1450, 0.95], [T.brot8 - 0.3, 0, -1480, 0.95], [T.mrd, 0, -1850, 1.35], [T.s9, 0, -1830, 1.4]]);
  const u = Math.pow(ramp(t, T.s8 + 0.3, T.mrd + 0.3), 3), v = Math.pow(10, lerp(0, 11.3, u)); bgBakery(t, { old: true, loaves: 3, price: fmt(v) + " Mark" });
  const c = pose({ x: 0, y: -300, s: 1.05, turn: 0.1, smile: 0, blinkSeed: 9, look: [0.3, 0.2] }); idle(c, t, 9); drawChar(c, CAST.b23);
  screen(); povArm(-1, 260, 1700, "open", ARM23); for (let k = 0; k < 3; k++) bundle(250, 1640 - k * 50, 1.7, -0.2); povArm(1, 840, 1700, "open", ARM23); for (let k = 0; k < 3; k++) bundle(840, 1640 - k * 50, 1.7, 0.2);
  WHITE = Math.max(WHITE, 0.6 * (1 - clamp(lt / 0.3))); });
// --- Lohnkasse, dann rennen ---
S(T.s9, T.rennen - 0.15, (t, lt) => { SEPIA = 1; head(t, [[T.s9, 0, -1050, 0.9], [T.rennen, 0, -1000, 0.95]]); bgPay(t);
  const c = pose({ x: 0, y: -620, s: 1.0, blinkSeed: 11, smile: -0.1 }); idle(c, t, 11); c.armL = { a: -1.0, b: -0.3, h: "open" }; c.armR = { a: 1.0, b: 0.3, h: "open" }; drawChar(c, OLD[2]);
  const g1 = eout(ramp(t, T.loehne, T.loehne + 0.5)), g2 = eout(ramp(t, T.zweimal + 0.3, T.zweimal + 0.8)); screen();
  povArm(-1, 330, lerp(2200, 1450, g1), "open", ARM23); bundle(330, lerp(2200, 1400, g1), 1.8, -0.1);
  povArm(1, 760, lerp(2200, 1450, g2), "open", ARM23); bundle(760, lerp(2200, 1400, g2), 1.8, 0.1);
  if (t > T.zweimal) comic("2× AM TAG", 540, 560, 104, -0.05, pop(t, T.zweimal), "#ffe14a"); });
S(T.rennen - 0.15, T.s10, (t, lt) => { SEPIA = 1; view(-400 + lt * 900, -560, 0.7, 1.4); bgOld(t, { signs: { "0": "KOLONIALWAREN", "2": "BÄCKEREI" } });
  for (let k = 0; k < 5; k++) { const c = pose({ x: -200 + k * 330 + lt * 700, y: 200 + (k % 2) * 90, s: 0.95, turn: 1, blinkSeed: k }); runPose(c, t + k * 0.3, 0.9); drawChar(c, OLD[(k + 3) % OLD.length]); bundle(c.x + 60, c.y - 380, 0.9, 0.2); }
  const h = povHands(t, { mode: "run", ...ARM23 }); bundle(h.L[0], h.L[1] - 30, 1.7, -0.3); bundle(h.R[0], h.R[1] - 30, 1.7, 0.3); });
// --- Schubkarre, dann mit Geld heizen ---
S(T.s10, T.heizen - 0.15, (t, lt) => { SEPIA = 1; view(-900 + lt * 140, -620, 0.64, 0.5); bgOld(t, { signs: { "-2": "BÄCKEREI", "0": "FLEISCHER", "1": "KOLONIALWAREN" } });
  for (let k = 0; k < 4; k++) { const c = pose({ x: -600 + k * 420, y: 260 + (k % 2) * 80, s: 0.9, turn: k % 2 ? 1 : -1, blinkSeed: k + 4 }); walkPose(c, t + k, 0.7); drawChar(c, OLD[(k + 1) % OLD.length]); }
  wheelbarrow(t, 1); povArm(-1, 210, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); povArm(1, 870, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); });
S(T.heizen - 0.15, T.s11, (t, lt) => { SEPIA = 1; head(t, [[T.heizen - 0.15, 0, -650, 0.85], [T.s11, 0, -600, 0.95]]); bgStove(t);
  const k = (lt * 0.9) % 1, x = lerp(360, 470, eio(k)), y = lerp(1750, 1300, Math.sin(k * Math.PI)); screen(); povArm(-1, x, y, "open", ARM23); note(x + 20, y - 60, 1.6, -0.4); povArm(1, 860, 1500 + Math.sin(t * 2) * 10, "open", ARM23);
  if (t > T.holz - 0.2) comic("BILLIGER ALS HOLZ", 540, 560, 84, -0.05, pop(t, T.holz - 0.2), "#ffe14a"); });
// --- Zurück ins Heute: Supermarktkasse ---
S(T.s11, T.kass, (t, lt) => { WHITE = 0.7 * (1 - clamp(lt / 0.3)); head(t, [[T.s11, 0, -760, 0.78], [T.kasse, 0, -700, 0.9], [T.kass, 0, -700, 1.0]]); bgCheckout(t, { reg: "3,49 €" }); kassierin(t, -100, 0, 1.45, {});
  const up = eout(ramp(t, T.konto - 0.4, T.konto + 0.2)); screen(); phone(700, lerp(2200, 1300, up), 0.62, scrBank("5.000.001.243,17 €", "Geschenk 🎁"), t, 0.1); povArm(1, 790, lerp(2200, 1300, up) + 320, "fist", ARM);
  bread(260, 1500, 1.3, 0.1); povArm(-1, 230, 1700, "open", ARM); });
S(T.kass, T.s12, (t, lt) => { head(t, [[T.kass, -120, -730, 1.35], [T.s12, -120, -740, 1.45]]); bgCheckout(t, { reg: "3,49 €" }); kassierin(t, -100, 0, 1.45, { shake: t > T.nehmen - 0.1 && t < T.eier - 0.2 ? 1 : 0, brow: 0.7, point: t > T.eier - 0.1 });
  screen(); phone(870, 1500, 0.48, scrBank("5.000.001.243,17 €", "Geschenk 🎁", { strike: t > T.nehmen }), t, 0.1); povArm(1, 940, 1760, "fist", ARM);
  if (t > T.eier) comic("🥚?", 300, 760, 150, -0.1, pop(t, T.eier)); });
// --- Tauschmarkt heute ---
S(T.s12, T.s13, (t, lt) => { head(t, [[T.s12, 0, -500, 0.62], [T.essen - 0.2, 0, -450, 0.66], [T.essen + 0.3, 0, -230, 1.2], [T.ziga - 0.2, 0, -230, 1.2], [T.ziga + 0.3, 740, -230, 1.2], [T.s13, 760, -230, 1.25]]);
  market(t, { signs: { "-2": "BANK – GESCHLOSSEN", "2": "KIOSK" } }); const h = povHands(t, { mode: "hold", ...ARM }); screen(); eggs(h.L[0] + 20, h.L[1] - 90, 1.5); cigs(h.R[0] - 10, h.R[1] - 120, 1.4, 0.15); });
// --- 1945–48: Zigaretten-Währung ---
S(T.s13, T.s14, (t, lt) => { SEPIA = 1; head(t, [[T.s13, -200, -640, 0.7], [T.s14, 200, -600, 0.76]]); bgOld(t, { ruin: true });
  const A = pose({ x: -240, y: 280, s: 1.05, turn: 1, blinkSeed: 2, smile: 0.4 }), B = pose({ x: 240, y: 280, s: 1.05, turn: -1, blinkSeed: 6, smile: 0.3 }); idle(A, t, 2); idle(B, t, 6);
  A.armR = { a: 1.3, b: 0.2, h: "open" }; B.armL = { a: -1.3, b: -0.2, h: "open" }; drawChar(A, OLD[4]); drawChar(B, OLD[5]); cigs(-20, -330, 0.8, 0.2, 1); bread(150, -320, 0.7, 0);
  for (let k = 0; k < 4; k++) { const c = pose({ x: -900 + k * 600, y: 520, s: 1.1, turn: k % 2 ? 1 : -1, blinkSeed: k + 30 }); walkPose(c, t + k, 0.6); drawChar(c, OLD[(k + 6) % OLD.length]); }
  if (t < T.waehr + 0.6) { screen(); comic("1945 – 1948", 540, 560, 110, -0.04, pop(t, T.s13 + 0.2), "#e8dcc0"); }
  WHITE = 0.6 * (1 - clamp(lt / 0.3)); });
// --- Tauschen: Zigaretten gegen Brot / Stange gegen Fahrrad ---
S(T.s14, T.s15, (t, lt) => { WHITE = 0.6 * (1 - clamp(lt / 0.3)); const bk = t > T.stange - 0.1; head(t, bk ? [[T.stange, 300, -620, 0.95], [T.s15, 300, -600, 1.0]] : [[T.s14, 0, -560, 1.05], [T.stange, 0, -560, 1.1]]);
  market(t, {}); if (bk) { const c = pose({ x: 600, y: 300, s: 1.05, turn: -0.5, smile: 0.6, blinkSeed: 8 }); idle(c, t, 8); drawChar(c, EXTRA[8]); bike(250, 300, 1.25); }
  screen(); if (!bk) { const g = eout(ramp(t, T.s14 + 0.2, T.brot14)); povArm(-1, lerp(260, 420, g), lerp(1700, 1350, g), "open", ARM); for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(lerp(260, 420, g) + (k - 1) * 30, lerp(1640, 1290, g)); ctx.rotate(-0.3 + k * 0.3); rect(-12, -70, 24, 140, "#f4f2ee", { lw: 4 }); rect(-12, 30, 24, 40, "#d9a35a", { lw: 3 }); ctx.restore(); }
      const r = eout(ramp(t, T.brot14, T.brot14 + 0.5)); povArm(1, 820, lerp(2200, 1550, r), "open", ARM); bread(820, lerp(2200, 1550, r) - 80, 1.6, 0.2); }
  else { const r = eout(ramp(t, T.stange, T.stange + 0.4)); povArm(-1, 360, lerp(2200, 1500, r), "open", ARM); povArm(1, 720, lerp(2200, 1500, r), "open", ARM); carton(540, lerp(2100, 1400, r), 2.2); } });
// --- Pointe: der Rentner mit den Hühnern ---
S(T.s15, T.ende + 1, (t, lt) => { head(t, [[T.s15, 1500, -300, 0.8], [T.reichste + 0.3, 1200, -300, 0.8], [T.rentner - 0.1, 0, -280, 0.9], [T.huehner, -100, -150, 1.05], [T.s16, -100, -200, 1.0], [T.ende, -100, -300, 0.85]]);
  garden(t); queue(t, 1); fence(t); screen(); povArm(-1, 240, 1780, "open", ARM); bundle(240, 1700, 1.7, -0.2);
  if (t > T.rentner) comic("👑", 450, 520, 150, 0.1, pop(t, T.rentner) * (1 - ramp(t, T.s16, T.s16 + 0.3)));
  DARK = 0.45 * ramp(t, T.s16, T.s16 + 0.5); });

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; SEPIA = 0; DARK = 0;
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
  // HUD ohne Sepia
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
