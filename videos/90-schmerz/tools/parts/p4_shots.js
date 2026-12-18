// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Diskussion – er behauptet ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.2, 0.5); room2(t); person(t, -230, PIC, { turn: 0.45, look: [0.8, 0], smile: 0.4, seed: 3, pose: (c) => { c.mo = t < T.s1 - 0.3 ? 0.2 + 0.5 * Math.abs(Math.sin(t * 11)) : 0.1; c.armR = { a: 0.9 + 0.3 * Math.sin(t * 5), b: 1.4, h: "point" }; } });
  person(t, 230, MAMA, { turn: -0.45, look: [-0.8, 0], smile: 0, seed: 5, pose: (c) => { c.brow = 0.5; c.armR = { a: 0.3, b: 2.2, h: "fist" }; c.armL = { a: -0.3, b: -2.2, h: "fist" }; } });
  screen(); ebub(300, 1560, 360, 220, pop(t, T.eier0), 160, 1760 - 1560 - 260, () => { text("🦶💥", 0, 10, 110, { font: "Noto Color Emoji" }); }); if (t > T.eier0 + 0.6) emoji("😵", 300, 1380, 110, pop(t, T.eier0 + 0.6)); });
// --- s1: sie lacht – dann bring du ein Kind zur Welt ---
S(T.s1, T.s2, (t) => { room2(t); person(t, -230, PIC, { turn: 0.45, look: [0.8, 0], smile: -0.3, seed: 3, pose: (c) => { c.browUp = 1; } });
  person(t, 230, MAMA, { turn: -0.45, look: [-0.8, 0], smile: 1, teeth: 1, seed: 5, pose: (c) => { c.mo = 0.3 + 0.5 * Math.abs(Math.sin(t * 12)); c.armR = { a: 0.8, b: 1.2, h: "point" }; } });
  screen(); if (t > T.lacht) emoji("😂", 780, 520, 120, pop(t, T.lacht)); ebub(780, 1560, 320, 220, pop(t, T.kind1), -100, -220, () => { text("👶", 0, 10, 130, { font: "Noto Color Emoji" }); }); });
// --- s2: Handy-Meme ---
S(T.s2, T.s3, (t) => { room2(t); screen(); egoPhone(t, () => { rrect(-240, -420, 480, 300, 24, "#ffffff", { lw: 4 }); text("🦶💥", -110, -300, 90, { font: "Noto Color Emoji" }); text("👶", 110, -300, 90, { font: "Noto Color Emoji" });
  if (t > T.n9000) { rect(-200, 200 - 520 * ramp(t, T.n9000, T.n9000 + 0.6), 160, 520 * ramp(t, T.n9000, T.n9000 + 0.6), "#e8303a", { lw: 5 }); text("9000", -120, 260, 60, { font: "Nunito", weight: 900, fill: "#e8303a" }); }
  if (t > T.n57) { rect(40, 200 - 30, 160, 30, "#3a8ae8", { lw: 5 }); text("57", 120, 260, 60, { font: "Nunito", weight: 900, fill: "#3a8ae8" }); } }, { y: 1000, s: 1.15 }); });
// --- s3: die Frage ---
S(T.s3, T.s4, (t) => { board(t, () => { text("🦶💥", 290, 860, 200, { font: "Noto Color Emoji" }); text("👶", 790, 860, 220, { font: "Noto Color Emoji" }); text("VS", 540, 860, 100, { font: "Nunito", weight: 900, fill: "#2a2228" }); emoji("❓", 540, 1250, 200, pop(t, T.geburt3), Math.sin(t * 3) * 0.15); }); });
// --- s4: Zahlen erfunden ---
S(T.s4, T.s5, (t) => { room2(t); screen(); egoPhone(t, () => { text("9000", -120, -120, 90, { font: "Nunito", weight: 900, fill: "#e8303a" }); text("57", 120, -120, 90, { font: "Nunito", weight: 900, fill: "#3a8ae8" }); if (t > T.erfunden) { line([[-220, -300], [220, 100]], { lw: 30, stroke: "#e8303a" }); line([[220, -300], [-220, 100]], { lw: 30, stroke: "#e8303a" }); } }, { y: 1000, s: 1.15 }); });
// --- s5: Schmerz nicht messbar ---
S(T.s5, T.s6, (t) => { board(t, () => { meter(540, 1000, 340, 0.5 + 0.5 * Math.sin(t * 9), t); emoji("🤷", 540, 1250, 160, pop(t, T.einheiten)); if (t > T.meme) emoji("🤡", 820, 560, 160, pop(t, T.meme), Math.sin(t * 4) * 0.15); }); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { board(t, () => { emoji("🏆", 540, 820, 300 * (1 + 0.04 * Math.sin(t * 6)), pop(t, T.s6)); emoji("👀", 540, 1260, 150, pop(t, T.gewinnt6)); }); });
// --- s7: Tritt – zusammengeklappt ---
S(T.s7, T.s8, (t) => { room2(t); person(t, 0, PIC, { turn: 0.2, look: [0, 0.6], smile: -1, seed: 3, pose: (c) => { c.lean = 0.35; c.browUp = 1; c.open = 1.4; c.sweat = 1; c.armR = { a: -0.2, b: 0.6, h: "fist" }; c.armL = { a: 0.2, b: -0.6, h: "fist" }; } }); screen();
  for (let k = 0; k < 4; k++) emoji("💫", 540 + Math.cos(t * 4 + k * 1.6) * 160, 520 + Math.sin(t * 4 + k * 1.6) * 50, 70); WHITE = flash(t, T.s7, 0.2, 0.5); SHAKE = flash(t, T.s7, 0.4, 0.6); });
// --- s8: viele Nerven, kein Schutz ---
S(T.s8, T.s9, (t) => { board(t, () => { ell(540, 900, 200, 240, "#ffc8b0", { lw: 8 }); const g = ramp(t, T.nerven, T.nerven + 1.5); for (let k = 0; k < 18 * g; k++) { const a = k / 18 * 6.283, p = [[540, 900]]; for (let s = 1; s <= 4; s++) p.push([540 + Math.cos(a + 0.3 * Math.sin(s + k)) * s * 50, 900 + Math.sin(a + 0.3 * Math.sin(s + k)) * s * 58]); line(p, { lw: 5, stroke: "#e8a81a" }); }
  if (t > T.schutz) { emoji("🛡️", 860, 560, 130, pop(t, T.schutz)); emoji("❌", 860, 560, 170, pop(t, T.schutz + 0.2)); } }); });
// --- s9: entstehen bei den Nieren, wandern runter ---
S(T.s9, T.s10, (t) => { room2(t); person(t, 0, PIC, { turn: 0, smile: 0, seed: 3 }); screen(); ctx.save(); ctx.globalAlpha = 0.9; ell(490, 1170, 30, 42, "#c8506a", { lw: 5 }); ell(590, 1170, 30, 42, "#c8506a", { lw: 5 }); ctx.restore();
  const u = ramp(t, T.unten - 0.6, T.unten + 1.2); for (const dx of [-26, 26]) ell(540 + dx, lerp(1190, 1350, u), 16, 20, "#ffd0c0", { lw: 5 }); if (t > T.nieren) emoji("⬇️", 700, 1200, 90, pop(t, T.nieren)); });
// --- s10: Nerven mit Bauch verbunden – übel ---
S(T.s10, T.s11, (t) => { room2(t); person(t, 0, PIC, { turn: 0, smile: -0.8, seed: 3, pose: (c) => { c.browUp = 1; } }); screen(); const p = [[540, 1340], [590, 1280], [520, 1220], [560, 1160]]; line(p, { lw: 8, stroke: "#e8a81a" }); for (let k = 0; k < 3; k++) { const f = (t * 1.2 + k / 3) % 1; ell(lerp(540, 560, f), lerp(1340, 1160, f), 12, 12, "#ffe14a", { lw: 3 }); }
  if (t > T.uebel) emoji("🤢", 800, 600, 150, pop(t, T.uebel)); });
// --- s11: nach Minuten vorbei ---
S(T.s11, T.s12, (t) => { board(t, () => { const u = ramp(t, T.s11, T.minuten + 0.8); ctx.save(); ctx.translate(540, 880); ell(0, 0, 260, 260, "#ffffff", { lw: 10 }); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 240, -Math.PI / 2, -Math.PI / 2 + u * 6.283); ctx.closePath(); ctx.fillStyle = "#ffb8b8"; ctx.fill(); line([[0, 0], [Math.cos(-1.57 + u * 6.283) * 220, Math.sin(-1.57 + u * 6.283) * 220]], { lw: 10, stroke: "#1a0f10" }); ctx.restore();
  if (u >= 1) emoji("😮‍💨", 540, 1380, 170, pop(t, T.minuten + 0.8)); }); });
// --- s12: Geburt – ganz anders ---
S(T.s12, T.s13, (t) => { screen(); ctx.fillStyle = "#e8f4f8"; ctx.fillRect(0, 0, W, H); view(0, -560, 1.0); hbed(0, -100); lying(t, 60, -290, MAMA, { smile: -0.3, seed: 5, pose: (c) => { c.brow = 0.8; c.mo = 0.5; } }); screen(); ecg(700, 300, 260, t); });
// --- s13: Wehen kommen immer wieder, Stunden ---
S(T.s13, T.s14, (t) => { board(t, () => { const p = []; for (let k = 0; k <= 80; k++) { const x = 80 + k * 11.5, ph = (k / 80 * 5 + t * 0.5) % 1; p.push([x, 1000 - Math.max(0, Math.sin(ph * Math.PI * 2)) ** 3 * 320]); } line([[80, 1000], [1000, 1000]], { lw: 6, stroke: "#2a2228" }); line(p, { lw: 10, stroke: "#e8303a" });
  if (t > T.stunden) { emoji("🕐", 540, 1350, 160, 1, t * 2); text(`${Math.floor(1 + ramp(t, T.stunden, T.s14) * 13)} h`, 540, 1560, 90, { font: "Nunito", weight: 900, fill: "#2a2228" }); } }); });
// --- s14: Skala 8 bis 10 ---
S(T.s14, T.s15, (t) => { board(t, () => { meter(540, 1050, 380, lerp(0.05, 0.9, ramp(t, T.acht - 0.3, T.acht + 1)), t); emoji("😣", 540, 1300, 140, pop(t, T.acht)); }); });
// --- s15: Schmerzmittel, Betäubung ---
S(T.s15, T.s16, (t) => { room2(t); person(t, -120, MAMA, { turn: 0.2, smile: -0.2, seed: 5 }); screen(); for (let k = 0; k < 24; k++) { const a = k * 2.4 + t * 0.7, r = 100 + (k * 37) % 260; ell(420 + Math.cos(a) * r * 0.7, 980 + Math.sin(a) * r * 1.4, 12, 12, "#ffb81a", { lw: 3 }); }
  if (t > T.betaeubung) emoji("💉", 820, 900, 200, pop(t, T.betaeubung), -0.4); });
// --- s16: Blitz vs Marathon ---
S(T.s16, T.s17, (t) => { board(t, () => { line([[80, 1300], [1000, 1300]], { lw: 6, stroke: "#2a2228" }); const a = ramp(t, T.blitz - 0.2, T.blitz + 0.5), b = ramp(t, T.marathon - 0.2, T.marathon + 1.5);
  if (a > 0) line([[120, 1300], [180, 1300], [200, 1300 - 620 * a], [230, 1300], [300, 1300]], { lw: 12, stroke: "#3a8ae8" }); if (a > 0) emoji("⚡", 220, 560, 120, a);
  if (b > 0) { const p = []; for (let k = 0; k <= 40; k++) { const u = k / 40; if (u > b) break; p.push([360 + u * 620, 1300 - 480 * Math.sin(u * Math.PI) * (0.85 + 0.15 * Math.sin(u * 40))]); } line(p, { lw: 12, stroke: "#e8303a" }); emoji("🏃‍♀️", 700, 680, 120, b); } }); });
// --- s17: Geburt gewinnt ---
S(T.s17, T.s18, (t) => { room2(t); person(t, 0, MAMA, { turn: 0, smile: 1, seed: 5, pose: (c) => { c.armR = { a: 2.6, b: 0.3, h: "open" }; } }); screen(); emoji("🏆", 760, 560, 170, pop(t, T.gewinnt17), Math.sin(t * 4) * 0.1); sparkles(760, 560, 180, t, pop(t, T.gewinnt17)); });
// --- s18: verloren – und nochmal ein Tritt ---
S(T.s18, T.s19 + 1.6, (t) => { const K = T.verloren + 0.35, k = ramp(t, K - 0.25, K), hit = t > K; room2(t);
  person(t, hit ? -200 : -230, PIC, { turn: 0.45, look: hit ? [0.2, 0.7] : [0.4, 0.6], smile: -0.9, seed: 3, pose: (c) => { c.lean = hit ? 0.4 * ramp(t, K, K + 0.3) : 0.12; if (hit) { c.browUp = 1; c.open = 1.4; c.sweat = 1; c.armR = { a: -0.2, b: 0.6, h: "fist" }; c.armL = { a: 0.2, b: -0.6, h: "fist" }; } } });
  person(t, lerp(230, 120, k), MAMA, { turn: -0.45, look: [-0.8, 0], smile: 1, teeth: 1, seed: 5, pose: (c) => { c.armR = { a: 2.4, b: 0.5, h: "open" }; if (k > 0 && t < K + 0.5) c.legR = { a: -1.3 * k, b: 0.1 }; } });
  screen(); WHITE = flash(t, K, 0.15, 0.6); SHAKE = flash(t, K, 0.4, 0.8); if (hit) { emoji("💥", 470, 1340, 150, pop(t, K)); for (let j = 0; j < 4; j++) emoji("💫", 400 + Math.cos(t * 4 + j * 1.6) * 110, 860 + Math.sin(t * 4 + j * 1.6) * 35, 60); }
  if (t > T.verloren) emoji("🏳️", 220, 600, 120, pop(t, T.verloren), Math.sin(t * 5) * 0.1); if (hit) emoji("😎", 800, 560, 110, pop(t, K + 0.4)); });
// --- s19: Outro ---
S(T.s19 + 1.6, T.ende + 1, (t) => { room2(t); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
