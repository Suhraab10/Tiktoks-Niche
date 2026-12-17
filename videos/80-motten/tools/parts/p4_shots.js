// ===== Shots Video 78: Warum fliegen Motten ins Licht? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Motten um die Lampe ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.25, 0.7); SHAKE = flash(t, 0.05, 0.4, 0.6); nightBg2(t); bulb(540, 820, 1.4, t); swarm(t, 540, 820, 10, 420, 0.75); comic("WARUM INS LICHT? 💡", 540, 1600, 76, 0.04, pop(t, 0.3), "#ffe14a"); });
// --- s1: Licht an – Motten überall ---
S(T.s1, T.s2, (t) => { const on = t > T.licht1 - 0.1 ? 1 : 0, sc = t > T.ueberall; head(t, [[T.s1, 0, -700, 0.85], [T.s2, 0, -720, 1.05]]); nightRoom(t, on); bulb(0, -1150, 0.8, t, on); if (on) swarm(t, 0, -1150, Math.floor(lerp(0, 10, ramp(t, T.licht1, T.ueberall + 0.3))), 320, 0.45);
  kid(t, -250, 0, 1, { turn: 0.2, look: [0.4, -0.8], smile: sc ? -0.5 : 0.4, browUp: sc ? 1 : 0, open: sc ? 1.3 : 1, mo: sc ? 0.6 : 0 }); screen(); if (sc) comic("MOTTEN ÜBERALL! 😱", 540, 1600, 70, 0.04, pop(t, T.ueberall), "#ffe14a"); WHITE = flash(t, T.licht1 - 0.1, 0.3, 0.4); });
// --- s2: kreisen + knallen dagegen ---
S(T.s2, T.s3, (t) => { nightBg2(t); bulb(540, 800, 1.3, t); swarm(t, 540, 800, 9, 380, 0.7); if (t > T.knallen) { const b = (t - T.knallen) % 0.8; moth(640 + b * 140, 760, 0.7, t, { rot: -1.57 }); if (b < 0.15) { comic("BONK!", 780, 560, 90, 0.1, 1, "#ff7ab8"); SHAKE = 0.15; } }
  comic("STUNDENLANG 🔄", 540, 1600, 84, 0.04, pop(t, T.kreisen), "#ffffff"); });
// --- s3: lieben sie Licht? Nein ---
S(T.s3, T.s4, (t) => { nightBg2(t); bulb(540, 620, 1, t); moth(540, 1500, 1.3, t, {}); emoji("❤️", 780, 1400, 140, pop(t, T.lieben)); comic("LIEBEN SIE LICHT?", 540, 330, 76, -0.04, pop(t, T.lieben), "#ff7ab8");
  if (t > T.stimmt) { emoji("❌", 540, 1000, 500, pop(t, T.stimmt)); SHAKE = flash(t, T.stimmt, 0.3, 0.5); comic("FALSCH!", 540, 1760, 110, 0.04, pop(t, T.stimmt + 0.1), "#ff3a3a"); } });
// --- s4: Mond als Kompass ---
S(T.s4, T.s5, (t) => { nightBg2(t); moonD(820, 380, 110); const x = lerp(-100, 1180, ((t - T.s4) / 3) % 1); moth(x, 1000, 0.8, t, {}); if (t > T.kompass) emoji("🧭", 540, 1560, 180, pop(t, T.kompass), Math.sin(t * 3) * 0.3); comic("MOND = KOMPASS", 540, 700, 78, -0.04, pop(t, T.mond4), "#e8f0ff"); });
// --- s5: Mond bleibt im gleichen Winkel ---
S(T.s5, T.s6, (t) => { nightBg2(t); moonD(900, 300, 90); const u = ramp(t, T.s5, T.s6 - 0.3); for (let k = 0; k < 4; k++) { const f = k / 3; if (f > u + 0.01) continue; const x = 120 + f * 640, y = 1450; ctx.save(); ctx.setLineDash([16, 14]); ctx.globalAlpha = 0.7; line([[x, y], [x + 500, y - 900]], { lw: 5, stroke: "#e8f0ff" }); ctx.restore(); moth(x, y, 0.55, t, { seed: k }); }
  comic("GLEICHER WINKEL 📐", 540, 640, 80, -0.04, pop(t, T.stelle), "#e8f0ff"); if (t > T.perfekt) comic("GERADEAUS ✔", 540, 1720, 90, 0.04, pop(t, T.perfekt), "#7aff9a"); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { nightBg2(t, "#1a0e30", "#3a2060"); moth(540, 850, 1.8, t, {}); emoji("❓", 540, 430, 160, pop(t, T.s6 + 0.2), Math.sin(t * 4) * 0.2); comic("VIEL VERRÜCKTER 🤯", 540, 1500, 66, -0.04, pop(t, T.verrueckt6), "#ff7ab8"); comic("GLEICH 👀", 540, 1650, 84, 0.04, pop(t, T.verrueckt6 + 0.5), "#ffffff"); WHITE = flash(t, T.s6, 0.3, 0.6); });
// --- s7: Spirale um die Lampe ---
S(T.s7, T.s8, (t) => { nightBg2(t); bulb(540, 850, 0.9, t); spiral(t, 540, 850, ramp(t, T.s7, T.s8 - 0.2)); comic("LAMPE = GANZ NAH", 540, 330, 78, -0.04, pop(t, T.lampe7), "#ffe14a"); if (t > T.kreis) comic("IM KREIS 🌀", 540, 1680, 96, 0.04, pop(t, T.kreis), "#ff7ab8"); });
// --- s8: klingt logisch? ---
S(T.s8, T.s9, (t) => { head(t, [[T.s8, 0, -650, 1.0], [T.s9, 0, -650, 1.2]]); nightRoom(t, 1); bulb(250, -1150, 0.8, t); moth(310, -1150 + Math.sin(t * 20) * 6, 0.4, t, { rot: -1.57 }); kid(t, -200, 0, 1, { turn: 0.2, look: [0.6, -0.7], smile: 0.6, brow: 0.3, pose: (c) => { c.armR = { a: 1.25, b: 2.5 }; } }); screen(); comic("LOGISCH? 🤔", 540, 1600, 100, 0.04, pop(t, T.logisch), "#ffffff"); });
// --- s9: Zeitlupe ---
S(T.s9, T.s10, (t) => { screen(); ctx.fillStyle = "#101018"; ctx.fillRect(0, 0, W, H); const off = ((t - T.s9) * 120) % 360; for (let k = -1; k < 5; k++) { const y = 250 + k * 360 + off; rect(140, y, 800, 300, "#22263a", { lw: 8, stroke: "#e8e8e8" }); for (let j = 0; j < 8; j++) { rect(100, y + 20 + j * 36, 24, 20, "#e8e8e8", { lw: 0 }); rect(956, y + 20 + j * 36, 24, 20, "#e8e8e8", { lw: 0 }); } bulb(400, y + 150, 0.35, t, 1, "#fff6c0", 0); moth(620, y + 150, 0.45, t * 0.2, { rot: -1.57 + k * 0.1 }); }
  emoji("📹", 860, 260, 150, 1); comic("ZEITLUPE 🐢", 540, 520, 100, -0.04, pop(t, T.zeitlupe), "#ffe14a"); if (t > T.seltsam) comic("SELTSAM… 👀", 540, 1680, 90, 0.04, pop(t, T.seltsam), "#ffffff"); });
// --- s10: Rücken zur Lampe ---
S(T.s10, T.s11, (t) => { nightBg2(t); const lx = 540, ly = 880; bulb(lx, ly, 0.9, t); for (let k = 0; k < 4; k++) { const a = t * 0.9 + k * Math.PI / 2, x = lx + Math.cos(a) * 360, y = ly + Math.sin(a) * 360; moth(x, y, 0.7, t, { seed: k, rot: toward(x, y, lx, ly), back: ramp(t, T.ruecken, T.ruecken + 0.3) }); }
  comic("RÜCKEN ZUR LAMPE!", 540, 1650, 78, 0.04, pop(t, T.ruecken), "#ffe14a"); });
// --- s11: hell = oben ---
S(T.s11, T.s12, (t) => { daySky(t); moth(540 + Math.sin(t * 1.5) * 200, 900, 0.9, t, { back: ramp(t, T.oben, T.oben + 0.3) }); comic("HELL = OBEN ☀️", 540, 470, 90, -0.04, pop(t, T.hell), "#ffffff"); if (t > T.himmel11) comic("SEIT MILLIONEN JAHREN", 540, 1600, 56, 0.04, pop(t, T.himmel11), "#ffe14a"); });
// --- s12: Rücken hoch, Bauch runter = gerade ---
S(T.s12, T.s13, (t) => { daySky(t); const x = lerp(-150, 1230, ramp(t, T.s12, T.s13)); moth(x, 900, 0.9, t, { back: 1 }); comic("RÜCKEN ⬆️ BAUCH ⬇️", 540, 470, 76, -0.04, pop(t, T.s12 + 0.1), "#ffffff"); if (t > T.gerade) comic("GERADEAUS ✔", 540, 1600, 96, 0.04, pop(t, T.gerade), "#3a8a3a"); });
// --- s13: falscher Himmel – kippt ---
S(T.s13, T.s14, (t) => { nightBg2(t); bulb(300, 900, 0.9, t); const a = t * 1.6, x = 300 + Math.cos(a) * 380, y = 900 + Math.sin(a) * 300; moth(x, y, 0.75, t, { rot: toward(x, y, 300, 900), back: 1 }); comic("FALSCHER HIMMEL 💡", 540, 360, 78, -0.04, pop(t, T.falsch), "#ffe14a"); if (t > T.kippt) comic("KIPPT! 🌀", 700, 1650, 96, 0.06, pop(t, T.kippt), "#ff7ab8"); });
// --- s14: Lampe unten – auf dem Kopf – Absturz ---
S(T.s14, T.s15, (t) => { nightBg2(t); rect(0, 1600, W, 320, "#2a2a3a", { lw: 6 }); bulb(540, 1520, 0.8, t, 1, "#fff6c0", 0); const fall = Math.max(0, t - T.stuerzt), y = 700 + fall * fall * 900; moth(540 + (fall ? 0 : Math.sin(t * 3) * 60), Math.min(y, 1440), 0.8, t, { rot: Math.PI + fall * 8, back: fall ? 0 : 1 });
  comic("AUF DEM KOPF 🙃", 540, 380, 78, -0.04, pop(t, T.kopf), "#ffe14a"); if (t > T.stuerzt) { comic("ABSTURZ! 💥", 540, 1780, 90, 0.04, pop(t, T.stuerzt), "#ff5a5a"); SHAKE = flash(t, T.stuerzt + 0.4, 0.3, 0.4); } });
// --- s15: gefährlich ---
S(T.s15, T.s16, (t) => { nightBg2(t); rect(0, 1500, W, 420, "#2a2a3a", { lw: 6 }); bulb(540, 700, 1, t); swarm(t, 540, 700, 4, 280, 0.5); for (let k = 0; k < 5; k++) moth(200 + k * 170, 1560, 0.4, 0, { rot: Math.PI / 2 + k });
  if (t > T.gefressen - 0.3) { const u = ramp(t, T.gefressen - 0.3, T.gefressen + 0.8); emoji("🦇", lerp(-100, 1180, u), 600 + Math.sin(u * 6) * 100, 200, 1); } comic("GEFÄHRLICH ⚠️", 540, 330, 96, -0.04, pop(t, T.sterben), "#ff5a5a"); });
// --- s16: jede Nacht, überall ---
S(T.s16, T.s17, (t) => { head(t, [[T.s16, -700, -700, 0.5], [T.s17, 700, -650, 0.55]]); streetNight(t); screen(); comic("JEDE NACHT 🌃", 540, 1560, 96, 0.04, pop(t, T.s16 + 0.2), "#ffe14a"); });
// --- s17: Licht aus / warmes Licht ---
S(T.s17, T.s18, (t) => { const off = t > T.aus && t < T.warmes - 0.2, warm = t > T.warmes - 0.2; head(t, [[T.s17, 0, -800, 0.85], [T.s18, 0, -800, 1.0]]); nightRoom(t, off ? 0 : 1); bulb(0, -1150, 0.8, t, off ? 0 : 1, warm ? "#ffc65a" : "#f4f8ff"); if (!off) swarm(t, 0, -1150, warm ? 1 : 8, 300, 0.45);
  screen(); if (!warm) { rrect(700, 520, 160, 240, 20, "#e8e4d8", { lw: 6 }); rrect(750, off ? 650 : 580, 60, 80, 12, "#ffffff", { lw: 5 }); egoArm(1150, 1950, 780, off ? 700 : 630, {}); }
  comic(warm ? "WARMES LICHT ✔" : "LICHT AUS 💡", 540, 1650, 90, 0.04, pop(t, warm ? T.warmes : T.aus), warm ? "#ffc65a" : "#ffffff"); });
// --- s18: nicht dumm ---
S(T.s18, T.s19, (t) => { nightBg2(t); moth(540, 850, 2.2, t, { rot: Math.sin(t * 2) * 0.5 }); for (let k = 0; k < 3; k++) emoji("❓", 540 + Math.cos(t * 2 + k * 2.1) * 320, 520 + Math.sin(t * 2 + k * 2.1) * 120, 90, 1); const q = t > T.oben18; comic(q ? "WO IST OBEN? 🙃" : "NICHT DUMM 🧠", 540, 1650, 90, 0.04, pop(t, q ? T.oben18 : T.dumm), "#ffe14a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -650, 0.95); nightRoom(t, 1); bulb(250, -1150, 0.8, t, 1, "#ffc65a"); swarm(t, 250, -1150, 2, 250, 0.4); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
  const BD = (sh.b - sh.a) / Math.max(1, Math.round((sh.b - sh.a) / 1.8)), bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0, 0, 0], [1.24, -0.035, 70, 0], [1.1, 0.03, 0, -60], [1.34, 0, -70, 20], [1.16, -0.025, 0, 50]][(bk + SHOTS.indexOf(sh)) % 5], bz = FR[0] * (1 + 0.06 * bu), pnx = (bu - 0.5) * FR[2], pny = (bu - 0.5) * FR[3], ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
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
    { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { const tz = ty === 1 ? 1.4 - 0.4 * te : ty === 2 ? 1.45 - 0.45 * te : 1.2 - 0.2 * te, tr = ty === 2 ? (1 - te) * 0.22 * (si % 8 < 4 ? 1 : -1) : 0; main.translate(W / 2, H / 2); main.rotate(tr); main.scale(tz, tz); main.translate(-W / 2, -H / 2); } }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); // Übergang am Shot-Anfang: Wischer / Zoom-Stoß / Dreh / Kran – im Wechsel
  { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { main.save(); main.globalAlpha = 0.3; for (const k of [-2, -1, 1, 2]) { if (ty === 0) main.drawImage(buf, k * 70 * (1 - te), 0); else if (ty === 3) main.drawImage(buf, 0, k * 90 * (1 - te)); else { const z = 1 + k * 0.05 * (1 - te); main.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } } main.restore(); } } main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
