// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Piç entdeckt Geheimratsecken ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const hellBg = (t) => softBg(t, "#fff4e0", "#ffd8b0");
const shirt = () => { rrect(260, 1120, 560, 400, 120, "#ff8a1a", { lw: 8 }); rect(470, 1080, 140, 90, "#ffd2b0", { lw: 6 }); };
S(0, T.s1, (t) => { spiegel(t, () => { shirt(); gesicht(540, 760, 1.25, { ecken: ramp(t, T.ecken - 0.3, T.ecken + 0.4), kreise: t > T.gr, panic: t > T.gr, t, lx: Math.sin(t * 2) * 0.5 }); }); if (t > T.gr) emoji("😱", 860, 340, 120, pop(t, T.gr)); });
// --- s1: Mama anrufen ---
S(T.s1, T.s2, (t) => { bad(t); PICp(t, -120, { turn: 0.2, look: [0.3, 0], smile: -0.9, pose: (c) => { c.armR = { a: 2.7, b: 2.0, h: "open" }; c.browUp = 1; c.open = 0.4 + 0.5 * Math.abs(Math.sin(t * 10)); c.sweat = 1; } }); screen(); emoji("📱", 505, 985, 64); if (t > T.mama) emoji("👩", 860, 560, 100, pop(t, T.mama)); ebub(700, 360, 380, 180, pop(t, T.glatze1 - 0.2), -100, 170, () => { emoji("👴", -60, 0, 100); text("?!", 80, 0, 90, { font: "Lilita One", fill: "#e8303a" }); }); });
// --- s2: Mythos-Frage ---
S(T.s2, T.s3, fq("Erbt man Haarausfall vom Opa mütterlicherseits?", (t) => { hellBg(t); stammbaum(t, { dy: 160, hl: t > T.opa2 ? { opaM: 1, mama: 1, pic: 1 } : {} }); }));
// --- s3: ein bisschen stimmt's ---
S(T.s3, T.s4, (t) => { hellBg(t); stammbaum(t, { dy: 0, hl: { opaM: 1, mama: 1, pic: 1 } }); if (t > T.bisschen) stamp("TEILWEISE", 540, 1100, pop(t, T.bisschen), "#ff9a1a", -0.1); });
// --- s4: Gen auf dem X-Chromosom ---
S(T.s4, T.s5, (t) => { softBg(t, "#1a2a4a", "#3a2a5a"); chrom(540, 820, 2.2 * pop(t, T.s4 + 0.1), "X", "#ff8ac8"); if (t > T.gen) { ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 8); ell(640, 680, 40, 40, "#ffe14a", { lw: 6 }); ctx.restore(); LBL("Haar-Gen", 820, 540, 70, "#ffe14a"); } if (t > T.x4) LBL("X-Chromosom", 540, 1500, 100, "#ff8ac8"); });
// --- s5: Jungs bekommen X von Mama, Mama eins vom Opa ---
S(T.s5, T.s6, (t) => { hellBg(t); karte(300, 420, "Opa", "👴", t > T.opa5); karte(780, 420, "Oma", "👵", 0); karte(540, 820, "Mama", "👩", t > T.mama5); karte(540, 1520, "Piç", "👦", t > T.jungs); chrom(240, 640, 0.35, "X", t > T.opa5 ? "#3a8ae8" : "#9ab0c8"); chrom(840, 640, 0.35, "X", "#ff8ac8"); chrom(390, 820, 0.35, "X", t > T.opa5 ? "#3a8ae8" : "#9ab0c8"); chrom(690, 820, 0.35, "X", "#ff8ac8"); if (t > T.jungs) { line([[540, 950], [540, 1390]], { lw: 8, stroke: "#ff9a1a" }); chrom(700, 1500, 0.35, "X", "#3a8ae8"); chrom(860, 1500, 0.35, "Y", "#5ac85a"); } if (t > T.opa5) emoji("👉", 140, 640, 70, pop(t, T.opa5)); });
// --- s6: Teaser – halbe Wahrheit ---
S(T.s6, T.s7, (t) => { bad(t); PICp(t, 0, { look: [0, 0.1], smile: -0.3, pose: (c) => { c.armR = { a: 2.8, b: 1.6, h: "point" }; c.browUp = 1; } }); screen(); if (t > T.halbe) stamp("HALB WAHR", 540, 560, pop(t, T.halbe), "#e8303a", -0.08); emoji("🤔", 860, 360, 100); });
// --- s7: über 200 Stellen im Erbgut ---
S(T.s7, T.s8, (t) => { softBg(t, "#1a2a4a", "#2a3a5a"); dna(t, t > T.zweihundert ? 0.6 : 0, 1); if (t > T.zweihundert) LBL("200+ Stellen", 540, 1560, 110, "#ffe14a"); });
// --- s8: meisten nicht auf X ---
S(T.s8, T.s9, (t) => { softBg(t, "#1a2a4a", "#2a3a5a"); for (let k = 0; k < 23; k++) { const x = 140 + (k % 6) * 160, y = 420 + Math.floor(k / 6) * 260, X = k === 22; chrom(x, y, 0.42, X ? "X" : "X", X ? "#ff8ac8" : "#9ab0d8"); if (t > T.meisten && !X && hash(k, 9) < 0.8) { ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 6 + k); ell(x + 20, y - 30, 16, 16, "#ffe14a", { lw: 4 }); ctx.restore(); } } LBL("X", 140 + 4 * 160, 420 + 3 * 260 + 110, 60, "#ff8ac8"); });
// --- s9: Gene vom Papa ---
S(T.s9, T.s10, (t) => { hellBg(t); stammbaum(t, { hl: t > T.papa9 ? { opaP: 1, omaP: 1, papa: 1, pic: 1 } : {} }); });
// --- s10: Papa Glatze -> Risiko ---
S(T.s10, T.s11, (t) => { hellBg(t); gesicht(540, 640, 0.9, { glatze: t > T.glatze10, stache: 1, hair: "#4a3a2a" }); if (t > T.glatze10) emoji("✨", 600, 400, 70, pop(t, T.glatze10)); if (t > T.risiko) { LBL("Risiko", 540, 1450, 100, "#e8303a"); emoji("📈", 820, 1450, 110, pop(t, T.risiko)); } });
// --- s11: ganze Familie checken ---
S(T.s11, T.s12, (t) => { hellBg(t); stammbaum(t, { hl: { papa: t > T.papa11, opaP: t > T.opas, opaM: t > T.opas, pic: 1 }, onkel: ramp(t, T.onkel - 0.2, T.onkel + 0.2) }); });
// --- s12: Hormon DHT ---
S(T.s12, T.s13, (t) => { hellBg(t); follikel(t, 540, 900, 0); if (t > T.hormon) emoji("🧪", 220, 500, 110, pop(t, T.hormon)); if (t > T.dht) { LBL("DHT", 860, 500, 140, "#e8303a"); for (let k = 0; k < 6; k++) { const f = (t * 0.5 + k / 6) % 1; ell(lerp(860, 560, f), lerp(620, 1000, f), 16, 16, "#e8303a", { lw: 4 }); } } });
// --- s13: Testosteron -> DHT, Wurzeln schrumpfen ---
S(T.s13, T.s14, (t) => { hellBg(t); follikel(t, 540, 1050, ramp(t, T.schrumpfen - 0.3, T.s14) * 0.6); if (t > T.testosteron) { LBL("Testosteron", 330, 380, 80, "#3a8ae8"); LBL("→ DHT", 800, 380, 80, "#e8303a"); } if (t > T.schrumpfen) emoji("🔻", 860, 900, 90, pop(t, T.schrumpfen)); });
// --- s14: dünner, kürzer, weg ---
S(T.s14, T.s15, (t) => { hellBg(t); ctx.save(); ctx.translate(540, 0); ctx.scale(0.55, 0.55); ctx.translate(-540, 0); follikel(t, -40, 1500, 0); follikel(t, 540, 1500, t > T.duenner ? 0.5 : 0); follikel(t, 1120, 1500, t > T.wachsen ? 1 : t > T.kuerzer ? 0.8 : 0); ctx.restore(); if (t > T.duenner) LBL("dünner", 540, 560, 70); if (t > T.kuerzer) LBL("kürzer", 840, 560, 70); if (t > T.wachsen) emoji("❌", 840, 720, 100, pop(t, T.wachsen)); });
// --- s15: Hinterkopf, Haarkranz ---
S(T.s15, T.s16, (t) => { hellBg(t); const st = Math.min(4, Math.floor(ramp(t, T.s15 + 0.3, T.haarkranz) * 4.99)); for (let k = 0; k < 3; k++) kopfOben(220 + k * 320, 700, 0.75, [0, 1, 2][k] + (k === 2 ? st * 0.5 : 0), t); if (t > T.hinterkopf) { LBL("Hinterkopf", 540, 1480, 90, "#2a8a3a"); emoji("🛡️", 540, 1620, 90, pop(t, T.hinterkopf)); } if (t > T.haarkranz) emoji("👑", 860, 460, 90, pop(t, T.haarkranz)); });
// --- s16: frühe Zeichen ---
S(T.s16, T.s17, (t) => { spiegel(t, () => { shirt(); gesicht(540, 760, 1.25, { ecken: ramp(t, T.ecken16 - 0.5, T.ecken16 + 1), kreise: t > T.schlaefen, t }); }); if (t > T.ecken16) { emoji("⬆️", 330, 380, 70); emoji("⬆️", 750, 380, 70); } });
// --- s17: 50–100 Haare normal, Hautarzt ---
S(T.s17, T.s18, (t) => { hellBg(t); haarBuerste(t, 30); if (t > T.panik) LBL("Keine Panik!", 540, 380, 100, "#2a8a3a"); if (t > T.normal) { LBL("50–100 / Tag", 540, 1450, 100, "#3a8ae8"); emoji("✅", 860, 1450, 90, pop(t, T.normal)); } if (t > T.hautarzt) { ctx.save(); ctx.globalAlpha = pop(t, T.hautarzt); rrect(140, 860, 800, 160, 40, "#ffffff", { lw: 8 }); emoji("🩺", 240, 940, 90); text("Hautarzt", 560, 945, 80, { font: "Lilita One", fill: "#2a2a2a" }); ctx.restore(); } });
// --- s18: Familienfotos: Opa, Papa, Oma-Perücke ---
S(T.s18, T.s19, (t) => { bad(t); PICp(t, 0, { look: [0, -0.5], smile: -1, pose: (c) => { c.browUp = 1; c.open = 0.8; } }); screen(); const fr = (x, a, draw, rot) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, 520); ctx.rotate(rot); rrect(-140, -170, 280, 340, 10, "#c8a04a", { lw: 7 }); rect(-115, -145, 230, 290, "#e8f0f8", { lw: 4 }); ctx.save(); ctx.beginPath(); ctx.rect(-115, -145, 230, 290); ctx.clip(); draw(); ctx.restore(); ctx.restore(); };
  fr(190, pop(t, T.opa18), () => gesicht(0, 40, 0.5, { glatze: 1, hair: "#d8d8d8", stache: 1 }), -0.06); fr(540, pop(t, T.papa18), () => gesicht(0, 40, 0.5, { glatze: 1, hair: "#4a3a2a", stache: 1 }), 0.04); fr(890, pop(t, T.peruecke - 0.4), () => { const w = ramp(t, T.peruecke, T.peruecke + 0.5); gesicht(0, 40, 0.5, { glatze: 1, hair: "#e8e8e8", skin: "#ffd8c0" }); ctx.save(); ctx.translate(0, -90 * w); ctx.rotate(0.6 * w); gesicht(0, 40, 0.5, { hair: "#b8b8c8", onlyHair: 1 }); ctx.restore(); }, -0.04); if (t > T.peruecke) emoji("😂", 890, 760, 90, pop(t, T.peruecke + 0.3)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { bad(t); PICp(t, 0, { smile: 1, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); });
// ===== Gruppenchat =====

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
