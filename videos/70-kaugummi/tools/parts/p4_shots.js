// ===== Shots Video 70: Was passiert, wenn du einen Kaugummi schluckst? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const chew = (t) => 0.3 + 0.3 * Math.abs(Math.sin(t * 7));
const park = (t, x, y, z) => { view(x, y, z); bgPark(); };
const friend = (t, x, o = {}) => { const c = pose({ x, y: 0, s: 1, turn: -0.35, blinkSeed: 12, look: [-0.5, 0], smile: o.smile ?? 0.8, teeth: 1, mo: o.mo || 0 }); idle(c, t, 12); if (o.pose) o.pose(c); drawChar(c, CAST.tim); };

// --- s0 Hook: Kaugummi im Magen (Röntgen), "7 JAHRE?!" ---
S(0, T.s1, (t) => { xray(t, { hi: "magen", acid: 1 }); gum(640, 990, 1.3, t, { scared: 1, glow: 1 }); comic("7 JAHRE?!", 540, 1450, 110, -0.05, pop(t, 0.3), "#ff7ab8"); SHAKE = 0.1; });
// --- s1: kauen, lachen, zack – weg ---
S(T.s1, T.s2, (t) => { const gulp = T.s1 + (T.s2 - T.s1) * 0.62; head(t, [[T.s1, 0, -480, 0.95], [gulp, -150, -560, 1.35], [T.s2, -150, -560, 1.5]]); bgPark();
  friend(t, 260, { mo: t < gulp ? 0.5 + 0.4 * Math.sin(t * 12) : 0.2, pose: (c) => { c.armL = { a: -1.6, b: -0.8, h: "point" }; } });
  const laugh = t > gulp - 0.8; kid(t, -150, 0, 1, { mo: laugh ? 0.9 : chew(t), smile: laugh ? 1 : 0.4, teeth: laugh ? 1 : 0, open: t > gulp && t < gulp + 0.6 ? 1.5 : 1, look: [0.5, 0] });
  if (t < gulp) { screen(); } else { screen(); comic("ZACK! 😳", 540, 700, 110, -0.06, pop(t, gulp), "#ff7ab8"); SHAKE = flash(t, gulp, 0.4, 0.6); } });
// --- s2: Mythos 7 Jahre ---
S(T.s2, T.s3, (t) => { head(t, [[T.s2, -150, -560, 1.3], [T.s3, -150, -600, 1.6]]); bgPark(); kid(t, -150, 0, 1, { brow: 0.8, browUp: 1, open: 1.4, sweat: 1, smile: -0.6, look: [0.2, -0.4] });
  screen(); thought(560, 650, 560, 300, "", 10, pop(t, T.s2 + 0.3)); const a = pop(t, T.s2 + 0.5); if (a > 0) { ctx.save(); ctx.translate(560, 640); ctx.scale(a, a); rrect(-120, -110, 240, 220, 20, "#ffffff", { lw: 6 }); rect(-120, -110, 240, 60, "#e3262b", { lw: 6 }); text("7 JAHRE", 0, 30, 54, { font: "Nunito", weight: "900", fill: "#1a0f10" }); ctx.restore(); } });
// --- s3: Röntgenblick ---
S(T.s3, T.s4, (t) => { const u = ramp(t, T.s3 + 0.2, T.s4 - 0.2); if (u < 0.5) { view(-150, -480, 1.0); bgPark(); kid(t, -150, 0, 1, { smile: 0.2 }); screen(); const y = u * 2 * H; ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = "#7fe8ff"; ctx.fillRect(0, y - 20, W, 40); ctx.restore(); }
  else xray(t, { scan: (u - 0.5) * 2 }); screen(); comic("🩻 RÖNTGENBLICK", 540, 1500, 90, -0.04, pop(t, T.s3 + 0.4), "#7fe8ff"); });
// --- s4: Speiseröhre – Muskelwelle ---
S(T.s4, T.s5, (t) => { const u = eio(ramp(t, T.s4 + 0.3, T.s5)); const p = lerp(U.mund, U.magen * 0.92, u); const [x, y] = gumAt(p); xray(t, { hi: "roehre", wave: y - 40 }); gumOnPath(t, p, 1.2);
  comic("SPEISERÖHRE", 540, 640, 60, 0.04, pop(t, T.s4 + 0.3), "#ffe14a"); if (t > T.s4 + 1.8) comic("〰️ MUSKELWELLE", 540, 1520, 70, -0.03, pop(t, T.s4 + 1.8), "#7fe8ff"); });
// --- s5: Magen + Säure ---
S(T.s5, T.s6, (t) => { xray(t, { hi: "magen", acid: t > T.s5 + 1 }); const d = clamp((t - T.s5) / 0.5); const [x, y] = gumAt(lerp(U.magen * 0.92, U.magen, d)); gum(x, y + (d >= 1 ? Math.sin(t * 4) * 10 : 0), 0.7, t, { glow: 1, scared: t > T.s5 + 1 });
  if (d >= 1 && t < T.s5 + 0.9) comic("PLATSCH!", 640, 760, 90, 0.08, pop(t, T.s5 + 0.5), "#7fe8ff"); if (t > T.s5 + 1) comic("🧪 MAGENSÄURE", 540, 1520, 80, -0.03, pop(t, T.s5 + 1), "#9aff7a");
  if (t > T.s6 - 1.3) { emoji("🥩", 860, 640, 100, 1 - ramp(t, T.s6 - 0.9, T.s6 - 0.1)); } });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { xray(t, { hi: "magen" }); gum(640, 990, 1.2, t, { glow: 1 }); GRAY = 1 - ramp(t, T.weiter - 0.2, T.weiter + 0.1); aboCard(t, T.s6); WHITE = flash(t, T.s6, 0.3, 0.9) + flash(t, T.weiter, 0.3, 0.8); });
// --- s7: Zucker + Geschmack weg, Masse bleibt ---
S(T.s7, T.s8, (t) => { xray(t, { hi: "magen", acid: 1 }); const p = ramp(t, T.s7, T.s7 + 2.5); gum(640, 990, 1.4, t, { glow: 1, pale: p > 0.6 });
  [["🍬", -1, 0], ["🍓", 1, 0.4], ["✨", 0, 0.8]].forEach(([e, d, k]) => { const u = clamp(p * 1.4 - k * 0.5); if (u > 0 && u < 1) emoji(e, 640 + d * 160 * u, 990 - 220 * u, 90 * (1 - u * 0.5), 1 - u); });
  if (t > T.s7 + 0.8) comic("ZUCKER ✔  GESCHMACK ✔", 540, 640, 62, -0.03, pop(t, T.s7 + 0.8), "#9aff7a"); if (t > T.keine) comic("KAUMASSE ❌", 540, 1520, 90, 0.03, pop(t, T.keine), "#ff5a5a"); });
// --- s8: wie Gummi – unverdaulich ---
S(T.s8, T.s9, (t) => { screen(); ctx.fillStyle = XR.bg; ctx.fillRect(0, 0, W, H); const st = 1 + 0.9 * Math.abs(Math.sin((t - T.s8) * 3));
  gum(540, 900, 2.4, t, { sx: st, sy: 1 / Math.sqrt(st), glow: 1 }); emoji("🛞", 860, 1350, 130, pop(t, T.gummi)); if (t > T.gummi) comic("WIE GUMMI", 540, 560, 100, -0.04, pop(t, T.gummi), "#ff7ab8");
  if (t > T.unverd) comic("UNVERDAULICH", 540, 1560, 84, 0.03, pop(t, T.unverd), "#ffe14a"); });
// --- s9: für immer? NEIN ---
S(T.s9, T.s10, (t) => { if (t < T.nein) { screen(); ctx.fillStyle = "#1a2a3a"; ctx.fillRect(0, 0, W, H); const k = Math.floor((t - T.s9) * 6); ctx.save(); ctx.translate(540, 900); rrect(-240, -220, 480, 440, 30, "#ffffff", { lw: 8 }); rect(-240, -220, 480, 110, "#e3262b", { lw: 8 }); text(String(2026 + k), 0, 60, 120, { font: "Nunito", weight: "900", fill: "#1a0f10" }); ctx.restore(); comic("FÜR IMMER?", 540, 1460, 90, -0.03, pop(t, T.s9 + 0.2), "#ffffff"); }
  else { xray(t, { hi: "magen" }); gum(640, 990, 1.2, t, { glow: 1 }); comic("NEIN!", 540, 640, 160, -0.05, pop(t, T.nein), "#4aff9a"); SHAKE = flash(t, T.nein, 0.4, 0.5); } });
// --- s10: Magen knetet + schiebt weiter ---
S(T.s10, T.s11, (t) => { xray(t, { hi: "magen", knead: 1 }); const u = eio(ramp(t, T.s10 + 1.2, T.s11)); gumOnPath(t, lerp(U.magen, U.ausgang, u), 1.2); if (t > T.knetet) comic("KNET! KNET!", 540, 680, 80, 0.05, pop(t, T.knetet), "#ffe14a"); if (t > T.schiebt) comic("➡️ WEITER!", 540, 1520, 84, -0.03, pop(t, T.schiebt), "#7fe8ff"); });
// --- s11: Dünndarm – mehrere Meter, Wollknäuel ---
S(T.s11, T.s12, (t) => { xray(t, { hi: "duenn" }); gumOnPath(t, lerp(U.ausgang, U.duenn, ramp(t, T.s11, T.s11 + 1)), 1.1);
  if (t > T.meter) { comic("📏 MEHRERE METER", 540, 640, 80, -0.03, pop(t, T.meter), "#ffe14a"); } if (t > T.woll) emoji("🧶", 860, 1500, 130, pop(t, T.woll)); });
// --- s12: Muskelwellen – Rutsche ---
S(T.s12, T.s13, (t) => { xray(t, { hi: "duenn" }); const p = lerp(U.duenn, U.dick, eio(ramp(t, T.s12, T.s13))); gumOnPath(t, p, 1.1);
  if (t > T.rutsche) comic("WIIIII! 🛝", 540, 640, 96, -0.05, pop(t, T.rutsche), "#ff7ab8"); });
// --- s13: Dickdarm – Wasser raus, fester ---
S(T.s13, T.s14, (t) => { xray(t, { hi: "dick" }); const p = lerp(U.dick, U.after, eio(ramp(t, T.s13, T.s14))); const [x, y] = gumOnPath(t, p, 1.1);
  if (t > T.wasser) for (let k = 0; k < 5; k++) { const u = ((t - T.wasser) * 1.2 + k / 5) % 1; drop(x + (k - 2) * 50, y - 40 - u * 200, 0.6); }
  if (t > T.wasser) comic("💧 WASSER RAUS", 540, 640, 80, -0.03, pop(t, T.wasser), "#7fe8ff"); if (t > T.fester) comic("FESTER", 540, 1700, 80, 0.03, pop(t, T.fester), "#ffe14a"); });
// --- s14: nach 1–2 Tagen raus ---
S(T.s14, T.s15, (t) => { if (t < T.raus - 0.2) { xray(t, { hi: "dick" }); gumOnPath(t, lerp(U.after, U.raus, eio(ramp(t, T.s14, T.raus))), 1.1); comic("⏰ 1–2 TAGE", 540, 640, 96, -0.04, pop(t, T.tage), "#ffe14a"); }
  else { screen(); ctx.fillStyle = "#dff2f8"; ctx.fillRect(0, 0, W, H); emoji("🚽", 540, 1050, 420); gum(540 + Math.sin(t * 8) * 20, 700 - ramp(t, T.raus, T.raus + 1) * 200, 1.2, t, {}); comic("TSCHÜSS! 👋", 540, 1550, 100, 0.04, pop(t, T.raus), "#3a8ad8"); } });
// --- s15: keine 7 Jahre – wie Mittagessen ---
S(T.s15, T.s16, (t) => { screen(); ctx.fillStyle = "#fff5e8"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, 650); rrect(-300, -120, 600, 240, 30, "#ffffff", { lw: 8 }); text("7 JAHRE", 0, 8, 90, { font: "Nunito", weight: "900", fill: "#1a0f10" }); ctx.restore();
  if (t > T.s15 + 0.4) { const a = pop(t, T.s15 + 0.4); line([[540 - 320 * a, 560], [540 + 320 * a, 740]], { lw: 18, stroke: "#e3262b" }); }
  if (t > T.mittag) { emoji("🍝", 540, 1180, 220, pop(t, T.mittag)); comic("WIE DEIN MITTAGESSEN", 540, 1480, 64, -0.03, pop(t, T.mittag + 0.2), "#3a8ad8"); } });
// --- s16: viele Kaugummis → Stau ---
S(T.s16, T.s17, (t) => { xray(t, { hi: "duenn" }); const n = t > T.viele ? 9 : 1; for (let k = 0; k < n; k++) { const [x, y] = gumAt(U.duenn + 0.04 + k * 0.015); gum(x, y, 0.5, t, { glow: 1, scared: t > T.stau }); }
  if (t > T.viele) comic("GANZ VIELE?", 540, 640, 84, -0.03, pop(t, T.viele), "#ff7ab8"); if (t > T.stau) { comic("🚧 STAU!", 540, 1560, 110, 0.04, pop(t, T.stau), "#ff5a5a"); SHAKE = 0.15; } });
// --- s17: Ärzte – sehr selten ---
S(T.s17, T.s18, (t) => { view(0, -520, 1.05); ctx.fillStyle = "#e4f2f0"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#c8d6d4", 0); rect(-460, -1120, 260, 220, "#ffffff", { lw: 6 }); text("➕", -330, -1010, 120, {});
  const c = pose({ x: 120, y: 0, s: 1.05, turn: -0.3, blinkSeed: 11, look: [-0.4, 0], smile: 0.4 }); idle(c, t, 11); c.armL = { a: -0.6, b: -1.2, h: "point" }; drawChar(c, CAST.arzt);
  screen(); if (t > T.selten) comic("SEHR SELTEN", 540, 680, 96, -0.03, pop(t, T.selten), "#4ac87a"); });
// --- s18: kein Problem – aber nicht angewöhnen ---
S(T.s18, T.s19, (t) => { head(t, [[T.s18, -100, -500, 1.0], [T.s19, -150, -540, 1.25]]); bgPark(); const wag = t > T.gewoehn; kid(t, -150, 0, 1, { mo: chew(t), smile: 0.7, look: [0.2, 0.1], pose: wag ? (c) => { c.armR = { a: 2.4 + 0.25 * Math.sin(t * 14), b: 0.6, h: "point" }; } : thumbs });
  screen(); if (t > T.problem) comic("KEIN PROBLEM 👍", 540, 640, 80, -0.03, pop(t, T.problem), "#4ac87a"); if (t > T.gewoehn) comic("…ABER NICHT ANGEWÖHNEN!", 540, 1560, 60, 0.03, pop(t, T.gewoehn), "#ff7ab8"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); bgPark(); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[640, 990], [450, 900], [450, 850], [540, 900], [540, 700], [640, 990], [640, 990], [640, 990], [540, 900], [540, 900], [620, 1000], [540, 1250], [540, 1300], [540, 1300], [540, 1300], [540, 900], [540, 1250], [540, 900], [450, 900], [450, 900]];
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
