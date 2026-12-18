// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Überraschungstest ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const KUMp = (t, x, o = {}) => P(t, x, KUMPEL, { seed: 7, ...o });
const LEHp = (t, x, o = {}) => P(t, x, LEHRER, { seed: 9, ...o });
const echo = (t, fn, a = 0.3) => { ctx.save(); ctx.globalAlpha = a; fn(30 + 10 * Math.sin(t * 3)); ctx.restore(); fn(0); };
S(0, T.s1, (t) => { klasse(t); view(0, -560, 1); LEHp(t, -260, { turn: 0.5, look: [0.8, 0], smile: 0.5, pose: (c) => { c.armR = { a: 1.4, b: 0.6, h: "open" }; if (t < T.erstarrt) c.open = 0.4 + 0.4 * Math.sin(t * 9); } }); const w = ramp(t, 0, T.test0); PICp(t, lerp(520, 200, w), { turn: -0.6, look: [-0.8, 0], smile: t > T.erstarrt ? -0.6 : 0.4, pose: (c) => { if (t < T.test0) walkPose(c, t); if (t > T.erstarrt) { c.browUp = 1; c.open = 0.7; c.eyeS = 0; } } }); screen(); if (t > T.test0) testBlatt(500, 900, 1, "", -0.1 + 0.05 * Math.sin(t * 2)); if (t > T.erstarrt) { emoji("🥶", 820, 560, 110, pop(t, T.erstarrt)); } });
// --- s1: Moment, schon mal erlebt! ---
S(T.s1, T.s2, (t) => { klasse(t); view(0, -560, 1); echo(t, (dx) => PICp(t, 160 + dx / 1, { turn: -0.3, look: [0.3, -0.2], smile: -0.2, pose: (c) => { c.armR = { a: 2.8, b: 1.6, h: "point" }; c.browUp = 1; c.open = t < T.gestern ? 0.5 : 0.2; } }), t < T.gestern ? 0.35 : 0); KUMp(t, -240, { turn: 0.5, look: [0.8, 0], smile: 0.6, pose: (c) => { if (t > T.gestern) { c.armR = { a: 1.4, b: 0.6, h: "point" }; c.open = 0.4 + 0.4 * Math.sin(t * 9); } } }); screen(); if (t > T.moment) emoji("🤔", 860, 560, 110, pop(t, T.moment)); if (t > T.gestern) ebub(300, 520, 330, 180, pop(t, T.gestern), 20, 200, () => { emoji("📅", -60, 0, 90); text("gestern", 60, 0, 44, { font: "Lilita One", fill: "#e8303a" }); }); if (t > T.gelernt) emoji("📚", 300, 760, 90, pop(t, T.gelernt)); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Warum gibt es Déjà-vus und was passiert dabei im Kopf?", (t) => { klasse(t); view(0, -560, 1.1); echo(t, (dx) => PICp(t, dx, { look: [0, -0.4], smile: -0.2, pose: (c) => { c.browUp = 1; c.armR = { a: 2.8, b: 1.6, h: "point" }; } }), 0.3); screen(); gehirn(820, 760, 0.35, { front: 1, t }); emoji("❓", 820, 620, 90); }));
// --- s3: Französisch: schon gesehen ---
S(T.s3, T.s4, (t) => tafel(t, klasse, () => { text("déjà vu", 540, 600, 190, { font: "Lilita One", fill: "#2a4ad8" }); if (t > T.franz) emoji("🇫🇷", 540, 360, 150, pop(t, T.franz)); if (t > T.gesehen) { text("= schon gesehen", 540, 900, 120, { font: "Lilita One", fill: "#e8303a" }); emoji("👀", 540, 1200, 200, pop(t, T.gesehen)); } }));
// --- s4: zwei von drei Menschen ---
S(T.s4, T.s5, (t) => { klasse(t); view(0, -560, 0.85); const C = [CAST["emma"], CAST["tim"], CAST["lisa"]]; for (let k = 0; k < 3; k++) P(t, -330 + k * 330, C[k], { seed: 11 + k, look: [0, 0.1], smile: k < 2 && t > T.drei ? 0.8 : 0.2, pose: (c) => { if (k < 2 && t > T.drei) c.browUp = 1; } }); screen(); for (let k = 0; k < 3; k++) if (t > T.drei) emoji(k < 2 ? "✅" : "❌", 540 + (-330 + k * 330) * 0.85, 640, 100, pop(t, T.drei + k * 0.2)); if (t > T.drei + 0.6) LBL("2 von 3", 540, 460, 120, "#ffe14a"); });
// --- s5: 15 bis 25 ---
S(T.s5, T.s6, (t) => tafel(t, klasse, () => { LBL("Alter", 540, 400, 110, "#2a4ad8"); for (let k = 0; k < 8; k++) { const hi = k === 1 || k === 2, h = [300, 700, 640, 460, 360, 280, 220, 180][k] * ramp(t, T.s5 + k * 0.08, T.s5 + 0.6 + k * 0.08); rrect(-40 + k * 150, 1400 - h, 110, h, 14, hi && t > T.fuenfzehn ? "#ff7a1a" : "#8ab0d8", { lw: 6 }); text(String(5 + k * 10), 15 + k * 150, 1460, 50, { font: "Lilita One", fill: "#2a2a2a" }); } if (t > T.fuenfzehn) LBL("15 – 25", 340, 580, 110, "#ff7a1a"); }));
// --- s6: nicht die Matrix ---
S(T.s6, T.s7, (t) => { matrix(t); if (t > T.matrix) { LBL("MATRIX-FEHLER?", 540, 760, 100, "#7aff7a"); emoji("❌", 540, 1000, 200, pop(t, T.matrix + 0.4)); } if (t > T.gleich) emoji("👀", 860, 420, 110, pop(t, T.gleich)); });
// --- s7: Situation ähnelt etwas Erlebtem ---
S(T.s7, T.s8, (t) => { klasse(t); screen(); rect(0, 0, W, H, "rgba(20,24,50,0.6)", { lw: 0 }); zimmer(t, 40, 0); zimmer(t, 560, 1); LBL("JETZT", 280, 320, 80); LBL("FRÜHER", 800, 320, 80, "#e8c890"); if (t > T.aehnelt) { LBL("≈", 540, 760, 160, "#ffe14a"); } });
// --- s8: Möbel wie bei Oma ---
S(T.s8, T.s9, (t) => { klasse(t); screen(); rect(0, 0, W, H, "rgba(20,24,50,0.6)", { lw: 0 }); zimmer(t, 40, 0); zimmer(t, 560, 1, { oma: ramp(t, T.oma - 0.2, T.oma + 0.3) }); if (t > T.moebel) { for (const [x, y] of [[145, 860], [370, 880], [105, 780]]) { ctx.save(); ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 8); ell(x, y, 80, 80, "rgba(0,0,0,0)", { lw: 8, stroke: "#ffe14a" }); ell(x + 520, y, 80, 80, "rgba(0,0,0,0)", { lw: 8, stroke: "#ffe14a" }); ctx.restore(); } } });
// --- s9: Gehirn: kenn ich, findet die Erinnerung nicht ---
S(T.s9, T.s10, (t) => { softBg(t, "#2a3a6a", "#4a2a6a"); gehirn(540, 760, 1, { face: 1, lx: Math.sin(t * 3), t }); if (t > T.kenn) ebub(540, 400, 420, 160, pop(t, T.kenn), 0, 140, () => text("Kenn ich!", 0, 0, 60, { font: "Lilita One", fill: "#2a4ad8" })); if (t > T.findet) { for (let k = 0; k < 3; k++) { rrect(220 + k * 230, 1380, 180, 230, 12, "#fff6d0", { lw: 6 }); text("?", 310 + k * 230, 1500, 100, { font: "Lilita One", fill: "#e8303a" }); } emoji("🔍", 540 + Math.sin(t * 3) * 260, 1440, 120); } });
// --- s10: nur das komische Gefühl ---
S(T.s10, T.s11, (t) => { klasse(t); view(0, -560, 1.25); echo(t, (dx) => PICp(t, dx, { look: [Math.sin(t * 2) * 0.5, 0], smile: -0.3, pose: (c) => { c.browUp = 1; c.eyeS = 0.2; } }), 0.3); screen(); if (t > T.gefuehl) { emoji("😵‍💫", 860, 560, 120, pop(t, T.gefuehl)); spiral(220, 600, 90, t, "#9a6aef"); } });
// --- s11: im Labor ausgelöst ---
S(T.s11, T.s12, (t) => { labor108(t); });
// --- s12: Fehler-Check ---
S(T.s12, T.s13, (t) => { softBg(t, "#1a3a4a", "#2a5a6a"); gehirn(540, 760, 1, { face: 0.5, t }); if (t > T.check) { rrect(300, 1340, 480, 300, 24, "#ffffff", { lw: 7 }); for (let k = 0; k < 3; k++) { rect(340, 1380 + k * 85, 50, 50, "#ffffff", { lw: 5 }); if (t > T.check + 0.3 + k * 0.3) emoji("✅", 365, 1405 + k * 85, 50); rect(420, 1398 + k * 85, 300, 14, "#9ab0c8", { lw: 0 }); } LBL("FEHLER-CHECK", 540, 400, 100, "#7ae8ff"); } });
// --- s13: vorderer Teil prüft ---
S(T.s13, T.s14, (t) => { softBg(t, "#1a3a4a", "#2a5a6a"); gehirn(540, 760, 1, { front: ramp(t, T.vordere - 0.2, T.vordere + 0.4), t }); if (t > T.vordere) { emoji("👇", 370, 470, 80); LBL("vorne", 370, 380, 70, "#7ae8ff"); } if (t > T.stimmen) for (let k = 0; k < 4; k++) { const f = (t * 0.5 + k / 4) % 1; ctx.save(); ctx.globalAlpha = Math.sin(f * Math.PI); rrect(1000 - f * 800, 1450, 140, 180, 12, "#fff6d0", { lw: 6 }); emoji("✅", 1070 - f * 800, 1540, 60); ctx.restore(); } });
// --- s14: Alarm = Déjà-vu ---
S(T.s14, T.s15, (t) => { softBg(t, "#3a1a2a", "#6a2a3a"); const al = t > T.alarm; gehirn(540, 760, 1, { front: 1, alarm: al, t, face: al ? -1 : 0.3 }); if (al) { emoji("🚨", 540, 380, 140 + 10 * Math.sin(t * 12)); ctx.save(); ctx.globalAlpha = 0.2 * (0.5 + 0.5 * Math.sin(t * 12)); ctx.fillStyle = "#ff2030"; ctx.fillRect(0, 0, W, H); ctx.restore(); } if (t > T.spuerst) LBL("= DÉJÀ-VU", 540, 1500, 110, "#ffe14a"); });
// --- s15: Zeichen, dass der Check funktioniert ---
S(T.s15, T.s16, (t) => { softBg(t, "#1a4a3a", "#2a6a4a"); gehirn(540, 760, 1, { face: 1, t, front: 0.4 }); if (t > T.s15 + 0.5) stamp("KEIN FEHLER", 540, 380, pop(t, T.s15 + 0.5), "#2ac85a"); if (t > T.funktioniert) { emoji("👍", 860, 1100, 130, pop(t, T.funktioniert)); emoji("🧠", 220, 1100, 110, pop(t, T.funktioniert + 0.2)); } });
// --- s16: müde/gestresst -> häufiger ---
S(T.s16, T.s17, (t) => { klasse(t, { night: 1 }); view(0, -560, 1); PICp(t, -40, { look: [0, 0.5], smile: -0.6, pose: (c) => { c.eyeS = 0.7; c.tilt = 0.15; c.sweat = t > T.muede ? 1 : 0; } }); screen(); if (t > T.muede) { emoji("😴", 220, 600, 110, pop(t, T.muede)); emoji("😰", 860, 600, 110, pop(t, T.muede + 0.4)); } if (t > T.haeufiger) LBL("häufiger ⬆️", 540, 420, 100, "#ffe14a"); });
// --- s17: nach ein paar Sekunden vorbei ---
S(T.s17, T.s18, (t) => { klasse(t); view(0, -560, 1); const f = ramp(t, T.sekunden - 0.3, T.s18 - 0.2); echo(t, (dx) => PICp(t, dx, { look: [0, 0.1], smile: lerp(-0.3, 0.7, f), pose: (c) => { c.browUp = 1 - f; } }), 0.35 * (1 - f)); screen(); const r = 120; rrect(720, 420, 2 * r + 40, 2 * r + 40, r + 20, "#ffffff", { lw: 8 }); ctx.save(); ctx.beginPath(); ctx.moveTo(860, 560); ctx.arc(860, 560, r, -Math.PI / 2, -Math.PI / 2 + f * 2 * Math.PI); ctx.closePath(); ctx.fillStyle = "#7ae8ff"; ctx.fill(); ctx.restore(); text("ein paar s", 860, 560, 44, { font: "Lilita One", fill: "#2a2a2a" }); if (f > 0.95) emoji("✨", 300, 560, 110, pop(t, T.s18 - 0.3)); });
// --- s18: Piç – Note Sechs wie letztes Mal ---
S(T.s18, T.s19, (t) => { klasse(t); view(0, -560, 1); LEHp(t, -320, { turn: 0.5, look: [0.8, 0], smile: -0.3 }); echo(t, (dx) => PICp(t, -20 + dx, { turn: 0.2, look: [0.5, -0.3], smile: -0.9, pose: (c) => { c.browUp = 1; c.open = 0.4; } }), t > T.letztes ? 0.35 : 0); screen(); if (t > T.sechs) { testBlatt(860, 600, 1.1, "6", 0.1); } if (t > T.letztes) { ctx.save(); ctx.globalAlpha = 0.4; testBlatt(920, 560, 1.1, "6", 0.25); ctx.restore(); emoji("🔁", 300, 560, 110, pop(t, T.letztes)); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { klasse(t); view(0, -560, 1); PICp(t, 0, { smile: 1, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); });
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
