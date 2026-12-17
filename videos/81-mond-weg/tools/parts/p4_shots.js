// ===== Shots Video 78: Was wäre, wenn der Mond verschwindet? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Mond verschwindet ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.25, 0.7); SHAKE = flash(t, 0.05, 0.4, 0.6) + flash(t, T.verschw, 0.4, 0.5); const g = T.verschw; landscape(t, t > g ? 0.4 : 0, 0); if (t < g) moonD(540, 700, 200); else puff(540, 700, clamp((t - g) / 0.7), 2); comic(t < g ? "🌕" : "MOND WEG?! 😱", 540, 1560, t < g ? 1 : 96, 0.04, t < g ? 0 : pop(t, g), "#ffe14a"); });
// --- s1: Blick aus dem Fenster – gestern / heute ---
S(T.s1, T.s2, (t) => { const y = t < T.nichts - 0.1; landscape(t, y ? 0 : 0.35, y ? 1 : 0); screen(); ctx.fillStyle = "#3a2a22"; ctx.fillRect(0, 0, W, 220); ctx.fillRect(0, 1500, W, 420); ctx.fillRect(0, 0, 120, H); ctx.fillRect(960, 0, 120, H); line([[540, 220], [540, 1500]], { lw: 30, stroke: "#3a2a22" }); line([[120, 860], [960, 860]], { lw: 30, stroke: "#3a2a22" });
  egoArm(150, 2150, 330, 1560, {}); comic(y ? "GESTERN 🌕" : "HEUTE: NICHTS 😳", 540, 1640, 80, 0.04, pop(t, y ? T.gestern : T.nichts), "#ffe14a"); if (y) GRAY = 0.5; });
// --- s2: Erste Folge – dunkel ---
S(T.s2, T.s3, (t) => { landscape(t, eio(ramp(t, T.s2, T.dunkel + 0.3))); screen(); comic("1️⃣ DUNKEL 🌑", 540, 560, 100, -0.04, pop(t, T.erste), "#e8f0ff"); });
// --- s3: Tiere brauchen Mondlicht ---
S(T.s3, T.s4, (t) => { landscape(t, 0.85); screen(); for (const [e, x, y, tt] of [["🦉", 300, 700, T.jagen], ["🦊", 780, 1380, T.verstecken], ["🐢", 300, 1560, T.weg3]]) emoji(e, x, y, 170, pop(t, tt)); comic("BRAUCHEN MONDLICHT", 540, 420, 70, -0.04, pop(t, T.tiere), "#e8f0ff"); });
// --- s4: Korallen bei Vollmond ---
S(T.s4, T.s5, (t) => { reef(t, 1, t > T.eier ? t - T.eier : 0); comic("🪸 KORALLEN", 540, 380, 96, -0.04, pop(t, T.korallen), "#ff9ac8"); if (t > T.eier) comic("VOLLMOND = EIER-PARTY", 540, 1760, 62, 0.04, pop(t, T.eier), "#ffe14a"); });
// --- s5: Termin verpasst ---
S(T.s5, T.s6, (t) => { reef(t, 0, 0); emoji("📅", 540, 800, 260, 1); if (t > T.termin) { emoji("❌", 540, 800, 380, pop(t, T.termin)); SHAKE = flash(t, T.termin, 0.3, 0.4); } comic("TERMIN VERPASST", 540, 380, 84, -0.04, pop(t, T.termin), "#ff5a5a"); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { nightBg2(t, "#05060f", "#1a0c1a"); earthG(540, 900, 280, t, { tilt: Math.sin(t * 3) * 0.35 }); emoji("⚠️", 540, 470, 150, pop(t, T.s6 + 0.2), Math.sin(t * 6) * 0.15); comic("RICHTIG GEFÄHRLICH", 540, 1500, 70, -0.04, pop(t, T.gefaehrlich6), "#ff5a5a"); comic("AM ENDE 👀", 540, 1650, 84, 0.04, pop(t, T.gefaehrlich6 + 0.5), "#ffffff"); WHITE = flash(t, T.s6, 0.3, 0.6); });
// --- s7: Mond zieht am Meer ---
S(T.s7, T.s8, (t) => { nightBg2(t, "#05060f", "#0a0c1a"); const a = t * 0.6 - 0.8, mx = 540 + Math.cos(a) * 400, my = 900 + Math.sin(a) * 400; earthG(540, 900, 220, t, { bulge: ramp(t, T.zieht, T.zieht + 0.5), bdir: a, axis: 0 }); moonD(mx, my, 60); comic("2️⃣ DAS MEER 🌊", 540, 360, 90, -0.04, pop(t, T.meer), "#7ac8ff"); if (t > T.zieht) comic("MOND ZIEHT 🧲", 540, 1650, 90, 0.04, pop(t, T.zieht), "#ffe14a"); });
// --- s8: Ebbe und Flut ---
S(T.s8, T.s9, (t) => { beach(t, 1300 + 150 * Math.sin((t - T.s8) * 2.4)); emoji("🦀", 760, 1350, 90, 1); comic("EBBE & FLUT 🌊", 540, 520, 96, -0.04, pop(t, T.ebbe), "#ffffff"); if (t > T.zweimal) comic("2× AM TAG", 540, 1720, 90, 0.04, pop(t, T.zweimal), "#ffe14a"); });
// --- s9: nur noch die Sonne ---
S(T.s9, T.s10, (t) => { nightBg2(t, "#05060f", "#0a0c1a"); sunG(120, 900, 200, t); earthG(700, 900, 200, t, { bulge: 0.35, bdir: Math.PI, axis: 0 }); comic("NUR NOCH SONNE ☀️", 540, 380, 72, -0.04, pop(t, T.sonne9), "#ffe14a"); if (t > T.schwaecher) comic("VIEL SCHWÄCHER 📉", 540, 1650, 84, 0.04, pop(t, T.schwaecher), "#ff9a5a"); });
// --- s10: ein Drittel ---
S(T.s10, T.s11, (t) => { const amp = lerp(150, 50, eio(ramp(t, T.s10, T.drittel))); beach(t, 1300 + amp * Math.sin((t - T.s10) * 2.4)); comic("NUR NOCH ⅓", 540, 520, 110, -0.04, pop(t, T.drittel), "#ffe14a"); });
// --- s11: Krebse, Muscheln, Würmer ---
S(T.s11, T.s12, (t) => { beach(t, 1500); for (const [e, x, y, tt] of [["🦀", 380, 1560, T.krebse], ["🐚", 620, 1460, T.muscheln], ["🪱", 840, 1360, T.watt]]) emoji(e, x, y, 140, pop(t, tt)); comic("IHR ZUHAUSE 🏠", 540, 520, 84, -0.04, pop(t, T.s11 + 0.2), "#ffffff"); });
// --- s12: nie wieder Sonnenfinsternis ---
S(T.s12, T.s13, (t) => { screen(); const u = ramp(t, T.s12, T.finsternis), d = clamp(1 - Math.abs(u - 0.5) * 2.5); ctx.fillStyle = mixc("#5ab0ff", "#0a0e24", d); ctx.fillRect(0, 0, W, H); sunG(540, 850, 200, t); if (t < T.finsternis) ell(lerp(100, 980, u), 850, 200, 200, "#1a1a24", { lw: 0 }); else emoji("❌", 540, 850, 420, pop(t, T.finsternis));
  comic("3️⃣ SONNENFINSTERNIS", 540, 380, 70, -0.04, pop(t, T.dritte), "#ffe14a"); if (t > T.finsternis) comic("NIE WIEDER!", 540, 1650, 100, 0.04, pop(t, T.finsternis + 0.1), "#ff5a5a"); });
// --- s13: Mond = Gewicht am Kreisel ---
S(T.s13, T.s14, (t) => { nightBg2(t, "#05060f", "#0a0c1a"); if (t < T.kreisel - 0.1) { earthG(540, 900, 240, t, { tilt: 0.4 }); moonD(880, 560, 60); comic("MOND = STABIL ⚖️", 540, 380, 84, -0.04, pop(t, T.stabil), "#7aff9a"); } else { topSpin(540, 950, 1.6, t, 0.03); comic("WIE EIN KREISEL 🌀", 540, 380, 80, -0.04, pop(t, T.kreisel), "#ffe14a"); } });
// --- s14: kippen und wackeln ---
S(T.s14, T.s15, (t) => { nightBg2(t, "#1a0508", "#2a0c10"); const w = lerp(0.15, 0.7, ramp(t, T.s14, T.wackeln)); earthG(540, 950, 260, t, { tilt: 0.4 + Math.sin(t * 4) * w }); comic("KIPPEN & WACKELN", 540, 380, 70, -0.04, pop(t, T.kippen), "#ff5a5a"); SHAKE = 0.05 * w; });
// --- s15: Hitze ↔ Eiszeit ---
S(T.s15, T.s16, (t) => { const hot = t < T.eiszeit - 0.1; screen(); ctx.fillStyle = hot ? "#ff8a3a" : "#bfe6ff"; ctx.fillRect(0, 0, W, H); rect(0, 1400, W, 520, hot ? "#e8b45a" : "#f4fbff", { lw: 6 }); if (hot) { sunG(540, 600, 220, t); emoji("🔥", 300, 1450, 160, 1); emoji("🌵", 800, 1350, 180, 1); } else { for (let k = 0; k < 40; k++) ell((hash(k, 1) * W + t * 60) % W, (hash(k, 2) * 1400 + t * 200) % 1400, 8, 8, "#ffffff", { lw: 2 }); emoji("🥶", 540, 700, 260, 1); emoji("🧊", 300, 1450, 160, 1); }
  comic(hot ? "EXTREME HITZE 🔥" : "EISZEIT ❄️", 540, 380, 84, -0.04, pop(t, hot ? T.hitze : T.eiszeit), hot ? "#ffffff" : "#3a8aff"); WHITE = flash(t, T.eiszeit - 0.1, 0.3, 0.5); });
// --- s16: zum Glück erst in Millionen Jahren ---
S(T.s16, T.s17, (t) => { nightBg2(t); emoji("⏳", 540, 850, 320, 1, Math.sin(t * 2) * 0.2); comic("MILLIONEN JAHRE", 540, 380, 86, -0.04, pop(t, T.millionen), "#ffe14a"); comic("PUH 😮‍💨", 540, 1650, 100, 0.04, pop(t, T.millionen + 0.5), "#ffffff"); });
// --- s17: Mond haut ab – 4 cm pro Jahr ---
S(T.s17, T.s18, (t) => { nightBg2(t, "#05060f", "#0a0c1a"); earthG(200, 900, 150, t, { axis: 0 }); const mx = lerp(720, 860, ramp(t, T.s17, T.s18)); moonD(mx, 900, 60); ctx.save(); ctx.setLineDash([16, 12]); line([[370, 900], [mx - 80, 900]], { lw: 5, stroke: "#e8f0ff" }); ctx.restore(); comic("DER MOND HAUT AB 🏃", 540, 380, 66, -0.04, pop(t, T.haut), "#ffe14a"); if (t > T.vier) comic("+4 CM / JAHR", 540, 1650, 100, 0.04, pop(t, T.vier), "#7ac8ff"); });
// --- s18: keine Sorge ---
S(T.s18, T.s19, (t) => { landscape(t, 0, 1); view(-100, -520, 1.0); kid(t, -150, 0, 1, { turn: 0.2, look: [0.6, -0.6], smile: 1 }); screen(); comic("MILLIARDEN JAHRE 😌", 540, 1650, 80, 0.04, pop(t, T.milliarden), "#ffe14a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { landscape(t, 0, 1); view(-100, -520, 1.0); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
