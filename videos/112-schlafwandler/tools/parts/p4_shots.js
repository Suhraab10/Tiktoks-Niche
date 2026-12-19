// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Kumpel steht vorm Kühlschrank ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const KUMp = (t, x, o = {}) => P(t, x, KUMPEL, { seed: 7, ...o });
const KZ = (t, x, o = {}) => KUMp(t, x, { look: [0, 0], smile: 0, ...o, pose: (c) => { zombie(c); c.eyeS = 0; c.browUp = 0; if (o.pose) o.pose(c); } });
const hell = (t) => softBg(t, "#e8f0ff", "#c8d8f8");
S(0, T.s1, (t) => { nachtKueche(t, 1); view(0, -560, 1); KZ(t, 120, { turn: 0.5 }); PICp(t, -320, { turn: 0.5, look: [0.8, 0], smile: -0.6, pose: (c) => { c.browUp = 1; c.open = 0.5; } }); screen(); if (t > T.kuehlschrank) emoji("😳", 220, 600, 100, pop(t, T.kuehlschrank)); });
// --- s1: wecken? sterben! ---
S(T.s1, T.s2, (t) => { nachtKueche(t, 1); view(0, -560, 1); KZ(t, 120, { turn: 0.5 }); const f = t > T.sterben; PICp(t, -230, { turn: 0.5, look: [0.8, 0], smile: f ? -1 : 0, pose: (c) => { c.armR = f ? { a: 0.4, b: 0.2, h: "open" } : { a: 1.4, b: 0.2, h: "open" }; c.browUp = f; c.open = f ? 0.8 : 0; } }); screen(); if (t > T.wecken1) emoji("👆", 450, 1050, 70); ebub(330, 480, 300, 190, pop(t, T.sterben - 0.2), 0, 210, () => { emoji("💀", 0, 0, 120); }); });
// --- s2: Mythos-Frage ---
S(T.s2, T.s3, fq("Darf man Schlafwandler wirklich nicht wecken?", (t) => { nachtKueche(t, 1); view(0, -560, 1.1); KZ(t, 0, { turn: 0 }); }));
// --- s3: Nein ---
S(T.s3, T.s4, (t) => { nachtKueche(t, 1); view(0, -560, 1); KZ(t, 60); screen(); if (t > T.nein) stamp("NEIN!", 540, 520, pop(t, T.nein), "#2ac85a"); });
// --- s4: verwirrt, woanders aufgewacht ---
S(T.s4, T.s5, (t) => { nachtKueche(t, 1); view(0, -560, 1.2); KUMp(t, 0, { look: [Math.sin(t * 3) * 0.8, 0], smile: -0.6, pose: (c) => { c.browUp = 1; c.open = 0.6; c.armR = { a: 1.0, b: 1.4, h: "open" }; } }); screen(); emoji("🍮", 700, 1180, 70); if (t > T.verwirrt) emoji("😵‍💫", 860, 560, 110, pop(t, T.verwirrt)); if (t > T.woanders) emoji("❓", 220, 560, 120, pop(t, T.woanders)); });
// --- s5: um sich schlagen ---
S(T.s5, T.s6, (t) => { nachtKueche(t, 1); view(0, -560, 1); KUMp(t, 0, { look: [0, 0], smile: -1, pose: (c) => { c.armL = { a: -1.5 - Math.sin(t * 14) * 1.1, b: -0.6, h: "fist" }; c.armR = { a: 1.5 + Math.sin(t * 14 + 1) * 1.1, b: 0.6, h: "fist" }; c.browUp = 1; c.open = 0.8; } }); screen(); if (t > T.schlagen) pow(860, 600, 0.8, pop(t, T.schlagen), "WUSCH!"); if (t > T.vorsichtig) emoji("⚠️", 220, 560, 120, pop(t, T.vorsichtig)); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { nachtKueche(t, 0); emoji("🔑", 380, 900, 140 + 6 * Math.sin(t * 5)); if (t > T.verrueckt6) { emoji("🚗", 720, 900, 160, pop(t, T.verrueckt6)); emoji("❓", 540, 560, 140, pop(t, T.verrueckt6 + 0.2)); } });
// --- s7: Tiefschlaf, erstes Drittel ---
S(T.s7, T.s8, (t) => { hell(t); schlafGraph(t, t > T.drittel); if (t > T.tiefschlaf) LBL("Tiefschlaf", 540, 320, 100, "#7a5aef"); if (t > T.drittel) LBL("1. Drittel der Nacht", 540, 1420, 80, "#2a4ad8"); });
// --- s8: Gehirn halb wach ---
S(T.s8, T.s9, (t) => { hell(t); gehirnHalb(t, ramp(t, T.schlaeft - 0.3, T.schlaeft + 0.3), ramp(t, T.bewegung - 0.3, T.bewegung + 0.3)); if (t > T.schlaeft) LBL("schläft", 300, 460, 70, "#1a2450"); if (t > T.bewegung) LBL("wach", 780, 460, 70, "#c89a0a"); });
// --- s9: laufen, Türen, reden ---
S(T.s9, T.s10, (t) => { zimmerNacht(t); view(0, -560, 1); KZ(t, lerp(-200, 120, ramp(t, T.s9, T.s10)), { pose: (c) => { walkPose(c, t * 0.6); zombie(c); if (t > T.reden) c.open = 0.3 + 0.3 * Math.abs(Math.sin(t * 8)); } }); screen(); if (t > T.tueren) emoji("🚪", 900, 760, 130, pop(t, T.tueren)); if (t > T.reden) ebub(300, 500, 320, 160, pop(t, T.reden), 60, 170, () => text("Mmh… Kekse…", 0, 0, 40, { font: "Lilita One", fill: "#2a2a2a" })); });
// --- s10: Augen offen, sehen nichts ---
S(T.s10, T.s11, (t) => { nachtKueche(t, 1); view(0, -560, 1.7); KZ(t, 0); screen(); if (t > T.augen) { ctx.save(); ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 8); ell(540, 935, 170, 60, "rgba(0,0,0,0)", { lw: 8, stroke: "#ffe14a" }); ctx.restore(); } if (t > T.sehen) emoji("👋", 540 + Math.sin(t * 10) * 120, 700, 130); });
// --- s11: gekocht, geputzt, Auto gefahren ---
S(T.s11, T.s12, (t) => { hell(t); const c = (x, e, l, tt) => { if (t < tt) return; ctx.save(); ctx.globalAlpha = pop(t, tt); emoji(e, x, 760, 180); LBL(l, x, 940, 56, "#2a2a2a"); emoji("💤", x + 80, 640, 60); ctx.restore(); }; c(220, "🍳", "gekocht", T.gekocht); c(540, "🧹", "geputzt", T.geputzt); c(860, "🚗", "Auto!", T.auto); });
// --- s12: weiß von nichts ---
S(T.s12, T.s13, (t) => { view(0, -560, 1); bgBedroom({}); KUMp(t, 0, { look: [Math.sin(t * 2) * 0.6, 0.1], smile: 0.2, pose: (c) => { c.armR = { a: 2.8, b: 1.8, h: "open" }; c.browUp = 1; } }); screen(); if (t > T.morgen) { emoji("☀️", 860, 360, 110, pop(t, T.morgen)); emoji("🤷", 220, 560, 110, pop(t, T.morgen + 0.3)); } });
// --- s13: Kinder vs. Erwachsene ---
S(T.s13, T.s14, (t) => { hell(t); const a = ramp(t, T.kindern - 0.2, T.kindern + 0.6), b = ramp(t, T.erwachsenen - 0.2, T.erwachsenen + 0.6); rect(140, 1420, 800, 8, "#2a2a2a", { lw: 0 }); rrect(220, 1420 - 700 * a, 240, 700 * a, 20, "#7a5aef", { lw: 7 }); rrect(620, 1420 - 180 * b, 240, 180 * b, 20, "#9ab0d8", { lw: 7 }); emoji("🧒", 340, 1500, 90); emoji("🧑", 740, 1500, 90); });
// --- s14: Auslöser ---
S(T.s14, T.s15, (t) => { hell(t); const c = (x, e, l, tt) => { if (t < tt) return; ctx.save(); ctx.globalAlpha = pop(t, tt); emoji(e, x, 760, 170); LBL(l, x, 940, 54, "#2a2a2a"); ctx.restore(); }; c(220, "🥱", "Schlafmangel", T.schlafmangel); c(540, "😰", "Stress", T.stress); c(860, "🤒", "Fieber", T.fieber); });
// --- s15: ruhig zurück ins Bett ---
S(T.s15, T.s16, (t) => { zimmerNacht(t); view(0, -560, 1); const g = ramp(t, T.bett15 - 0.5, T.s16); KZ(t, lerp(200, 40, g), { pose: (c) => { c.armL = { a: -0.5, b: -0.2, h: "open" }; } }); PICp(t, lerp(-60, -220, g), { turn: 0.4, look: [0.7, 0], smile: 0.5, pose: (c) => { c.armR = { a: 1.3, b: 0.2, h: "open" }; } }); screen(); if (t > T.ruhig) ebub(260, 480, 260, 150, pop(t, T.ruhig), 40, 160, () => text("psst…", 0, 0, 52, { font: "Lilita One", fill: "#2a4ad8" })); if (t > T.bett15) emoji("🛏️", 880, 560, 130, pop(t, T.bett15)); });
// --- s16: nicht schütteln, nicht anschreien ---
S(T.s16, T.s17, (t) => { hell(t); if (t > T.schuetteln) { emoji("🫨", 300, 760, 180); emoji("❌", 300, 760, 220, pop(t, T.schuetteln)); } if (t > T.anschreien) { emoji("📢", 780, 760, 180); emoji("❌", 780, 760, 220, pop(t, T.anschreien)); } });
// --- s17: Stolperfallen wegräumen ---
S(T.s17, T.s18, (t) => { zimmerNacht(t); const w = ramp(t, T.stolpern, T.stolpern + 1); for (let k = 0; k < 3; k++) emoji(["🧸", "🛹", "👟"][k], 300 + k * 240 + w * (k - 1) * 600, 1560, 110, 1 - w); if (t > T.stolpern + 1) emoji("✅", 540, 560, 150, pop(t, T.stolpern + 1)); });
// --- s18: Pudding trotzdem weg ---
S(T.s18, T.s19, (t) => { nachtKueche(t, 2); view(0, -560, 1); KUMp(t, 120, { look: [0, 0.1], smile: 0.6, pose: (c) => { c.eyeS = 1; c.tilt = 0.2; } }); PICp(t, -260, { turn: 0.5, look: [0.8, 0], smile: -0.8, pose: (c) => { c.browUp = 1; c.open = 0.6; } }); screen(); ell(660, 1010, 22, 12, "#e8b04a", { lw: 3 }); if (t > T.pudding) { for (let k = 0; k < 5; k++) emoji("🍮", 280 + k * 120, 1600, 70, 0.5); stamp("LEER", 820, 520, pop(t, T.pudding)); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { nachtKueche(t, 0); view(0, -560, 1); PICp(t, 0, { smile: 1, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); });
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
