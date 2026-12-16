// ===== Shots Video 72: Warum fällst du nachts nicht aus dem Bett? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const nightBg = (t, c1 = "#141c3a", c2 = "#2a2a5a") => { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
// Rollen von oben: x-Versatz + Drehwinkel, wackelt dabei
const roll = (u) => [Math.sin(u * Math.PI) * 0, 0];
// Seitenansicht: schlafendes Kind im Bett, flip = auf die andere Seite gedreht
function bedScene(t, o = {}) { room(t, o); bedSide(0, o); const f = o.flip ?? 1; ctx.save(); ctx.scale(f, 1); sleeper(t, -10, -360, o); ctx.restore(); if (!o.awake) zzz(-330 * f, -520, t, o.zz ?? 1); }
const sensDots = (t, a) => { if (a <= 0) return; const J = [[-200, -390], [-120, -400], [-40, -380], [80, -370], [190, -365], [-150, -330]]; ctx.save(); ctx.globalAlpha = a;
  for (const [k, [x, y]] of J.entries()) { const b = 0.5 + 0.5 * Math.sin(t * 8 + k); ell(x, y, 16 + 8 * b, 16 + 8 * b, "#3ae8ff", { lw: 4, stroke: "#ffffff" }); } ctx.restore(); };
const signals = (t, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; for (const [k, [x, y]] of [[-120, -400], [-40, -380], [80, -370], [190, -365]].entries()) { for (let j = 0; j < 3; j++) { const u = (t * 1.2 + j / 3 + k * 0.2) % 1; ell(lerp(x, -330, u), lerp(y, -420, u), 9, 9, "#ffe14a", { lw: 0 }); } } ctx.restore(); };

// --- s0 Hook: von oben, Kind rollt zur Kante und stoppt ---
S(0, T.s1, (t) => { nightBg(t); const u = ramp(t, 0.2, 1.8), back = ramp(t, 2.6, T.s1); bedTop(540, 1120, t); topKid(540 + 190 * eio(u) - 140 * eio(back), 1200, 0.25 * Math.sin(u * Math.PI) , t);
  comic("🛏️ WARUM NICHT RUNTER?", 540, 570, 70, -0.03, pop(t, 0.3), "#ffe14a"); if (t > 1.8 && t < 2.9) comic("?!", 900, 850, 140, 0.1, pop(t, 1.8), "#ff5a5a"); });
// --- s1: 8 Stunden, dutzende Male gedreht ---
S(T.s1, T.s2, (t) => { head(t, [[T.s1, 0, -600, 0.85], [T.s2, 0, -480, 1.05]]); const k = Math.floor(Math.max(0, t - T.dutz) * 1.6); bedScene(t, { flip: k % 2 ? -1 : 1 });
  screen(); comic("⏰ 8 STUNDEN", 540, 640, 90, -0.04, pop(t, T.acht), "#bfd8ff"); if (t > T.dutz) comic("🔄 DUTZENDE MALE", 540, 1540, 84, 0.03, pop(t, T.dutz), "#ffe14a"); });
// --- s2: sieht nichts, denkt nichts – morgens nie am Boden ---
S(T.s2, T.s3, (t) => { if (t < T.boden - 0.2) { view(-330, -440, 2.0); bedScene(t, { zz: 1 }); screen(); comic("👀 ❌   💭 ❌", 540, 660, 90, -0.03, pop(t, T.nichts), "#ffffff"); }
  else { head(t, [[T.boden, 0, -560, 0.9], [T.s3, 0, -520, 1.0]]); bedScene(t, { day: 1, awake: true, smile: 0.9, zz: 0 }); screen(); comic("☀️ MORGENS: NOCH DRIN ✔", 540, 660, 64, -0.03, pop(t, T.boden), "#3a8a3a"); } });
// --- s3: Bett nicht so breit ---
S(T.s3, T.s4, (t) => { nightBg(t); bedTop(540, 1120, t); topKid(540, 1200, 0, t); comic("WIE GEHT DAS? 🤔", 540, 600, 70, -0.03, pop(t, T.s3 + 0.1), "#ffffff");
  if (t > T.breit - 0.4) { const a = pop(t, T.breit - 0.4); ctx.save(); ctx.globalAlpha = a; line([[300, 1560], [780, 1560]], { lw: 8, stroke: "#ffe14a" }); shape([[300, 1560], [340, 1535], [340, 1585]], "#ffe14a", { lw: 0 }); shape([[780, 1560], [740, 1535], [740, 1585]], "#ffe14a", { lw: 0 }); ctx.restore(); comic("NUR SO BREIT!", 540, 1650, 80, 0.02, a, "#ffe14a"); } });
// --- s4: ein Sinn, von dem kaum jemand weiß; die 5 Sinne ---
S(T.s4, T.s5, (t) => { nightBg(t, "#1a1430", "#3a2a5a"); const E = ["👁️", "👂", "👃", "👅", "✋"], L = ["SEHEN", "HÖREN", "RIECHEN", "SCHMECKEN", "FÜHLEN"];
  E.forEach((e, k) => { const t0 = lerp(T.sehen, T.fuehlen, k / 4), a = pop(t, t0); const x = 540 + (k - 2) * 170; emoji(e, x, 1000, 130, a); if (a > 0) text(L[k], x, 1110, 30, { font: "Nunito", weight: "900", fill: "#ffffff" }); });
  comic("EIN GEHEIMER SINN 🤫", 540, 640, 64, -0.03, pop(t, T.sinn), "#ffe14a"); if (t > T.fuehlen + 0.6) comic("+ NR. 6 ❓", 540, 1420, 120, 0.04, pop(t, T.fuehlen + 0.6), "#3ae8ff"); });
// --- s5: Propriozeption – Körper weiß, wo er ist ---
S(T.s5, T.s6, (t) => { if (t < T.weiss - 0.2) { nightBg(t, "#1a1430", "#3a2a5a"); comic("PROPRIO-", 540, 820, 140, -0.03, pop(t, T.proprio), "#3ae8ff"); comic("ZEPTION", 540, 980, 140, -0.03, pop(t, T.proprio + 0.25), "#3ae8ff"); }
  else { view(-150, -560, 1.25); room(t, { day: 1 }); const k = ramp(t, T.weiss, T.weiss + 1.0); kid(t, -150, 0, 1, { open: 0.08, smile: 0.6, turn: 0, pose: (c) => { c.armR = { a: lerp(0.15, 0.9, k), b: lerp(0.1, 2.6, k), h: "point" }; } });
    screen(); comic("AUGEN ZU – FINGER AUF DIE NASE 👃", 540, 660, 44, -0.03, pop(t, T.weiss), "#ffe14a"); if (t > T.weiss + 1.2) comic("TRIFFT! ✔", 540, 1540, 100, 0.03, pop(t, T.weiss + 1.2), "#3a8a3a"); } });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { head(t, [[T.s6, 0, -560, 0.9], [T.s7, 0, -520, 1.25]]); bedScene(t); screen(); emoji("👶", 540, 440, 170, pop(t, T.teaser), Math.sin(t * 4) * 0.15); comic("KINDER?! 😱", 540, 640, 96, -0.04, pop(t, T.teaser), "#ff7ab8"); comic("GLEICH 👀", 540, 1540, 90, 0.04, pop(t, T.teaser + 0.8), "#ffe14a"); WHITE = flash(t, T.s6, 0.3, 0.6); });
// --- s7: Sensoren in Muskeln + Gelenken melden ans Gehirn ---
S(T.s7, T.s8, (t) => { head(t, [[T.s7, 0, -420, 1.5], [T.s8, -100, -420, 1.7]]); bedScene(t, { blanket: false, zz: 0 }); sensDots(t, ramp(t, T.sensor - 0.2, T.sensor + 0.3)); signals(t, ramp(t, T.melden, T.melden + 0.3));
  screen(); comic("📡 WINZIGE SENSOREN", 540, 660, 80, -0.03, pop(t, T.sensor), "#3ae8ff"); if (t > T.melden) { emoji("🧠", 160, 820, 120, pop(t, T.melden)); comic("„SO LIEGST DU!“", 540, 1540, 84, 0.03, pop(t, T.melden + 0.3), "#ffe14a"); } });
// --- s8: arbeiten auch im Schlaf ---
S(T.s8, T.s9, (t) => { head(t, [[T.s8, 0, -560, 0.95], [T.s9, 0, -480, 1.15]]); bedScene(t, { zz: 1, blanket: false }); sensDots(t, 1); signals(t, 1);
  screen(); comic("DAS BESTE:", 540, 640, 80, -0.03, pop(t, T.beste), "#ffffff"); if (t > T.schlaefst) comic("AUCH IM SCHLAF 💤 ✔", 540, 1540, 80, 0.03, pop(t, T.schlaefst), "#3ae8ff"); });
// --- s9: unsichtbare Karte der Bettkante ---
S(T.s9, T.s10, (t) => { nightBg(t); bedTop(540, 1120, t, { map: ramp(t, T.kante - 0.2, T.kante + 0.8) }); topKid(540, 1200, 0, t); comic("🔬 FORSCHER VERMUTEN…", 540, 570, 64, -0.03, pop(t, T.s9 + 0.1), "#ffffff");
  if (t > T.kante) emoji("🧠", 900, 560, 120, pop(t, T.kante)); if (t > T.karte) comic("🗺️ UNSICHTBARE KARTE", 540, 1660, 74, 0.03, pop(t, T.karte), "#3ae8ff"); });
// --- s10: zu weit gerollt → leiser Alarm → zurück ---
S(T.s10, T.s11, (t) => { nightBg(t); const go = eio(ramp(t, T.rollst, T.alarm)), bk = eio(ramp(t, T.zurueck - 0.3, T.zurueck + 0.8)), al = t > T.alarm && t < T.zurueck + 0.6;
  bedTop(540, 1120, t, { map: 1, alarm: al && Math.sin(t * 18) > 0 }); topKid(540 + 200 * go - 200 * bk, 1200, 0.3 * Math.sin(go * Math.PI) - 0.3 * Math.sin(bk * Math.PI), t);
  if (al) { comic("🚨 KANTE!", 540, 570, 110, -0.04, pop(t, T.alarm), "#ff5a5a"); } else if (t > T.zurueck) comic("ZURÜCK – OHNE AUFZUWACHEN 😴", 540, 570, 54, -0.03, pop(t, T.zurueck), "#3ae8ff"); else comic("ROLL… ROLL…", 540, 570, 74, -0.03, pop(t, T.rollst), "#ffffff"); });
// --- s11: zweiter Trick: Muskeln fast aus ---
S(T.s11, T.s12, (t) => { head(t, [[T.s11, 0, -500, 1.2], [T.s12, 0, -420, 1.4]]); bedScene(t, { blanket: false, zz: 1 }); const a = ramp(t, T.aus - 0.2, T.aus + 0.4);
  if (a > 0) for (const [k, [x, y]] of [[-120, -400], [80, -370], [190, -365], [-40, -380]].entries()) emoji("🔒", x, y - 40, 70, pop(t, T.aus + k * 0.15));
  screen(); comic("TRICK NR. 2", 540, 640, 90, -0.03, pop(t, T.trick), "#ffe14a"); if (t > T.aus) comic("MUSKELN: AUS 🔌", 540, 1540, 90, 0.03, pop(t, T.aus), "#ff7ab8"); });
// --- s12: Traum Fußball – aber kein Tritt ---
S(T.s12, T.s13, (t) => { view(0, -620, 0.95); bedScene(t, { zz: 0 }); screen(); thought(620, 560, 600, 570, "", 10, pop(t, T.traeumst));
  if (t > T.fussball) { ctx.save(); ctx.beginPath(); ctx.ellipse(620, 560, 270, 160, 0, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = "#6ac85a"; ctx.fillRect(300, 570, 640, 360); const u = (t * 1.3) % 1; emoji("⚽", 520 + u * 260, 600 - Math.sin(u * Math.PI) * 120, 80); emoji("🥅", 820, 580, 120); ctx.restore(); }
  if (t > T.treten) comic("ECHTES BEIN: 🔒 BLEIBT LIEGEN", 540, 1540, 58, 0.03, pop(t, T.treten), "#ffe14a"); else comic("IM TRAUM ⚽", 540, 1540, 84, 0.03, pop(t, T.traeumst), "#ffffff"); });
// --- s13: warum fallen Kinder raus? ---
S(T.s13, T.s14, (t) => { view(150, -480, 0.95); room(t, {}); bedSide(0); const f = ramp(t, T.kinder - 0.3, T.kinder + 0.5);
  if (f <= 0) { sleeper(t, 150, -340, { s: 0.7, blanketCol: "#e85a8a" }); } else { const x = 150 + f * 300, y = -340 + f * f * 300; sleeper(t, x, y, { s: 0.7, blanket: false, awake: f > 0.9, browUp: 1, mo: 0.6 }); }
  if (f >= 1) { SHAKE = flash(t, T.kinder + 0.5, 0.4, 0.6); screen(); comic("PLUMPS!", 700, 1080, 100, 0.08, pop(t, T.kinder + 0.5), "#ff7ab8"); }
  screen(); comic("ABER WARUM KINDER? 🤔", 540, 640, 62, -0.03, pop(t, T.s13 + 0.1), "#ffffff"); });
// --- s14: Körpersinn noch im Training, Karte unscharf ---
S(T.s14, T.s15, (t) => { nightBg(t); bedTop(540, 1120, t, { map: 1, blur: 1, w: 400 }); topKid(540 + 60 * Math.sin(t * 1.5), 1200, 0.2 * Math.sin(t), t, { s: 0.7, col: "#e85a8a" });
  comic("🏋️ NOCH IM TRAINING", 540, 570, 74, -0.03, pop(t, T.trainiert - 0.3), "#ffe14a"); if (t > T.schlechter) comic("KARTE UNSCHARF 🌫️", 540, 1660, 80, 0.03, pop(t, T.schlechter), "#ff7ab8"); });
// --- s15: Kinder bewegen sich mehr – einmal im Kreis ---
S(T.s15, T.s16, (t) => { nightBg(t); bedTop(540, 1120, t, { w: 400 }); const r = eio(ramp(t, T.kreis - 0.2, T.s16 - 0.2)) * Math.PI * 2; topKid(540 + 40 * Math.sin(t * 3), 1140, r + (t < T.kreis ? 0.4 * Math.sin(t * 4) : 0), t, { s: 0.7, col: "#e85a8a" });
  comic("VIEL MEHR BEWEGUNG", 540, 570, 64, -0.03, pop(t, T.mehr), "#ffffff"); if (t > T.kreis) comic("🔄 360°!", 540, 1660, 110, 0.03, pop(t, T.kreis), "#ffe14a"); });
// --- s16: Kinderbett mit Gitter ---
S(T.s16, T.s17, (t) => { view(0, -560, 0.9); room(t, {}); const f = ramp(t, T.gitter - 0.6, T.gitter); bedSide(0, {}); sleeper(t, 150 + f * 200, -340, { s: 0.7, blanketCol: "#e85a8a" }); bedSide(0, { rail: 1 });
  screen(); if (t > T.gitter) { comic("BONK! 😄", 760, 1250, 80, 0.08, pop(t, T.gitter), "#ff7ab8"); comic("GITTER ✔", 540, 640, 110, -0.04, pop(t, T.gitter + 0.2), "#3a8a3a"); } });
// --- s17: Erwachsene im fremden Bett im Urlaub ---
S(T.s17, T.s18, (t) => { view(150, -500, 0.9); room(t, { hotel: 1, day: 0.15 }); bedSide(0); const f = ramp(t, T.urlaub - 0.9, T.urlaub - 0.2);
  if (f <= 0) sleeper(t, -10, -360, { cast: CAST.lehrer, blanketCol: "#e8e0c8" }); else { const x = -10 + f * 420, y = -360 + f * f * 310; sleeper(t, x, y, { cast: CAST.lehrer, blanket: false, awake: f > 0.9, browUp: 1, mo: 0.7 }); }
  screen(); comic("🏨 FREMDES BETT", 540, 640, 90, -0.03, pop(t, T.fremd), "#ffe14a"); if (f >= 1) { comic("PLUMPS!", 760, 1080, 100, 0.08, pop(t, T.urlaub - 0.2), "#ff7ab8"); SHAKE = flash(t, T.urlaub - 0.2, 0.4, 0.6); } });
// --- s18: Gehirn kennt die Karte noch nicht ---
S(T.s18, T.s19, (t) => { nightBg(t, "#1a1430", "#3a2a5a"); emoji("🧠", 540, 760, 240, pop(t, T.s18)); thought(540, 1250, 520, 570, "", 10, pop(t, T.kennt - 0.3));
  if (t > T.kennt) { emoji("🗺️", 480, 1250, 150, pop(t, T.kennt)); comic("❓", 650, 1230, 140, 0.1, pop(t, T.kennt + 0.3), "#ff5a5a"); } comic("NEUES BETT = KEINE KARTE", 540, 480, 64, -0.03, pop(t, T.s18 + 0.2), "#ffe14a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -520, 1.0); room(t, { day: 1 }); bedSide(300); kid(t, -300, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[540, 1050], [540, 900], [540, 900], [540, 1050], [540, 1000], [540, 900], [540, 900], [540, 900], [540, 900], [540, 1050], [540, 1050], [540, 900], [540, 900], [540, 900], [540, 1050], [540, 1050], [540, 900], [540, 900], [540, 900], [450, 900]];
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
  WHITE = Math.max(WHITE, flash(t, 0, 0.25, 0.7)); SHAKE = Math.max(SHAKE, flash(t, 0.05, 0.4, 0.6)); // Hook-Punch
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 570, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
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
