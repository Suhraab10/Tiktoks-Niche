// ===== Gruppenchat =====
const FR8 = [["Mia", "#ff7a9a"], ["Ben", "#3a8ae8"], ["Tim", "#e89a1a"], ["Lea", "#3aa85a"], ["Jonas", "#9a6aef"], ["Emma", "#e8603a"], ["Paul", "#1aa89a"]];
const LUK = "#7a7a8a";
function softBg(t, top = "#ffd9a8", bot = "#ff9a8a") { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { ctx.save(); ctx.globalAlpha = 0.18; ell(hash(i, 1) * W, (hash(i, 2) * H + t * 20 * (0.5 + hash(i, 3))) % H, 60 + 80 * hash(i, 4), 60 + 80 * hash(i, 4), "#ffffff", { lw: 0 }); ctx.restore(); } }
function ava(x, y, r, col, ch) { ell(x, y, r, r, col, { lw: 4 }); text(ch, x, y + 2, r * 1.1, { font: "Nunito", weight: 900, fill: "#ffffff" }); }
// Handy im Bildschirmraum; draw() zeichnet in lokalen Koordinaten (Display: x -270..270, y -440..500)
function phone(x, y, s, draw, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  rrect(-300, -580, 600, 1160, 80, "#1c1c26", { lw: 9 }); rrect(-272, -548, 544, 1100, 56, o.scr || "#efe7dd", { lw: 0 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-272, -548, 544, 1100, 56); ctx.clip(); if (draw) draw();
  if (o.title !== undefined) { rect(-272, -548, 544, 130, o.bar || "#2f6f5a", { lw: 0 }); text("‹", -235, -470, 60, { font: "Nunito", weight: 900, fill: "#ffffff" }); ava(-165, -470, 38, o.barAva || "#ffb43a", o.barCh || "🎉");
    text(o.title, -110, -490, 36, { font: "Nunito", weight: 900, fill: "#ffffff", align: "left" }); text(o.sub || "", -110, -446, 24, { font: "Nunito", weight: 700, fill: "#d8f0e6", align: "left" }); }
  ctx.restore(); rrect(-70, -540, 140, 30, 15, "#1c1c26", { lw: 0 }); ctx.restore(); }
// Sprechblase im Handy (lokal). a = Einblend-Faktor
function bub(name, col, str, y, a = 1, me = false, size = 34) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = `800 ${size}px Nunito`; { const mw = ctx.measureText(str).width + 50; if (mw > 440) size *= 440 / mw; ctx.font = `800 ${size}px Nunito`; } const w = Math.min(450, ctx.measureText(str).width + 50), h = name ? size * 2.3 : size * 1.6;
  const x = me ? 250 - w : -180; ctx.translate(0, (1 - clamp(a)) * 40);
  if (!me) ava(-225, y + h / 2 - 22, 30, col, name[0]);
  rrect(x, y, w, h, 24, me ? "#d6f7c4" : "#ffffff", { lw: 4 });
  if (name) text(name, x + 25, y + size * 0.6, size * 0.72, { font: "Nunito", weight: 900, fill: col, align: "left" });
  text(str, x + 25, y + h - size * 0.75, size, { font: "Nunito", weight: 800, fill: "#2a2228", align: "left" }); ctx.restore(); }
// Umfrage-Karte: n Stimmen (0..7), lukas = Fragezeichen-Status
function poll(y, n, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); rrect(-240, y, 480, 330, 28, "#ffffff", { lw: 4 });
  text("📊 Samstag zusammen los?", -210, y + 50, 32, { font: "Nunito", weight: 900, fill: "#2a2228", align: "left" });
  rrect(-210, y + 95, 420, 46, 23, "#e6e0da", { lw: 0 }); if (n > 0) rrect(-210, y + 95, 420 * n / 8, 46, 23, "#3ac06a", { lw: 0 });
  text(`✅ ${Math.floor(n)} von 8 haben abgestimmt`, -210, y + 175, 28, { font: "Nunito", weight: 800, fill: "#2a2228", align: "left" });
  for (let k = 0; k < 8; k++) { const ax = -190 + k * 55, ay = y + 260; if (k < 7) { if (k < n) ava(ax, ay, 22, FR8[k][1], FR8[k][0][0]); else ell(ax, ay, 22, 22, "#e6e0da", { lw: 3 }); } else { ava(ax, ay, 22, LUK, "L"); emoji("❓", ax + 4, ay - 42, 40, 1, Math.sin(t * 6) * 0.2); } }
  ctx.restore(); }
// beide Hände halten das Handy (Ego-Perspektive)
function egoPhone(t, draw, o = {}) { screen(); ctx.save(); const by = Math.sin(t * 1.3) * 6; ctx.translate(0, by); phone(540, o.y || 1060, o.s || 1.3, draw, o); egoArm(-60, 2250, 220, 1720, {}); egoArm(1140, 2250, 860, 1720, {}); ctx.restore(); }
// Lukas als Figur
const LUKAS = { ...CAST.tim, top: "#6a6a7a" };
function lukas(t, x, o = {}) { return person(t, x, o.cast || LUKAS, { s: o.s || 1, turn: o.turn ?? 0, look: o.look || [0, 0.1], smile: o.smile ?? 0.4, seed: 9, pose: o.pose, y: o.y }); }
function bedroomN(t, dark = 0.6) { bgBedroom({}); screen(); ctx.fillStyle = `rgba(10,14,40,${dark})`; ctx.fillRect(0, 0, W, H); }
function city(t, sig = 0) { nightBg2(t, "#0a0e24", "#1a2050"); moonD(800, 380, 90); if (sig > 0) { ctx.save(); ctx.globalAlpha = 0.35 * sig; shape([[540, 1900], [380, 520], [700, 520]], "#fff6c0", { lw: 0 }); ctx.restore(); ctx.save(); ctx.globalAlpha = sig; ell(540, 480, 150, 90, "#fff6c0", { lw: 6 }); text("L", 540, 486, 120, { font: "Nunito", weight: 900, fill: "#1a1a24" }); ctx.restore(); }
  for (let i = 0; i < 9; i++) { const x = i * 130 - 40, h = 380 + 320 * hash(i, 5); rect(x, 1920 - h, 120, h, "#141832", { lw: 4, stroke: "#05060f" }); for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) if (hash(i, r, c) > 0.55) rect(x + 18 + c * 34, 1920 - h + 30 + r * 46, 18, 24, "#ffd86a", { lw: 0 }); } }
function lukasMask(c) { c.extra = (R, AL, AR, hx, hy) => { rrect(hx - 82, hy - 42, 164, 46, 22, "#1a1a24", { lw: 4 }); ell(hx - 32, hy - 19, 16, 11, "#ffffff", { lw: 0 }); ell(hx + 32, hy - 19, 16, 11, "#ffffff", { lw: 0 }); }; }
function spiral(x, y, r, t, col = "#7affea") { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2); const p = []; for (let k = 0; k < 120; k++) { const a = k * 0.25, rr = r * k / 120; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); } line(p, { lw: 10, stroke: col }); ctx.restore(); }
function badge(x, y, n, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 70, 56, "#ff3a4a", { lw: 6 }); text(n, 0, 3, 54, { font: "Nunito", weight: 900, fill: "#ffffff" }); ctx.restore(); }
function voiceMsg(y, a, len) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); rrect(-180, y, 360, 80, 24, "#ffffff", { lw: 4 }); text("▶", -145, y + 42, 34, { font: "Nunito", weight: 900, fill: "#3a8ae8" }); for (let k = 0; k < 16; k++) { const hh = 10 + 40 * hash(k, Math.round(y)); rect(-110 + k * 14, y + 40 - hh / 2, 8, hh, "#9ab0c8", { lw: 0 }); } text(len, 140, y + 42, 26, { font: "Nunito", weight: 800, fill: "#7a7a8a" }); ctx.restore(); }
function hud(t) {}
function moonD(x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, r, x, y, r * 2.6); g.addColorStop(0, "rgba(230,240,255,0.5)"); g.addColorStop(1, "rgba(230,240,255,0)"); ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); ell(x, y, r, r, "#f4f2e4", { lw: 6 }); ell(x - r * 0.3, y - r * 0.2, r * 0.2, r * 0.16, "#d8d4c0", { lw: 0 }); ell(x + r * 0.35, y + r * 0.25, r * 0.25, r * 0.18, "#d8d4c0", { lw: 0 }); ctx.restore(); }
function nightBg2(t, top = "#0e1430", bot = "#2a3460") { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 80; i++) { const r = 2 + 3 * hash(i, 3); ctx.save(); ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); ell(hash(i, 1) * W, hash(i, 2) * H * 0.7, r, r, "#fff8e0", { lw: 0 }); ctx.restore(); } }
// ===== Sprachnachricht: Lena =====
const LENA = { ...CAST.lisa, top: "#ff8ab8" };
const MCH = (sub) => ({ title: "Lena 🌸", sub, barAva: "#ff7a9a", barCh: "L", bar: "#2f6f5a" });
function lena(t, x, y, s, talk = 0, o = {}) { return person(t, x, LENA, { s, y, turn: o.turn ?? 0, look: o.look || [0, 0.1], smile: o.smile ?? 0.6, seed: 11, pose: (c) => { if (talk) c.mo = 0.25 + 0.55 * Math.abs(Math.sin(t * 11)); c.armR = { a: 0.9 + 0.3 * Math.sin(t * 3), b: 1.2, h: "open" }; if (o.pose) o.pose(c); } }); }
function words(t, t0, list, col, y0 = 1000) { for (let k = 0; k < list.length; k++) { const a = ((t - t0) * 0.7 + k / list.length) % 1; ctx.save(); ctx.globalAlpha = Math.sin(a * Math.PI); text(list[k], 200 + 680 * hash(k, 5), y0 - a * 600, 44, { font: "Nunito", weight: 900, fill: col }); ctx.restore(); } }
function pow(x, y, s, a = 1, str = "POW!") { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); const p = []; for (let k = 0; k < 24; k++) { const r = k % 2 ? 90 : 150; p.push([Math.cos(k / 24 * Math.PI * 2) * r, Math.sin(k / 24 * Math.PI * 2) * r]); } shape(p, "#ffe14a", { lw: 7 }); text(str, 0, 6, 60, { font: "Nunito", weight: 900, fill: "#e8303a" }); ctx.restore(); }
function stamp(str, x, y, a, col = "#e8303a", rot = -0.2) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(2 - a, 2 - a); rrect(-260, -70, 520, 140, 16, "rgba(0,0,0,0)", { lw: 12, stroke: col }); text(str, 0, 8, 80, { font: "Nunito", weight: 900, fill: col }); ctx.restore(); }
function ebub(x, y, w, h, a, tx, ty, draw) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.scale(0.6 + 0.4 * clamp(a), 0.6 + 0.4 * clamp(a)); shape([[-30, h / 2 - 10], [30, h / 2 - 10], [tx, ty]], "#ffffff", { lw: 6 }); rrect(-w / 2, -h / 2, w, h, 40, "#ffffff", { lw: 6 }); draw(); ctx.restore(); }
function room2(t) { view(0, -560, 1.0); bgRoom({}); }
function meter(x, y, r, v, t) { ctx.save(); ctx.translate(x, y); for (let k = 0; k < 10; k++) { const a = Math.PI + k / 10 * Math.PI; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a, a + Math.PI / 10); ctx.closePath(); ctx.fillStyle = `hsl(${120 - k * 12},75%,55%)`; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#1a0f10"; ctx.stroke(); text(String(k + 1), Math.cos(a + 0.16) * r * 0.8, Math.sin(a + 0.16) * r * 0.8 + 10, 34, { font: "Nunito", weight: 900, fill: "#1a0f10" }); }
  const na = Math.PI + v * Math.PI; line([[0, 0], [Math.cos(na) * r * 0.9, Math.sin(na) * r * 0.9]], { lw: 12, stroke: "#1a0f10" }); ell(0, 0, 26, 26, "#1a0f10", { lw: 0 }); ctx.restore(); }
// Zimmer mit Tafel: Diagramm auf der Tafel, beide schauen zu (Szene nie leer)
// Tafel/Bildschirm mit Diagramm vor einem Hintergrund (bg zeichnet die Szene, people die Zuschauer)
function tafel(t, bg, draw, people, o = {}) { bg(t); if (people) people(t); screen(); const y0 = o.y0 || 180, h = o.h || 880; rrect(110, y0, 860, h, 26, "#2f4a3a", { lw: 12, stroke: o.frame || "#8a5a3a" }); ctx.save(); ctx.beginPath(); ctx.rect(122, y0 + 12, 836, h - 24); ctx.clip(); ctx.fillStyle = o.fill || "#fdfbf4"; ctx.fillRect(122, y0 + 12, 836, h - 24); ctx.translate(540, y0 + h / 2); ctx.scale(0.62, 0.62); ctx.translate(-540, -900); draw(); ctx.restore(); }
// Frage der Folge als bunte Schrift oben im Bild (Vorgabe: Frage steht da, während sie gesprochen wird)
function frageBanner(t, txt, t0) { if (t < t0) return; ctx.save(); const F = "84px 'Lilita One'"; ctx.font = F; const words = txt.split(" "), lines = []; let cur = [];
  for (const w of words) { const n = [...cur, w].join(" "); if (ctx.measureText(n).width > 940 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); } lines.push(cur);
  const COLS = [["#fff36a", "#ffb31a"], ["#7ae8ff", "#2a9aff"], ["#ff9ad0", "#ff4a8a"], ["#9aff7a", "#2ac85a"]]; let wi = 0; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  lines.forEach((ln, li) => { const y = 270 + li * 100, lw = ctx.measureText(ln.join(" ")).width; let x = 540 - lw / 2; const [c1, c2] = COLS[li % COLS.length];
    ln.forEach((w) => { const ww = ctx.measureText(w).width, a = ramp(t, t0 + wi * 0.06, t0 + wi * 0.06 + 0.25), s = a < 1 ? 0.6 + 0.4 * a + 0.12 * Math.sin(a * Math.PI) : 1; if (a > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); ctx.translate(x + ww / 2, y); ctx.rotate(-0.04 + 0.02 * Math.sin(wi * 1.7)); ctx.scale(s, s); ctx.font = F;
      ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillText(w, -ww / 2 + 6, 8); ctx.lineWidth = 16; ctx.strokeStyle = "#1a0f10"; ctx.strokeText(w, -ww / 2, 0); const g = ctx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillText(w, -ww / 2, 0); ctx.restore(); }
      x += ww + ctx.measureText(" ").width; wi++; }); }); ctx.restore(); }
const fq = (txt, fn, k = 2) => (t) => { fn(t); screen(); frageBanner(t, txt, T["s" + k] + 0.1); };
function lying(t, x, y, cast, o = {}) { ctx.save(); ctx.translate(x + 130, y + 70); ctx.rotate(-Math.PI / 2); ctx.scale(0.72, 0.72); ctx.translate(-x, 0); person(t, x, cast, { turn: 0, look: o.look || [0, -0.3], smile: o.smile ?? 0, seed: o.seed || 2, pose: o.pose }); ctx.restore(); }
function kranker(t, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-220, -60, 440, 70, 10, "#6a4a2a", { lw: 5 }); rrect(-210, -110, 420, 60, 20, "#d8d0c0", { lw: 4 }); ell(-160, -120, 50, 46, "#c8b8a0", { lw: 5 }); ell(-175, -128, 6, 4, "#1a1418", { lw: 0 }); ell(-150, -128, 6, 4, "#1a1418", { lw: 0 }); for (let k = 0; k < 4; k++) ell(-185 + k * 18, -100, 6, 6, "#6a2a3a", { lw: 0 }); ctx.restore(); }
function ratte(t, x, y, s, flip = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); const w = Math.sin(t * 10) * 6; line([[-90, 0], [-170, -20 + w], [-220, 10]], { lw: 7, stroke: "#c88a8a" }); ell(0, -20, 100, 50, "#6a6268", { lw: 5 }); ell(95, -35, 45, 32, "#6a6268", { lw: 5 }); ell(80, -70, 18, 18, "#c88a8a", { lw: 4 }); ell(115, -42, 6, 6, "#ff2a2a", { lw: 0 }); ell(140, -32, 8, 7, "#ff9aaa", { lw: 0 }); ctx.restore(); }
function floh(x, y, s = 1) { ell(x, y, 9 * s, 7 * s, "#3a1a0a", { lw: 3 }); line([[x - 6 * s, y + 4 * s], [x - 12 * s, y + 12 * s]], { lw: 2 }); line([[x + 6 * s, y + 4 * s], [x + 12 * s, y + 12 * s]], { lw: 2 }); }
function miasma(t, a) { if (a <= 0) return; for (let i = 0; i < 9; i++) { const x = ((hash(i, 5) * 1400 + t * 40) % 1500) - 200, y = 700 + hash(i, 6) * 1000; ctx.save(); ctx.globalAlpha = 0.28 * a; ell(x, y, 160, 90, "#7ab83a", { lw: 0 }); ell(x + 90, y - 30, 110, 70, "#6aa82a", { lw: 0 }); ctx.restore(); } }
function kraut(x, y, kind, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line([[0, 40], [0, -40]], { lw: 5, stroke: "#3a8a3a" }); if (kind === 0) for (let k = 0; k < 6; k++) ell(0, -40 + k * 10, 9, 7, "#9a6ae8", { lw: 2 }); else if (kind === 1) for (const d of [-1, 1]) ell(d * 18, -10, 20, 11, "#4ac86a", { lw: 3 }); else { ell(0, -40, 24, 22, "#e8304a", { lw: 3 }); ell(0, -40, 10, 10, "#a81a2a", { lw: 0 }); } ctx.restore(); }
// ===== Pestmaske (POV Rom 1656, dreckig) =====
const PIC = { ...CAST["kalle"], style: "short", top: "#6a5a48", topStyle: "coat", pants: "#3a3228" };
const LEUTE = [{ ...CAST["frau2"], top: "#6a5040", topStyle: "coat", pants: "#3a2a22", style: "bun" }, { ...CAST["bernd"], top: "#5a5444", topStyle: "coat", pants: "#3a3228" }, { ...CAST["lisa"], top: "#5a4048", topStyle: "coat", pants: "#2a2228", style: "long" }, { ...CAST["baecker"], top: "#7a6a50", topStyle: "sweater", pants: "#3a3228", style: "short" }];
const VPL = { x0: 0, x1: 430, top0: -40, top1: 600, bot0: 1920, bot1: 1010 }, VPR = { x0: 1080, x1: 650, top0: -40, top1: 600, bot0: 1920, bot1: 1010 };
function pp(S, u, v) { const x = lerp(S.x0, S.x1, u), y = lerp(lerp(S.top0, S.top1, u), lerp(S.bot0, S.bot1, u), v); return [x, y]; }
function quad(S, u0, u1, v0, v1, fill, o = {}) { shape([pp(S, u0, v0), pp(S, u1, v0), pp(S, u1, v1), pp(S, u0, v1)], fill, { lw: o.lw ?? 4, stroke: o.stroke || "#1a120c" }); }
function himmelPest(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, "#6a6650"); g.addColorStop(1, "#b8a878"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { const x = 460 + i * 40, f = (t * 0.05 + i * 0.2) % 1; ctx.save(); ctx.globalAlpha = 0.35 * (1 - f); ell(x + f * 120, 560 - f * 500, 40 + f * 120, 30 + f * 80, "#4a4438", { lw: 0 }); ctx.restore(); } }
function gasse(t, o = {}) { himmelPest(t); screen();
  // Kuppel + Hintergrundhaus
  ell(560, 600, 120, 110, "#6a6258", { lw: 5 }); rect(530, 470, 60, 30, "#6a6258", { lw: 4 }); line([[560, 440], [560, 470]], { lw: 5 }); rect(430, 600, 220, 420, "#8a7a5a", { lw: 5 }); for (let k = 0; k < 3; k++) rect(450 + k * 65, 660, 40, 70, "#2a2018", { lw: 3 });
  // Boden: Matsch
  shape([[0, 1920], [1080, 1920], [650, 1010], [430, 1010]], "#5a4a32", { lw: 0 }); for (let i = 0; i < 40; i++) { const v = hash(i, 3), y = lerp(1030, 1900, v * v), x = lerp(lerp(430, 0, (y - 1010) / 910), lerp(650, 1080, (y - 1010) / 910), hash(i, 4)); ell(x, y, 10 + v * 40, 4 + v * 12, i % 3 ? "#4a3a26" : "#6a5a3e", { lw: 0 }); }
  for (const [x, y, r] of [[420, 1500, 150], [700, 1250, 80], [560, 1750, 110]]) { ell(x, y, r, r * 0.25, "#7a7a68", { lw: 3, stroke: "#3a3020" }); ell(x - r * 0.3, y - 3, r * 0.3, r * 0.06, "#a8a890", { lw: 0 }); }
  // linke + rechte Fassaden
  for (const [S, col] of [[VPL, "#a8906a"], [VPR, "#9a8a70"]]) { quad(S, 0, 1, 0, 1, col, { lw: 6 }); for (let k = 0; k < 9; k++) { ctx.save(); ctx.globalAlpha = 0.25; const [x, y] = pp(S, hash(k, 11 + (S === VPL)), 0.1 + hash(k, 12) * 0.7); ell(x, y, 60 * (1 - x / 1300), 40, "#5a4a32", { lw: 0 }); ctx.restore(); }
    for (const u of [0.08, 0.38, 0.62, 0.8]) for (const v of [0.12, 0.38]) { quad(S, u, u + 0.09, v, v + 0.13, "#1e1610"); quad(S, u - 0.03, u, v, v + 0.13, "#5a7048", { lw: 3 }); }
    for (const [u, cross] of [[0.12, 1], [0.5, 0], [0.74, 1]]) { quad(S, u, u + 0.12, 0.66, 0.98, "#3a2414"); if (cross) { const [a, b] = pp(S, u + 0.06, 0.72), [c, d] = pp(S, u + 0.06, 0.9), [e, f] = pp(S, u + 0.015, 0.8), [g, h] = pp(S, u + 0.105, 0.8); line([[a, b], [c, d]], { lw: 14 * (1 - u * 0.6), stroke: "#b01818" }); line([[e, f], [g, h]], { lw: 14 * (1 - u * 0.6), stroke: "#b01818" }); } } }
  // Wäscheleine
  for (const u of [0.45, 0.75]) { const a = pp(VPL, u, 0.3), b = pp(VPR, u, 0.3); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 40]; line([a, m, b], { lw: 3, stroke: "#2a2018" }); for (let k = 1; k < 4; k++) { const x = lerp(a[0], b[0], k / 4), y = lerp(a[1], b[1], k / 4) + 30 * Math.sin(k / 4 * Math.PI); const w = 60 * (1 - u * 0.5); rect(x - w / 2, y, w, w * 1.2, ["#c8b8a0", "#8a6a5a", "#a8a088"][k % 3], { lw: 3 }); } }
  // Müll, Fässer, Säcke
  for (const [x, y, s] of [[150, 1560, 1.2], [880, 1380, 0.8], [340, 1180, 0.5]]) { ell(x, y, 90 * s, 40 * s, "#3a2e1e", { lw: 4 }); ell(x - 40 * s, y - 30 * s, 40 * s, 30 * s, "#6a5a40", { lw: 3 }); rect(x + 20 * s, y - 70 * s, 50 * s, 70 * s, "#5a3a20", { lw: 3 }); line([[x - 20 * s, y - 10 * s], [x + 10 * s, y - 25 * s]], { lw: 5 * s, stroke: "#e8e0c8" }); }
  // Ratten
  const nr = o.rats ?? 4; for (let i = 0; i < nr; i++) { const f = (t * (0.12 + 0.05 * i) + hash(i, 21)) % 1, left = i % 2 === 0; const y = lerp(1870, 1040, f), x = left ? lerp(60, 410, f) : lerp(1020, 670, f); ratte(t + i, x, y, lerp(0.9, 0.25, f), left ? 1 : -1); }
  // Fliegen
  for (const [cx, cy] of [[150, 1500], [880, 1340]]) for (let k = 0; k < 7; k++) ell(cx + Math.sin(t * 9 + k * 2) * 70, cy - 60 + Math.cos(t * 7 + k * 3) * 40, 4, 4, "#0a0a0a", { lw: 0 }); }
function pestGrade(t, o = {}) { screen(); ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = o.tint || "#c8bc98"; ctx.fillRect(0, 0, W, H); ctx.restore();
  for (let i = 0; i < 5; i++) { const x = ((hash(i, 3) * 1600 + t * 25) % 1700) - 300, y = 1000 + hash(i, 5) * 800; ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = "#d8d0b8"; ctx.beginPath(); ctx.ellipse(x, y, 500, 60, 0, 0, 7); ctx.fill(); ctx.restore(); }
  const fr = Math.floor(t * 24); for (let i = 0; i < 60; i++) { ctx.fillStyle = hash(i, fr) > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"; ctx.fillRect(hash(i, fr + 1) * W, hash(i, fr + 2) * H, 3, 3); }
  const v = ctx.createRadialGradient(540, 960, 380, 540, 960, 1200); v.addColorStop(0, "rgba(20,10,0,0)"); v.addColorStop(1, "rgba(20,10,0,0.75)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
// Pestarzt (Seitenansicht, schaut nach rechts), Füße bei (x, y)
function doktor(t, x, y, s, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); const w = o.walk ? t * 5 : 0, st = Math.sin(w), b = o.walk ? Math.abs(Math.cos(w)) * 6 : Math.sin(t * 2) * 2;
  ctx.save(); ctx.globalAlpha = 0.35; ell(0, 0, 150, 22, "#000000", { lw: 0 }); ctx.restore();
  for (const [sd, ph] of [[-1, 0], [1, Math.PI]]) { const k = Math.sin(w + ph); rrect(-26 + k * 26 + sd * 10, -150, 46, 150, 10, "#2a1a10", { lw: 5 }); rrect(-30 + k * 26 + sd * 10, -24, 74, 30, 10, "#1a100a", { lw: 5 }); }
  ctx.translate(0, -b); const sway = st * 8;
  shape([[-70, -620], [70, -620], [130 + sway, -110], [100 + sway, -90], [-120 + sway, -95], [-140 + sway, -120]], o.coat || "#17161c", { lw: 6, stroke: "#050508" });
  for (let k = 0; k < 4; k++) line([[-40 + k * 28, -590], [-80 + k * 50 + sway, -140]], { lw: 5, stroke: "rgba(255,255,255,0.10)" }); if (o.shine) { ctx.save(); ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 6); shape([[20, -560], [50, -560], [100 + sway, -160], [60 + sway, -160]], "#ffffff", { lw: 0 }); ctx.restore(); }
  rect(-80, -420, 160, 22, "#3a2414", { lw: 4 }); rect(-14, -424, 28, 30, "#a88a3a", { lw: 3 });
  // Arm mit Handschuh + Stock
  const ca = o.poke ? -0.9 + 0.2 * Math.sin(t * 4) : 0.15 + st * 0.2; ctx.save(); ctx.translate(20, -560); ctx.rotate(ca); rrect(-28, 0, 56, 240, 24, "#121116", { lw: 5 }); ell(0, 250, 34, 30, "#6a4424", { lw: 5 }); ctx.restore();
  const hx = 20 + Math.sin(ca) * -250, hy = -560 + Math.cos(ca) * 250; if (o.stick !== false) { const ang = o.poke ? ca - 0.3 : 0.12 + st * 0.1; line([[hx - Math.sin(ang) * 120, hy - Math.cos(ang) * 120], [hx + Math.sin(-ang) * -260 + 0, hy + Math.cos(ang) * 260]], { lw: 12, stroke: "#4a2a12" }); ell(hx - Math.sin(ang) * 120, hy - Math.cos(ang) * 120, 14, 14, "#c8a040", { lw: 3 }); } ell(hx, hy, 34, 30, "#6a4424", { lw: 5 });
  // Kopf: Kapuze, Maske, Schnabel, Glasaugen, Hut
  shape([[-75, -600], [-90, -700], [-40, -780], [50, -780], [80, -700], [70, -600]], "#1c1b22", { lw: 6, stroke: "#050508" });
  ell(20, -700, 66, 70, "#7a5a36", { lw: 6, stroke: "#2a1a0a" }); const bk = o.peck || 0;
  shape([[60, -740], [140, -715], [260 + bk, -640], [275 + bk, -618], [150, -640], [60, -650]], "#8a6a40", { lw: 6, stroke: "#2a1a0a" }); for (let k = 0; k < 5; k++) line([[90 + k * 32, -720 + k * 13], [86 + k * 32, -650 + k * 2]], { lw: 3, stroke: "#5a3a1a" }); ell(250 + bk, -632, 6, 4, "#1a0a00", { lw: 0 }); ell(232 + bk, -640, 5, 3, "#1a0a00", { lw: 0 });
  for (let k = 0; k < 3; k++) ell(80 + k * 14, -672 + k * 4, 3, 3, "#c8a040", { lw: 0 });
  ell(44, -712, 30, 30, "#c8a040", { lw: 5, stroke: "#5a4010" }); ell(44, -712, 21, 21, o.glow ? "#ff3a1a" : "#7a2a1a", { lw: 0 }); ell(37, -720, 7, 7, "rgba(255,255,255,0.8)", { lw: 0 });
  ell(-6, -712, 22, 26, "#c8a040", { lw: 4, stroke: "#5a4010" }); ell(-6, -712, 14, 18, o.glow ? "#ff3a1a" : "#7a2a1a", { lw: 0 });
  shape([[-170, -780], [210, -780], [190, -760], [-150, -758]], "#0c0b10", { lw: 6, stroke: "#000000" }); rrect(-80, -900, 170, 126, 16, "#0c0b10", { lw: 6, stroke: "#000000" }); rect(-80, -800, 170, 18, "#3a2414", { lw: 3 });
  ctx.restore(); }
function kalk(x, y, s = 1) { for (let k = 0; k < 4; k++) rect(x + k * 18 * s - 30 * s, y - (k % 2) * 14 * s, 16 * s, 16 * s, "#f4f4f0", { lw: 2 }); }
function freeze(t, a) { screen(); ctx.save(); ctx.globalAlpha = 0.55 * a; ctx.fillStyle = "#8a8a8a"; ctx.globalCompositeOperation = "saturation"; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.save(); ctx.globalAlpha = 0.25 * a; for (let y = 0; y < H; y += 8) { ctx.fillStyle = "#000000"; ctx.fillRect(0, y, W, 3); } ctx.restore(); if (a > 0) { rrect(70, 120, 70, 110, 8, "#ffffff", { lw: 5 }); rrect(160, 120, 70, 110, 8, "#ffffff", { lw: 5 }); } }
function pergament(t, bg, draw, people) { tafel(t, bg, draw, people, { fill: "#e8d8b0", frame: "#2a1a10" }); }
