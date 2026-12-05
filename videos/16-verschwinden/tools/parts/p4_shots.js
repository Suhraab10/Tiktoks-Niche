// ===== Shots Video 16: Was passiert, wenn alle Menschen verschwinden? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, RED = 0, WHITE = 0;
const CARS = [[-700, 520, "#c84b3a"], [350, 700, "#3a6ab0"], [1100, 480, "#e0b03a"]];
// Mehrere Einstellungen pro Szene: [ab lt, x, y, z, roll, dx/s, dz/s, shake]
let CUTI = -1, CUTLT = 9;
function cuts(lt, L) { let i = 0; for (let k = 0; k < L.length; k++) if (lt >= L[k][0]) i = k; const c = L[i], u = lt - c[0]; CUTI = i; CUTLT = u; setCam(c[1] + (c[5] || 0) * u, c[2], c[3] * (1 + (c[6] || 0) * u), c[4] || 0, c[7] || 0); applyCam(); }
function chip(str, t0, t) { const p = pop(t, t0, 0.25); if (p <= 0) return; screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(p, p); ctx.rotate(-0.03); const fs = Math.min(76, 1200 / str.length), cw = Math.max(520, str.length * fs * 0.62 + 80); rrect(-cw / 2, -70, cw, 140, 30, "#14080a", { lw: 7 }); text(str, 0, 4, fs, { font: "Nunito", weight: "900", fill: "#ffe14a" }); ctx.restore(); }
function kevin(o) { const c = pose({ x: 0, y: 0, ...o }); drawChar(c, CAST.kevin); return c; }
function room(t, o = {}) {
  bgBedroom({});
  // Vorhänge
  const cl = o.curtain || 0; for (const sd of [-1, 1]) { const w = lerp(60, 230, cl); rect(sd < 0 ? -790 : -340 - w + 30, -1480, w, 640, "#a8483a", { lw: 5, inner: () => { for (let k = 0; k < 5; k++) line([[(sd < 0 ? -790 : -340 - w + 30) + k * w / 5, -1480], [(sd < 0 ? -790 : -340 - w + 30) + k * w / 5, -840]], { lw: 3, stroke: "#7a2a22" }); } }); }
  if (cl > 0.9) flat([[-3000, -3000], [3000, -3000], [3000, 3000], [-3000, 3000]], "#1a1030", 0.35);
  // Schreibtisch + Laptop
  rect(560, -420, 520, 40, "#8a5a3a", { lw: 6 }); rect(600, -380, 30, 380, "#8a5a3a", { lw: 5 }); rect(1010, -380, 30, 380, "#8a5a3a", { lw: 5 });
  laptop(820, -420, 0.55, t, {}); flatEll(820, -560, 160, 90, "#bfe3f5", 0.25);
}
// A: POV – Kevin scrollt, dann kommt die Warnung; kurzer Schnitt: alle Handys der Welt
function povRoom(t) { setCam(250, -900, 1.25, 0.03); applyCam(); ctx.filter = "blur(14px)"; room(t); ctx.filter = "none"; screen(); ctx.fillStyle = "rgba(10,10,20,0.45)"; ctx.fillRect(0, 0, W, H); }
const NOTE = 0.75;
S(0, T.s1, (t, lt) => {
  if (lt < 2.2) { povRoom(t); const sc = lt < NOTE ? lt * 520 : NOTE * 520 + (1 - Math.exp(-(lt - NOTE) * 6)) * 60; povPhone(t, { scroll: sc, t0: NOTE, buzz: lt > NOTE && lt < NOTE + 0.8 ? 1 : 0, thumb: lt < NOTE ? Math.abs(Math.sin(lt * 9)) : 0 }); }
  else { cuts(lt - 2.2, [[0, 0, -300, 1.0, 0.03, 0, -0.08]]); phoneWall(t); }
});
// B: POV – Warnung im Vollbild
S(T.s1, T.s2, (t, lt) => { povRoom(t); RED = 0.15 * (Math.sin(t * 6) * 0.5 + 0.5); povPhone(t, { scroll: NOTE * 520 + 60, full: eout(clamp(lt / 0.35)), buzz: lt < 0.8 ? 1 : 0 }); });
// C: Panik auf der Straße
S(T.s2, T.s3, (t, lt) => { cuts(lt, [[0, -300, -560, 0.62, 0, 150, 0, 1.2], [1.6, 0, -330, 1.5, -0.08, 60, 0.04, 2], [3.2, 0, -1500, 0.38, 0.03, -40, 0.02, 0.5]]); city(t, { cars: CARS }); crowd(t, { run: true }); });
// D: Kevin schaut aufs Handy
S(T.s3, T.s4, (t, lt) => { cuts(lt, [[0, 150, -600, 0.8, 0, -40, 0.03], [1.1, -200, -470, 2.6, 0.05, 0, 0.05]]); room(t); kevin({ x: -200, turn: 0.15, look: [0.2, 0.7], smile: -0.1, browUp: 0.4, armR: { a: 2.6, b: 1.5, h: "fist" }, extra: (R, AL, AR) => rrect(AR.w[0] - 22, AR.w[1] - 80, 44, 76, 10, "#1a1a20", { lw: 4 }) }); });
// E: „dann goone ich ein letztes Mal“
S(T.s4, T.s5, (t, lt) => { cuts(lt, [[0, -175, -530, 4.2, 0, 0, 0.03], [1.0, -180, -380, 2.0, -0.04, 0, 0.06], [2.0, 700, -600, 1.3, 0.04, -30, 0.03]]); room(t); const k = talk("K", t); kevin({ x: -200, turn: 0.35, look: [0.8, 0.1], smile: 0.35, mo: k, brow: 0.7, eyeS: 0.9, open: 0.75 }); if (t > T.s4 + 1.2) comic("…", 60, -1000, 120, 0, 1, "#fff"); });
// F: Tür zu, Vorhänge zu, Respekt
S(T.s5, T.s6, (t, lt) => {
  if (t < T.vorh - 0.1) { setCam(0, -700, 0.85, 0, lt < 0.3 ? 4 : 0); applyCam(); ctx.fillStyle = "#cdbfa8"; ctx.fillRect(-3000, -3000, 6000, 6000); ground("#8a6a50", 0);
    const sl = eout(clamp(lt / 0.25)); rect(-260, -1150, 520, 1150, "#9a6a4a", { lw: 7 }); ctx.save(); ctx.translate(-260 + (1 - sl) * 0, 0); rect(-240, -1130, 480 * (0.2 + 0.8 * sl), 1130, "#b47a52", { lw: 6 }); ctx.restore(); ell(170, -560, 22, 22, "#e0b03a", { lw: 4 });
    if (sl > 0.9) { rrect(-160, -900, 320, 160, 14, "#f4f2ee", { lw: 5 }); text("BITTE NICHT", 0, -850, 44, { font: "Nunito", weight: "900", fill: "#e8323e" }); text("STÖREN", 0, -790, 52, { font: "Nunito", weight: "900", fill: "#e8323e" }); }
  } else if (t < T.resp - 0.1) { setCam(-560, -1150, 1.4); applyCam(); room(t, { curtain: eout(clamp((t - T.vorh) / 0.5)) }); }
  else { setCam(0, -700, 0.85); applyCam(); ctx.fillStyle = "#cdbfa8"; ctx.fillRect(-3000, -3000, 6000, 6000); ground("#8a6a50", 0); rect(-260, -1150, 520, 1150, "#9a6a4a", { lw: 7 }); rect(-240, -1130, 480, 1130, "#b47a52", { lw: 6 }); rrect(-160, -900, 320, 160, 14, "#f4f2ee", { lw: 5 }); text("BITTE NICHT", 0, -850, 44, { font: "Nunito", weight: "900", fill: "#e8323e" }); text("STÖREN", 0, -790, 52, { font: "Nunito", weight: "900", fill: "#e8323e" }); comic("RESPEKT.", 0, -1300, 140, -0.06, pop(t, T.resp), "#ffe14a"); }
});
// G: 3 – 2 – 1 – weg
S(T.s6, T.s7, (t, lt) => {
  const v = t < T.weg ? -1 : clamp((t - T.weg) / 0.9);
  const sh = t > T.weg && t < T.weg + 0.4 ? 3 : 0; if (t < T.zwei) cuts(lt, [[0, 0, -600, 0.6, 0, 0, 0.03]]); else if (t < T.eins) { setCam(-300, -330, 1.6, 0.06); applyCam(); } else if (t < T.weg) { setCam(-11, -310, 3.6, -0.05); applyCam(); } else { setCam(0, -900, 0.48, 0, sh); applyCam(); } city(t, { cars: CARS }); crowd(t, { vanish: v });
  if (t > T.weg) WHITE = 0.85 * (1 - clamp((t - T.weg) / 0.35));
});
// H: leere Erde – die Frage
S(T.s7, T.s8, (t, lt) => { cuts(lt, [[0, -280, 120, 2.4, 0, 40, 0.03], [2.0, 300, 560, 2.2, 0.04, -30, 0.02], [3.2, 0, -1100, 0.45, 0, 0, -0.03]]); city(t, { cars: CARS }); for (let k = 0; k < 9; k++) clothes(-1100 + k * 270 + hash(k, 2, 5) * 80, 80 + (k % 3) * 120, EXTRA[k], 0.8); pigeon(300, 600, 1.5); pigeon(420, 640, 1.3); });
// I: Strom fällt aus
S(T.s8, T.s9, (t, lt) => { cuts(lt, [[0, 0, -1500, 0.42, 0, 0, 0.02], [T.licht - T.s8 - 0.1, -470, -2500, 1.1, 0.05, 0, 0.03], [T.licht - T.s8 + 1.4, 0, -1700, 0.36, -0.03, 0, -0.02]]); city(t, { night: 1, lightsOff: ramp(t, T.licht - 0.2, T.licht + 1.6) * 1.05, cars: CARS }); chip("NACH EIN PAAR STUNDEN", T.s8 + 0.1, t); });
// J: U-Bahn läuft voll
S(T.s9, T.s10, (t, lt) => { cuts(lt, [[0, 0, -500, 0.85, 0, 0, 0.04], [1.6, 200, -350, 2.0, -0.06, -40, 0.03]]); subway(t, eio(clamp((lt - 0.3) / 2.8)) * 0.7); chip("NACH 2 TAGEN", T.s9 + 0.1, t); });
// K: Haustiere jagen
S(T.s10, T.s11, (t, lt) => {
  if (t < T.kleinen) cuts(lt, [[0, -100, -250, 1.0, 0, 120, 0], [1.6, 0, 300, 2.2, 0.06, 150, 0]]); else cuts(t - T.kleinen, [[0, -150, 260, 2.4, -0.04], [1.0, 240, 470, 3.6, 0.05], [1.8, 0, -150, 1.0, 0]]); city(t, { cars: [], cracks: 0.2 });
  if (t < T.kleinen) { dog(-500 + lt * 260, 560, 1.6, "#8a6a4a", { run: true }); pigeon(150 + lt * 300, 520 - Math.max(0, lt - 1) * 300, 2.0); dog(-800 + lt * 200, 720, 1.2, "#e9e2d4", { run: true }); }
  else { dog(-330, 620, 1.9, "#6a5040", { big: true, drool: true }); dog(300, 640, 0.6, "#d9b88a", { flip: true, shake: true, sweat: true }); comic("…", 60, 100, 110, 0, 1, "#fff"); }
  chip("NACH 1 MONAT", T.s10 + 0.1, t);
});
// L: Gras bricht durch
S(T.s11, T.s12, (t, lt) => { RAIN = 1; GREY = 0.35; cuts(lt, [[0, 50, 300, 3.0, 0.03, 30, 0.04], [1.7, 0, -200, 0.9, -0.02, 0, 0.04]]); city(t, { storm: 1, cars: CARS, cracks: eio(clamp(lt / 2.5)), grass: 0.15 * lt / 3 }); { const u = eio(clamp(lt / 1.6)); line([[-120, 260], [0, 300], [40, 360], [160, 330]], { lw: 7, stroke: "#3b2a20" }); for (let q = 0; q < 5; q++) grassTuft(-80 + q * 50, 320 + (q % 2) * 20, 0.5 + 2.2 * u); } chip("NACH 1 JAHR", T.s11 + 0.1, t); });
// M: Bäume + Wildschweine
S(T.s12, T.s13, (t, lt) => { RAIN = 1; GREY = 0.35; cuts(lt, [[0, 0, -1600, 0.4, 0, 0, 0.04], [1.5, 300, -300, 1.0, 0.04, -50, 0.02], [T.wild - T.s12 - 0.2, -400, 500, 1.3, -0.05, 300, 0, 0.8]]); city(t, { storm: 1, cars: CARS, cracks: 1, grass: 0.5, trees: 0.3 + 0.3 * clamp(lt / 3), rust: true, moss: true, vines: 0.2 }); if (t > T.wild - 0.3) { const u = t - T.wild + 0.3; boar(-1300 + u * 600, 760, 2.2, false, t); boar(-1800 + u * 620, 900, 1.5, false, t + 0.3); boar(-2100 + u * 610, 680, 1.3, false, t + 0.6); } chip("NACH 10 JAHREN", T.s12 + 0.1, t); });
// N: Ranken an Hochhäusern, Holzhäuser eingestürzt
S(T.s13, T.s14, (t, lt) => { RAIN = 1; GREY = 0.35;
  const hz = t > T.holz; if (!hz) { const u = clamp(lt / 2.8); setCam(-470 + u * 40, lerp(-700, -2600, eio(u)), 0.95, 0.04); applyCam(); } else cuts(t - T.holz, [[0, 0, -300, 0.9, -0.03, 40, 0.03], [1.0, 0, -1500, 0.4, 0, 0, 0.02]]);
  city(t, { storm: 1, noFront: hz, cracks: 1, grass: 0.8, trees: 0.7, rust: true, moss: true, vines: 0.25 + 0.6 * clamp(lt / 3.5), decay: 0.4, cars: CARS });
  if (hz) for (let k = -4; k <= 4; k++) { ell(k * 460, -20, 220, 120, "#8a7a6a", { lw: 6, alpha: 1 }); for (let q = 0; q < 3; q++) line([[k * 460 - 150 + q * 100, -60], [k * 460 - 80 + q * 100, -200]], { lw: 10, stroke: "#6a5a4a" }); tree(k * 460 + 60, -60, 0.9, "#5f9a42"); }
  chip("NACH 50 JAHREN", T.s13 + 0.1, t);
});
// O: Brücke stürzt ein
S(T.s14, T.s15, (t, lt) => { RAIN = 1; GREY = 0.35; const bs = lt > 1.6 && lt < 2.6 ? 3 : 0; cuts(lt, [[0, -350, -750, 1.0, 0.05, 60, 0.02], [1.3, 0, -700, 0.5, 0, 0, 0.02, bs], [2.6, 0, -300, 1.1, -0.04, 0, 0.03, 1]]); bridge(t, true, clamp((lt - 1.5) / 1.4)); chip("NACH 100 JAHREN", T.s14 + 0.1, t); });
// P: Hochhäuser fallen → Wald
S(T.s15, T.s16, (t, lt) => { RAIN = 1; GREY = 0.35;
  const wald = t > T.wald - 0.1; if (!wald) cuts(lt, [[0, 300, -900, 0.6, -0.12, 0, 0.03, lt > 0.8 ? 2.5 : 0], [1.6, 0, -1600, 0.36, 0, 0, 0, 2.5]]); else cuts(t - T.wald, [[0, 0, -1200, 0.5, 0, 0, -0.04], [1.4, 0, -700, 1.2, 0.03, -60, 0.02]]);
  city(t, { storm: 1, noFront: true, grass: 1, trees: wald ? 1.0 : 0.8, vines: 0.9, decay: 0.8, ruin: wald ? 0.95 : 0.5, fallIdx: wald ? [] : [-1, 1, 3], fall: eio(clamp((lt - 0.6) / 1.6)), rust: true, moss: true });
  if (!wald && lt > 1.2) for (let k = 0; k < 10; k++) ell(-600 + k * 160, -500 - Math.sin(k) * 100, 120 + lt * 40, 90 + lt * 30, "#c8bca8", { lw: 4, alpha: 0.7 });
  if (wald) for (let k = 0; k < 9; k++) tree(-1800 + k * 450, -480, 2.2 + hash(k, 1, 6), "#4f8a3a");
  chip("NACH 300 JAHREN", T.s15 + 0.1, t);
});
// Q: Pyramiden
S(T.s16, T.s17, (t, lt) => { cuts(lt, [[0, 250, -1200, 1.6, 0.04, -40, 0.02], [1.6, -900, -350, 1.0, 0, 120, 0], [3.0, 0, -700, 0.55, 0, 0, -0.03]]); pyramids(t); chip("NACH 10.000 JAHREN", T.s16 + 0.1, t); });
// R: Aliens – Kevins Browserverlauf
S(T.s17, T.ende + 1, (t, lt) => {
  const br = t > T.browser - 0.15;
  if (!br) { cuts(lt, [[0, 0, -1100, 0.45, 0, 0, 0.02], [1.8, 0, -1900, 1.0, 0.05, 0, 0.04]]); city(t, { noFront: true, grass: 1, trees: 1, vines: 1, decay: 0.9, ruin: 0.95, moss: true, rust: true }); for (let k = 0; k < 9; k++) tree(-1800 + k * 450, -480, 2.2 + hash(k, 1, 6), "#4f8a3a"); ufo(lerp(-1400, 0, eout(clamp(lt / 2))), -2000, 1.2, t, lt > 2); }
  else { cuts(t - T.browser + 0.15, [[0, 260, -170, 2.2, -0.04, 0, 0.04], [0.7, -260, -450, 2.6, 0.05, 0, 0.04], [1.6, 0, -500, 0.95, 0, 0, 0.01]]); ctx.fillStyle = "#1c2a1c"; ctx.fillRect(-3000, -3000, 6000, 6000); ground("#4f7a3a", 0); for (let k = 0; k < 5; k++) tree(-900 + k * 450, -50, 1.6, "#3f7a32");
    ctx.save(); ctx.globalCompositeOperation = "lighter"; shape([[-200, -2000], [200, -2000], [700, 200], [-700, 200]], "rgba(160,255,190,0.14)", { lw: 0 }); ctx.restore();
    alien(-260, 120, 1.0, t, { shock: t > T.browser + 0.4 }); laptop(260, 60, 0.9, t, { on: true }); flatEll(260, -110, 260, 160, "#f4f2ee", 0.15);
    comic("???", -260, -900, 120, -0.1, pop(t, T.browser + 0.6) * (t < T.s18 ? 1 : 0), "#7fd35a"); }
});

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0; BLACK = 0; GREY = 0; WHITE = 0; RAIN = 0; FLASH = [T.s12 + 0.15, T.s13 + 2.2, T.s15 + 0.6];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  if (RAIN > 0) rainFX(t, RAIN);
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(255,30,20,0)"); g.addColorStop(1, `rgba(255,30,20,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  timerHUD(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = GREY > 0 ? `grayscale(${GREY})` : "none";
  main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.filter = "none"; main.globalAlpha = 0.45 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
  main.filter = "none";
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
