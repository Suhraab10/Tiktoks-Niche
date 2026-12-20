// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: deine Fingerspitzen ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const ER = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const bg0 = (t) => softBg(t, "#e8f0ff", "#b8c8f0");
S(0, T.s1, (t) => { bg0(t); screen(); fingerTip(t, 540, 760 + 60 * (1 - ramp(t, 0, 1)), 1.15, 3); if (t > T.anderer) emoji("🌍", 860, 380, 120, pop(t, T.anderer)); if (t > T.genauso) LBL("einzigartig", 540, 300, 100, "#3a5ae8"); });
// --- s1: eineiige Zwillinge ---
S(T.s1, T.s2, (t) => { view(0, -560, 0.8); bgRoom({}); P(t, -330, CAST["tim"], { seed: 11, turn: 0.3, look: [0.5, 0], smile: 0.6 }); P(t, 330, CAST["tim"], { seed: 11, turn: -0.3, look: [-0.5, 0], smile: 0.6 }); screen(); if (t > T.zwillinge) { abdruck(t, 260, 500, 0.6, 1); abdruck(t, 820, 500, 0.6, 7, "#a86a4a", 1); emoji("≠", 540, 500, 120); } if (t > T.gene) LBL("gleiche Gene 🧬", 540, 260, 80, "#2a2a2a"); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Warum haben wir überhaupt Fingerabdrücke?", (t) => { bg0(t); screen(); fingerTip(t, 540, 900, 1, 5); emoji("🤔", 860, 1260, 110); }));
// --- s3: zum Greifen? ---
S(T.s3, T.s4, (t) => { bg0(t); screen(); emoji("✊", 540, 800, 300, pop(t, T.s3 + 0.1)); if (t > T.greifen) { LBL("besser greifen?", 540, 380, 96, "#3a5ae8"); emoji("🍎", 800, 640, 120); } });
// --- s4: Test auf Glas ---
S(T.s4, T.s5, (t) => { softBg(t, "#e8f8ff", "#c8e8f8"); screen(); rect(140, 900, 800, 40, "rgba(160,220,255,0.6)", { lw: 6, stroke: "#5ab8f0" }); lupe(540, 760, 260, () => { ctx.fillStyle = SK; ctx.fillRect(280, 500, 520, 400); for (let k = 0; k < 9; k++) ell(320 + k * 55, 905, 22, 18, SK, { lw: 5 }); ctx.fillStyle = "rgba(160,220,255,0.8)"; ctx.fillRect(280, 920, 520, 120); for (let k = 0; k < 9; k++) ell(320 + k * 55, 920, 10, 4, "#e8303a", { lw: 0 }); }); if (t > T.glas) LBL("Glas", 860, 1000, 70, "#3a8ae8"); if (t > T.weniger) zahl("weniger Halt! 😮", 1660, "#e8303a"); });
// --- s5: Teaser ---
S(T.s5, T.s6, (t) => { softBg(t, "#2a1a4a", "#5a2a6a"); screen(); abdruck(t, 540, 800, 1.2 + 0.03 * Math.sin(t * 6), 4, "#ffe14a"); emoji("😎", 860, 420, 120, pop(t, T.cooler)); });
// --- s6: Fühlen ---
S(T.s6, T.s7, (t) => { bg0(t); screen(); fingerTip(t, 540, 760, 1, 3); if (t > T.fuehlen) { emoji("✨", 300, 520, 110, pop(t, T.fuehlen)); LBL("zum Fühlen!", 540, 300, 100, "#3a5ae8"); } });
// --- s7: Rillen vibrieren ---
S(T.s7, T.s8, (t) => { hautSchnitt(t, { slide: 1, vib: t > T.vibrieren }); if (t > T.streichst) emoji("👉", 140 + ((t * 200) % 800), 450, 110); if (t > T.vibrieren) LBL("〰️ Vibration 〰️", 540, 300, 80, "#e8303a"); });
// --- s8: Sensoren ---
S(T.s8, T.s9, (t) => { hautSchnitt(t, { slide: 1, vib: 1, sens: 1 }); if (t > T.sensoren) LBL("Sensoren", 540, 1500, 90, "#ffffff"); if (t > T.haar) zahl("feiner als ein Haar"); });
// --- s9: Wasser ableiten wie Reifen ---
S(T.s9, T.s10, (t) => { softBg(t, "#dfe8f0", "#a8b8c8"); screen(); reifen(t, 540, 760); if (t > T.wasser) for (let k = 0; k < 10; k++) { const u = (t * 1.5 + k / 10) % 1; ell(540 + (k % 2 ? 1 : -1) * (200 + u * 320), 1080 + u * 80, 12, 16, "#5ab8f0", { lw: 3 }); } if (t > T.autoreifens) LBL("wie ein Reifenprofil", 540, 300, 80, "#2a2a2a"); if (t > T.rutschst) zahl("weniger abrutschen 💦"); });
// --- s10: Mutterleib, 10. Woche ---
S(T.s10, T.s11, (t) => { softBg(t, "#ffe8f0", "#ffc8d8"); screen(); bauch(t, 540, 780); if (t > T.mutterleib) LBL("im Bauch", 540, 340, 90, "#e85d9a"); if (t > T.woche) zahl("ab Woche 10"); });
// --- s11: Muster hängt von allem ab ---
S(T.s11, T.s12, (t) => { softBg(t, "#ffe8f0", "#ffc8d8"); screen(); bauch(t, 540, 700); [["🔄", T.lagst], ["🦵", T.bewegt], ["💧", T.fruchtwassers]].forEach(([e, tt], k) => { if (t > tt) emoji(e, 200 + k * 340, 1150, 110, pop(t, tt)); }); if (t > T.einzigartig) stamp("EINZIGARTIG", 540, 1400, pop(t, T.einzigartig), "#2a9a4a"); });
// --- s12: ein Leben lang gleich ---
S(T.s12, T.s13, (t) => { bg0(t); screen(); emoji("👶", 220, 560, 140); emoji("🧑", 540, 560, 140); emoji("👴", 860, 560, 140); for (let k = 0; k < 3; k++) abdruck(t, 220 + k * 320, 900, 0.45, 3); if (t > T.gleich) LBL("immer gleich ✅", 540, 300, 90, "#2a9a4a"); if (t > T.nach) emoji("🩹", 860, 1140, 100, pop(t, T.nach)); });
// --- s13: Koalas ---
S(T.s13, T.s14, (t) => { softBg(t, "#e8f8e0", "#b8e0a8"); screen(); emoji("🐨", 300, 720, 280, pop(t, T.koalas)); if (t > T.aehnlich) { abdruck(t, 780, 600, 0.5, 3); abdruck(t, 780, 1000, 0.5, 4); text("=", 780, 820, 100, { font: "Lilita One", fill: "#2a2a2a" }); } if (t > T.verwechseln) LBL("zum Verwechseln!", 540, 300, 90, "#2a6a1a"); });
// --- s14: ohne Fingerabdrücke an der Grenze ---
S(T.s14, T.s15, (t) => { softBg(t, "#e0e4ea", "#b0b8c4"); screen(); rrect(290, 520, 500, 600, 30, "#3a3e46", { lw: 7 }); rrect(340, 580, 400, 300, 20, t > T.scanner ? "#e8303a" : "#5ab8f0", { lw: 5 }); text(t > T.scanner ? "FEHLER" : "Finger auflegen", 540, 750, t > T.scanner ? 80 : 46, { font: "Lilita One", fill: "#ffffff" }); if (t > T.grenze) emoji("🛂", 540, 1000, 120, pop(t, T.grenze)); if (t > T.ohne) LBL("ganz ohne Abdrücke", 540, 360, 80, "#2a2a2a"); });
// --- s15: Kumpel, Handy der Schwester ---
S(T.s15, T.s16, (t) => { view(0, -560, 1); bgBedroom({}); const auf = t > T.aufgewacht; screen(); if (!auf) { ctx.save(); ctx.fillStyle = "rgba(10,14,40,0.45)"; ctx.fillRect(0, 0, W, H); ctx.restore(); } view(0, -560, 1); P(t, 230, CAST["lisa"], { seed: 12, turn: -0.3, look: [-0.6, 0], smile: auf ? -1 : 0.2, pose: (c) => { c.eyeS = auf ? 1 : 0.05; if (auf) { c.brow = 1; c.armL = { a: -1.5, b: -0.2, h: "point" }; } } }); P(t, -230, KUMPEL, { seed: 7, turn: 0.3, look: [0.5, 0.3], smile: auf ? -1 : 0.8, pose: (c) => { c.armR = { a: 1.2, b: 0.5, h: "open" }; if (auf) c.sweat = 1; } }); screen(); phone(420, 1060, 0.14, () => {}); if (t > T.daumen) emoji("👍", 470, 1090, 60); if (auf) emoji("😡", 860, 520, 120, pop(t, T.aufgewacht)); if (t > T.zimmerverbot) LBL("Zimmerverbot! 🚪", 540, 360, 96 * pop(t, T.zimmerverbot), "#e8303a"); });
// --- s16: Outro ---
S(T.s16, T.ende + 1, (t) => { bg0(t); screen(); fingerTip(t, 540, 760, 1.1, 3); });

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
