// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Intro – Piç tanzt zum Song (vor der Stimme) ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PIC_MJ = { ...PIC, skin: "#ecbf9c", hair: "#141010", style: "wet", iris: "#6b4428", thickBrow: true, goatee: true, chain: true, top: "#16161c", topStyle: "jacket", glitter: true, glove: true, pants: "#141418", socks: true, shoes: "#0c0c0e" };
const PICp = (t, x, o = {}) => P(t, x, PIC_MJ, { seed: 4, ...o });
const tanzSzene = (t) => { disco(t); view(0, -560, 1); PICp(t, 0, { y: -Math.abs(Math.sin(t * 7.6)) * 30, smile: 1, teeth: 1, look: [Math.sin(t * 3) * 0.4, -0.1], pose: (c) => tanz(c, t) }); screen(); noten(t, 540, 760, 360, 6); };
S(0, T.s0, tanzSzene);
S(T.s0, T.s1, (t) => { klasse(t); view(0, -560, 1); PICp(t, -40, { look: [0.2, -0.4], smile: -0.3, pose: (c) => { c.eyeS = 0.4; c.armL = { a: -0.3, b: -0.2, h: "open" }; } }); screen(); noten(t, 500, 900, 220, 5, 0.9); if (t > T.tagen) { rrect(760, 380, 220, 220, 20, "#ffffff", { lw: 7 }); rect(760, 380, 220, 60, "#e8303a", { lw: 7 }); text("3 Tage", 870, 520, 56, { font: "Lilita One", fill: "#2a2a2a" }); } });
// --- s1: Ich hab so einen Ohrwurm! ---
S(T.s1, T.s2, (t) => { klasse(t); view(0, -560, 1.3); PICp(t, 0, { look: [0, 0], smile: -1, pose: (c) => { c.armL = { a: -2.7, b: -1.8, h: "open" }; c.armR = { a: 2.7, b: 1.8, h: "open" }; c.browUp = 1; c.open = 0.5 + 0.4 * Math.abs(Math.sin(t * 9)); } }); screen(); if (t > T.ohrwurm1) wurm(t, 820, 880, 1.2 * pop(t, T.ohrwurm1)); if (t > T.verrueckt) emoji("😵‍💫", 220, 560, 120, pop(t, T.verrueckt)); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Warum gibt es Ohrwürmer und wie wirst du sie los?", (t) => tafel(t, klasse, () => { kopf(t, {}); wurm(t, 470, 1000, 1.4); noten(t, 520, 820, 300, 5); })));
// --- s3: 9 von 10 Menschen ---
S(T.s3, T.s4, (t) => { klasse(t); screen(); rect(0, 0, W, H, "rgba(255,255,255,0.35)", { lw: 0 }); for (let k = 0; k < 10; k++) { const x = 140 + (k % 5) * 200, y = 620 + Math.floor(k / 5) * 330; emoji("🧑", x, y, 130); if (t > T.neun && k < 9) emoji("🎵", x + 50, y - 80, 60, pop(t, T.neun + k * 0.05)); } if (t > T.neun) LBL("9 von 10", 540, 420, 120, "#7a3aef"); if (t > T.woche) LBL("jede Woche", 540, 1560, 90, "#e8303a"); });
// --- s4: nur der Refrain ---
S(T.s4, T.s5, (t) => { softBg(t, "#2a1a4a", "#4a2a6a"); for (let k = 0; k < 40; k++) { const h = 40 + 200 * Math.abs(Math.sin(k * 1.7) * Math.sin(k * 0.3 + 1)), x = 120 + k * 21, hl = k >= 16 && k <= 25 && t > T.teil; rect(x, 860 - h / 2, 14, h, hl ? "#ffe14a" : "#8a7ab8", { lw: 0 }); } if (t > T.teil) { ctx.save(); ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 6); rrect(445, 700, 230, 320, 20, "rgba(0,0,0,0)", { lw: 8, stroke: "#ffe14a" }); ctx.restore(); } if (t > T.refrain) LBL("REFRAIN", 560, 560, 110, "#ffe14a"); });
// --- s5: Dauerschleife ---
S(T.s5, T.s6, (t) => { tanzSzene(t); if (t > T.dauerschleife) { ctx.save(); ctx.translate(540, 800); ctx.rotate(t * 2); ctx.beginPath(); ctx.arc(0, 0, 330, 0.3, Math.PI * 1.8); ctx.lineWidth = 16; ctx.strokeStyle = "#ffe14a"; ctx.stroke(); ctx.restore(); emoji("🔁", 860, 400, 120, pop(t, T.dauerschleife)); } });
// --- s6: Teaser – der Trick ---
S(T.s6, T.s7, (t) => { klasse(t); view(0, -560, 1); PICp(t, -150, { turn: 0.3, look: [0.6, -0.2], smile: 0.2, pose: (c) => { c.armR = { a: 2.8, b: 1.6, h: "point" }; c.browUp = 1; } }); screen(); if (t > T.trick) { rrect(620, 640, 300, 300, 30, "#ff8ac8", { lw: 8 }); rect(755, 640, 30, 300, "#ffe14a", { lw: 4 }); rect(620, 775, 300, 30, "#ffe14a", { lw: 4 }); text("?", 770, 790, 140, { font: "Lilita One", fill: "#ffffff", stroke: "#1a0f10", sw: 14 }); } });
// --- s7: Gehirn mag nichts Unfertiges ---
S(T.s7, T.s8, (t) => tafel(t, klasse, () => { kopf(t, {}); if (t > T.unfertigen) { emoji("🧩", 520, 600, 200, pop(t, T.unfertigen)); ctx.save(); ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 8); rrect(600, 520, 110, 110, 14, "rgba(0,0,0,0)", { lw: 8, stroke: "#e8303a" }); ctx.restore(); } }));
// --- s8: Lied hört mittendrin auf -> spielt weiter ---
S(T.s8, T.s9, (t) => { softBg(t, "#1a2a4a", "#2a3a6a"); const stop = T.mittendrin + 0.3, f = t < stop ? lerp(0.1, 0.6, ramp(t, T.s8, stop)) : (t < T.weiter ? 0.6 : ((t - T.weiter) * 0.6) % 1); balken(140, 760, 800, f, "#4ad8ff", t > stop && t < T.weiter ? "⏸" : ""); emoji("🎧", 540, 540, 160); if (t > T.weiter) { kopfMini(t); } });
// --- s9: Tempo, Melodie, Wiederholung ---
S(T.s9, T.s10, (t) => { softBg(t, "#fff4e0", "#ffd8b0"); const c = (y, e, l, tt) => { if (t < tt) return; ctx.save(); ctx.globalAlpha = pop(t, tt); rrect(160, y - 110, 760, 220, 40, "#ffffff", { lw: 8 }); emoji(e, 290, y, 120); text(l, 620, y + 4, 70, { font: "Lilita One", fill: "#2a2a2a" }); ctx.restore(); }; c(460, "⚡", "schnelles Tempo", T.tempo); c(760, "🎶", "einfache Melodie", T.melodie); c(1400, "🔁", "Wiederholung", T.wiederholungen); });
// --- s10: oft und gerade erst gehört ---
S(T.s10, T.s11, (t) => { softBg(t, "#2a1a4a", "#4a2a6a"); phone(540, 900, 1.1, () => { rect(-230, -420, 460, 840, "#1a1a2a", { lw: 0 }); rrect(-150, -320, 300, 300, 20, "#ff4aa8", { lw: 0 }); emoji("🎵", 0, -170, 140); text("▶ 147×", 0, 60, 64, { font: "Lilita One", fill: "#ffffff" }); rrect(-180, 140, 360, 20, 10, "#4a4a5a", { lw: 0 }); rrect(-180, 140, 360 * ((t * 0.2) % 1), 20, 10, "#4ad8ff", { lw: 0 }); }); if (t > T.gehoert) emoji("🔥", 860, 460, 110, pop(t, T.gehoert)); });
// --- s11: Stress, Müdigkeit, Langeweile ---
S(T.s11, T.s12, (t) => { klasse(t); view(0, -560, 1); PICp(t, 0, { look: [0, 0.3], smile: -0.6, pose: (c) => { c.eyeS = t > T.muedigkeit ? 0.7 : 0; c.sweat = t > T.stress ? 1 : 0; } }); screen(); if (t > T.stress) emoji("😰", 220, 520, 110, pop(t, T.stress)); if (t > T.muedigkeit) emoji("😴", 540, 400, 110, pop(t, T.muedigkeit)); if (t > T.langeweile) emoji("🥱", 860, 520, 110, pop(t, T.langeweile)); noten(t, 540, 900, 260, 4, 0.8); });
// --- s12: Kau Kaugummi! ---
S(T.s12, T.s13, (t) => { softBg(t, "#c8fff0", "#7ae8c8"); for (let k = 0; k < 12; k++) { ctx.save(); ctx.globalAlpha = 0.5; const a = k / 12 * Math.PI * 2 + t * 0.3; line([[540, 860], [540 + Math.cos(a) * 900, 860 + Math.sin(a) * 900]], { lw: 40, stroke: "#ffffff" }); ctx.restore(); } kaugummi(540, 860, 2 * pop(t, T.kaugummi12), -0.1 + 0.05 * Math.sin(t * 3)); if (t > T.kaugummi12) LBL("DER TRICK!", 540, 480, 110, "#ff4aa8"); });
// --- s13: Studie ---
S(T.s13, T.s14, (t) => { softBg(t, "#fff4e0", "#ffd8b0"); const a = ramp(t, T.studie, T.studie + 0.8), b = ramp(t, T.seltener - 0.3, T.seltener + 0.6); rect(140, 1420, 800, 8, "#2a2a2a", { lw: 0 }); rrect(220, 1420 - 700 * a, 240, 700 * a, 20, "#8a7ab8", { lw: 7 }); rrect(620, 1420 - 380 * b, 240, 380 * b, 20, "#4ad8a8", { lw: 7 }); LBL("ohne", 340, 1500, 70); LBL("mit", 740, 1500, 70); emoji("🍬", 740, 1560 + 40, 0); if (b > 0.5) { kaugummi(740, 900, 0.55, 0.1); emoji("📉", 880, 520, 110); } emoji("🎵", 340, 640, 90, a); });
// --- s14: Kiefer und Zunge beschäftigt ---
S(T.s14, T.s15, (t) => tafel(t, klasse, () => { kopf(t, { zunge: 0.5 + 0.5 * Math.sin(t * 10) }); if (t > T.kiefer) emoji("🍬", 760, 1000, 90); if (t > T.mitsingen) { emoji("🎤", 980, 700, 110); emoji("❌", 980, 700, 150, pop(t, T.mitsingen)); } }));
// --- s15: Lied zu Ende hören ---
S(T.s15, T.s16, (t) => { softBg(t, "#1a2a4a", "#2a3a6a"); const f = ramp(t, T.s15 + 0.2, T.ende15 + 0.3); balken(140, 760, 800, f, "#4ad8a8", f >= 1 ? "100 %" : ""); emoji("🎧", 540, 540, 160); if (f >= 1) emoji("✅", 860, 540, 120, pop(t, T.ende15 + 0.3)); });
// --- s16: schweres Rätsel ---
S(T.s16, T.s17, (t) => { softBg(t, "#fff4e0", "#ffd8b0"); rrect(240, 420, 600, 600, 20, "#ffffff", { lw: 8 }); for (let k = 1; k < 9; k++) { line([[240 + k * 66.7, 420], [240 + k * 66.7, 1020]], { lw: k % 3 ? 2 : 6 }); line([[240, 420 + k * 66.7], [840, 420 + k * 66.7]], { lw: k % 3 ? 2 : 6 }); } for (let k = 0; k < 30; k++) { const i = Math.floor(hash(k, 1) * 81); text(String(1 + Math.floor(hash(k, 2) * 9)), 273 + (i % 9) * 66.7, 455 + Math.floor(i / 9) * 66.7, 44, { font: "Lilita One", fill: "#2a4ad8" }); } if (t > T.raetsel) emoji("🧠", 860, 1500, 130, pop(t, T.raetsel)); });
// --- s17: Ohrwurm geht von allein ---
S(T.s17, T.s18, (t) => tafel(t, klasse, () => { kopf(t, {}); const g = ramp(t, T.allein - 0.3, T.s18); wurm(t, lerp(520, 1300, g), lerp(640, 300, g), 1.4, { flip: 1 }); if (t > T.allein) emoji("👋", 760, 400, 120, pop(t, T.allein)); }));
// --- s18: Piç – Muskelkater im Kiefer, Lied läuft noch ---
S(T.s18, T.s19, (t) => { klasse(t); view(0, -560, 1.2); PICp(t, 0, { look: [0, 0.1], smile: -0.6, pose: (c) => { c.armR = { a: 2.9, b: 2.2, h: "open" }; c.blush = 1; c.mo = 0.2 + 0.2 * Math.abs(Math.sin(t * 8)); c.eyeS = 0.3; } }); screen(); kaugummi(860, 1400, 0.6, 0.2); if (t > T.muskelkater) emoji("😖", 220, 560, 110, pop(t, T.muskelkater)); if (t > T.immer) { noten(t, 540, 760, 300, 6); wurm(t, 860, 620, 0.9); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => tanzSzene(t));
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
