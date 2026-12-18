// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Piç fordert Kumpel heraus ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const tafK = (t, draw) => tafel(t, kueche, draw, (t) => { insel(t); zwiebel(380, 1170, 0.8, { halb: 1 }); zwiebel(560, 1160, 0.7); messer(760, 1215, 0.7, 0); screen(); for (let k = 0; k < 3; k++) emoji(["🥕", "🧄", "🍅"][k], 200 + k * 330, 1600, 90, 1); }, { fill: "#fff8fc" });
S(0, T.s1, (t) => { kueche(t); view(0, -560, 1); P(t, 230, PIC, { seed: 4, turn: -0.5, look: [-0.8, 0], smile: 0.8, teeth: 1, pose: (c) => { c.open = 0.5 + 0.5 * Math.sin(t * 9); c.armL = { a: -1.8, b: -0.4, h: "point" }; } }); P(t, -230, KUMPEL, { seed: 7, turn: 0.5, look: [0.8, 0], smile: 0.2 }); insel(t); zwiebel(380, 1150, 0.8); messer(640, 1215, 0.7, 0);
  ebub(700, 560, 400, 220, pop(t, T.eier - 0.3), -60, 260, () => { emoji("🥚", -110, 0, 90, 1); emoji("🥚", -20, 0, 90, 1); if (t > T.weinen0) { emoji("😭", 100, 0, 100, 1); emoji("🚫", 100, 0, 140, pop(t, T.weinen0)); } }); });
// --- s1: Kumpel schneidet, Tränen ---
S(T.s1, T.s2, (t) => { kueche(t); view(0, -560, 1); const cr = t > T.traenen - 0.3; P(t, -120, KUMPEL, { seed: 7, turn: 0.1, look: [0.2, 0.6], smile: cr ? -0.9 : 0.3, pose: (c) => { c.armR = { a: 0.5, b: 1.3, h: "open" }; if (cr) { c.browUp = 1; c.eyeS = 0.5; } } }); P(t, 300, PIC, { seed: 4, turn: -0.5, look: [-0.8, 0], smile: 1, teeth: 1 }); insel(t);
  const cut = Math.floor((t - T.s1) * 3) % 2; zwiebel(430, 1170, 0.8, { halb: t > T.s1 + 0.6 }); messer(560, 1120 + cut * 50, 0.8, -0.2); screen(); traenen(t, 420, 975, ramp(t, T.traenen - 0.3, T.traenen + 0.3)); if (t > T.traenen) emoji("😂", 860, 600, 100, pop(t, T.traenen + 0.3)); });
// --- s2: Frage – Nahaufnahme weinender Kumpel ---
S(T.s2, T.s3, fq("Warum weint man beim Zwiebelschneiden?", (t) => { kueche(t); view(0, -560, 1.35); P(t, 0, KUMPEL, { seed: 7, smile: -1, look: [0, 0.2], pose: (c) => { c.browUp = 1; c.eyeS = 0.4; c.open = 0.6; } }); screen(); traenen(t, 540, 860, 1); insel(t); zwiebel(540, 1160, 0.9, { halb: 1 }); }, 2));
// --- s3: Zwiebel wehrt sich ---
S(T.s3, T.s4, (t) => { kueche(t); insel(t); screen(); zwiebel(540, 1050 + Math.sin(t * 6) * 6, 2.2, { face: t > T.wehrt - 0.3 }); if (t > T.traurig) { emoji("😢", 860, 560, 100, 1); emoji("❌", 860, 560, 130, pop(t, T.traurig + 0.4)); } if (t > T.wehrt) emoji("🛡️", 220, 620, 120, pop(t, T.wehrt)); });
// --- s4: Zellen mit zwei getrennten Stoffen ---
S(T.s4, T.s5, (t) => tafK(t, () => { zellen(t); if (t > T.stoffe) { emoji("🔵", 330, 1250, 70, pop(t, T.stoffe)); emoji("🟠", 750, 1250, 70, pop(t, T.stoffe + 0.2)); emoji("🔒", 540, 1250, 80, pop(t, T.stoffe + 0.4)); } }));
// --- s5: Messer schneidet Zellen kaputt ---
S(T.s5, T.s6, (t) => tafK(t, () => { const cx = lerp(-100, 540, ramp(t, T.messer5 - 0.4, T.messer5 + 0.6)); zellen(t, ramp(t, T.treffen - 0.3, T.treffen + 0.5), 0, cx); messer(cx, lerp(200, 900, ramp(t, T.messer5 - 0.4, T.messer5 + 0.6)), 1.3, 1.3); }));
// --- s6: Teaser chemische Waffe ---
S(T.s6, T.s7, (t) => { kueche(t); insel(t); screen(); zwiebel(540, 1050, 2.0, { face: 1 }); if (t > T.waffe) emoji("☣️", 540, 700, 150, pop(t, T.waffe)); emoji("👀", 860, 560, 110, pop(t, T.gleich)); });
// --- s7: Stoffe werden zu Gas ---
S(T.s7, T.s8, (t) => tafK(t, () => { zellen(t, 1, ramp(t, T.gas7 - 0.4, T.gas7 + 0.4), 540); if (t > T.gas7) text("GAS!", 540, 280, 110, { font: "Lilita One", fill: "#8a9a1a" }); }));
// --- s8: Gas steigt in die Augen ---
S(T.s8, T.s9, (t) => { kueche(t); view(0, -560, 1); P(t, 0, KUMPEL, { seed: 7, look: [0, 0.6], smile: t > T.augen8 ? -0.8 : 0, pose: (c) => { c.armR = { a: 0.5, b: 1.3, h: "open" }; if (t > T.augen8) { c.eyeS = 0.4; c.browUp = 1; } } }); insel(t); zwiebel(540, 1170, 0.8, { halb: 1 }); screen(); gasW(t, 540, 1140, 540, 960, ramp(t, T.s8, T.steigt)); if (t > T.augen8) emoji("🎯", 860, 600, 100, pop(t, T.augen8)); });
// --- s9: Gas reizt Nerven im Auge ---
S(T.s9, T.s10, (t) => tafK(t, () => { auge(t, { nerv: ramp(t, T.nerven9 - 0.4, T.nerven9 + 0.3) }); gasW(t, 540, 1500, 540, 900, 1); }));
// --- s10: Alarm ---
S(T.s10, T.s11, (t) => tafK(t, () => { auge(t, { nerv: 1, alarm: t > T.alarm - 0.2, rot: ramp(t, T.alarm - 0.3, T.alarm + 0.5) }); gasW(t, 540, 1500, 540, 900, 1); if (t > T.alarm) emoji("🚨", 540, 340, 160, pop(t, T.alarm)); }));
// --- s11: Tränen spülen raus ---
S(T.s11, T.s12, (t) => tafK(t, () => { auge(t, { nerv: 1, rot: 1 - ramp(t, T.traenen11, T.traenen11 + 1.5), trnn: t > T.traenen11 - 0.3 }); gasW(t, 540, 1500, 540, 900, 1 - ramp(t, T.traenen11, T.traenen11 + 1)); if (t > T.traenen11) emoji("🚿", 860, 400, 120, pop(t, T.traenen11)); }));
// --- s12: Schutz vor Tieren in der Erde ---
S(T.s12, T.s13, (t) => { erdreich(t); zwiebel(540, 1100, 1.6); maus(t, lerp(-100, 220, ramp(t, T.s12, T.tiere)), 1320, 1.0); if (t > T.tiere) emoji("🍽️", 260, 1150, 80, pop(t, T.tiere)); });
// --- s13: Gas ins Gesicht ---
S(T.s13, T.s14, (t) => { erdreich(t); zwiebel(540, 1100, 1.6); const b = t > T.beisst; const mx = b ? lerp(320, -200, ramp(t, T.beisst + 0.8, T.beisst + 2)) : lerp(240, 330, ramp(t, T.s13, T.beisst)); maus(t, mx, 1320, 1.0, b && t > T.beisst + 0.8 ? -1 : 1, b); if (b) { gasW(t, 470, 1120, 380, 1250, 1); emoji("💨", 400, 1150, 110, pop(t, T.beisst)); } if (t > T.gesicht13) emoji("😭", 860, 700, 110, pop(t, T.gesicht13)); });
// --- s14: stumpfes Messer = mehr Gas ---
S(T.s14, T.s15, (t) => tafK(t, () => { zellen(t, 1, ramp(t, T.zerquetschst - 0.3, T.zerquetschst + 0.4) * 1.5, 540); zellen; messer(540, lerp(250, 600, 0.5 + 0.5 * Math.sin(t * 6)), 1.3, 1.4, 1); if (t > T.stumpfes) text("STUMPF = SCHLIMM", 540, 1380, 80, { font: "Lilita One", fill: "#e8303a" }); }));
// --- s15: scharfes Messer ---
S(T.s15, T.s16, (t) => tafK(t, () => { zellen(t, 0.15, 0.2, 540); messer(540, lerp(200, 900, (t * 0.7) % 1), 1.3, 1.5); if (t > T.scharfes) { emoji("✨", 760, 300, 110, pop(t, T.scharfes)); text("SCHARF = BESSER", 540, 1380, 80, { font: "Lilita One", fill: "#2ac85a" }); } }));
// --- s16: Kühlschrank ---
S(T.s16, T.s17, (t) => { kueche(t); screen(); kuehlschrank(t, ramp(t, T.kuehlschrank - 0.3, T.kuehlschrank + 0.3)); view(0, -560, 1); P(t, -340, KUMPEL, { seed: 7, turn: 0.4, look: [0.6, 0], smile: 0.5, pose: (c) => { c.armR = { a: 1.4, b: 0.6, h: "open" }; } }); screen(); if (t > T.kuehlschrank) emoji("⏰", 860, 560, 100, pop(t, T.kuehlschrank + 0.3)); if (t > T.kaltes) emoji("❄️", 860, 760, 100, pop(t, T.kaltes)); });
// --- s17: Schwimmbrille ---
S(T.s17, T.s18, (t) => { kueche(t); view(0, -560, 1.35); P(t, 0, KUMPEL, { seed: 7, smile: 0.9, teeth: 1, look: [0, 0.2] }); screen(); if (t > T.schwimmbrille - 0.3) brille(540, lerp(600, 1000, ramp(t, T.schwimmbrille - 0.3, T.schwimmbrille)), 1.4); insel(t); zwiebel(540, 1160, 0.9, { halb: 1 }); if (t > T.schwimmbrille) emoji("😎", 860, 560, 100, pop(t, T.schwimmbrille + 0.3)); });
// --- s18: Piç mit Taucherbrille lacht ---
S(T.s18, T.s19, (t) => { kueche(t); view(0, -560, 1); P(t, -230, KUMPEL, { seed: 7, turn: 0.4, look: [0.8, 0], smile: -0.9, pose: (c) => { c.browUp = 1; c.eyeS = 0.4; } }); P(t, 230, PIC, { seed: 4, turn: -0.3, look: [-0.5, 0], smile: 1, teeth: 1, pose: (c) => { c.open = t > T.gelacht ? 0.6 + 0.4 * Math.sin(t * 14) : 0.2; } }); screen(); traenen(t, 310, 975, 1); brille(770, 990, 0.9); insel(t); zwiebel(380, 1170, 0.8, { halb: 1 }); if (t > T.gelacht) emoji("🤣", 860, 560, 110, pop(t, T.gelacht)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { kueche(t); view(0, -560, 1); P(t, 0, PIC, { seed: 4, smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); brille(540, 990, 0.9); insel(t, 0); });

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
