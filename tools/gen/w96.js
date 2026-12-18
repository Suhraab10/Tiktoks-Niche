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
function beach(t, sun = 1) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, "#4aa8f0"); g.addColorStop(1, "#bfe6ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = sun; const sg = ctx.createRadialGradient(860, 260, 60, 860, 260, 260); sg.addColorStop(0, "rgba(255,240,150,0.9)"); sg.addColorStop(1, "rgba(255,240,150,0)"); ctx.fillStyle = sg; ctx.fillRect(560, 0, 520, 560); ell(860, 260, 90, 90, "#ffe14a", { lw: 6 }); ctx.restore();
  cloud(200, 230, 0.6, "#ffffff"); rect(0, 820, W, 160, "#2a8ad8", { lw: 0 }); for (let k = 0; k < 8; k++) line([[((k * 150 + t * 40) % 1200) - 60, 860 + (k % 3) * 35], [((k * 150 + t * 40) % 1200) + 30, 860 + (k % 3) * 35]], { lw: 6, stroke: "#bfe6ff" });
  rect(0, 960, W, H - 960, "#f4d89a", { lw: 0 }); for (let k = 0; k < 50; k++) ell(hash(k, 1) * W, 1000 + hash(k, 2) * 900, 4, 3, "#d8b870", { lw: 0 });
  line([[140, 1350], [230, 820]], { lw: 12, stroke: "#8a6a4a" }); shape([[40, 900], [230, 780], [420, 900]], "#e8303a", { lw: 6 }); shape([[130, 845], [230, 780], [330, 845]], "#ffffff", { lw: 0 });
  ctx.save(); ctx.translate(820, 1480); ctx.rotate(-0.08); rrect(-200, -60, 400, 120, 10, "#3a8ae8", { lw: 5 }); for (let k = 0; k < 4; k++) rect(-200 + k * 100, -60, 50, 120, "#ffffff", { lw: 0 }); ctx.restore(); }
// ===== Meer =====
const PIC = { ...CAST["kalle"], top: "#ff8a1a" };
const ICH = CAST["tim"];
function wasser(t, y = 1250, col = "#2a8ad8") { screen(); ctx.save(); ctx.globalAlpha = 0.88; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.02 + t * 3) * 14); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.restore(); line(Array.from({ length: 37 }, (_, i) => [i * 30, y + Math.sin(i * 30 * 0.02 + t * 3) * 14]), { lw: 6, stroke: "#bfe6ff" }); }
function meerBg(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, "#4aa8f0"); g.addColorStop(1, "#bfe6ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ell(860, 260, 90, 90, "#ffe14a", { lw: 6 }); cloud(200, 230, 0.6, "#ffffff"); cloud(640, 420, 0.4, "#ffffff"); line([[0, 960], [W, 960]], { lw: 1 }); rect(0, 960, W, H - 960, "#3a9ae8", { lw: 0 }); for (let k = 0; k < 10; k++) line([[((k * 130 + t * 30) % 1200) - 60, 1000 + k * 70], [((k * 130 + t * 30) % 1200) + 40, 1000 + k * 70]], { lw: 5, stroke: "#bfe6ff" }); }
const FLUSS = [[430, 860], [580, 980], [420, 1120], [620, 1260], [540, 1420]];
function flussPt(u) { const n = FLUSS.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return [lerp(FLUSS[i][0], FLUSS[i + 1][0], f), lerp(FLUSS[i][1], FLUSS[i + 1][1], f)]; }
function landschaft(t, o = {}) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, "#4aa8f0"); g.addColorStop(1, "#bfe6ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ell(900, 180, 80, 80, "#ffe14a", { lw: 6 });
  shape([[-50, 960], [180, 420], [330, 640], [480, 360], [700, 760], [860, 540], [1130, 960]], "#8a8a9a", { lw: 6 }); shape([[150, 490], [180, 420], [215, 500]], "#ffffff", { lw: 0 }); shape([[445, 440], [480, 360], [520, 450]], "#ffffff", { lw: 0 });
  rect(0, 900, W, 520, "#6ac85a", { lw: 0 }); for (let k = 0; k < 9; k++) { const x = 80 + k * 120 + (k % 2) * 30, y = 960 + (k % 3) * 140; if (Math.abs(x - flussPt(((y - 860) / 560))[0]) > 110) { line([[x, y + 40], [x, y]], { lw: 10, stroke: "#7a5a3a" }); ell(x, y - 20, 40, 46, "#3a9a4a", { lw: 4 }); } }
  line(FLUSS, { lw: 46, stroke: "#1a0f10" }); line(FLUSS, { lw: 36, stroke: "#5ab8f0" });
  rect(0, 1400, W, H - 1400, o.sea || "#2a7ad0", { lw: 0 }); line([[0, 1400], [W, 1400]], { lw: 8, stroke: "#bfe6ff" }); if (o.salt) for (let i = 0; i < o.salt; i++) ell(hash(i, 51) * W, 1440 + hash(i, 52) * 460, 7, 7, "#ffffff", { lw: 2, stroke: "#9ab8d8" }); }
function salzKorn(x, y, s = 1) { rect(x - 8 * s, y - 8 * s, 16 * s, 16 * s, "#ffffff", { lw: 3 * s, stroke: "#8aa8c8" }); }
function regen(t, x0, x1, y0, y1, a = 1, col = "#5ab8f0") { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 40; i++) { const x = lerp(x0, x1, hash(i, 61)), f = (t * 1.6 + hash(i, 62)) % 1, y = lerp(y0, y1, f); line([[x, y], [x - 6, y + 34]], { lw: 5, stroke: col }); } ctx.restore(); }
function wolke(x, y, s, col = "#ffffff") { cloud(x, y, s, col); }
function dampf(t, x0, x1, y0, y1, a = 1) { if (a <= 0) return; for (let i = 0; i < 14; i++) { const x = lerp(x0, x1, hash(i, 71)), f = (t * 0.5 + hash(i, 72)) % 1; ctx.save(); ctx.globalAlpha = a * (1 - f) * 0.7; line([[x, y0 - f * (y0 - y1)], [x + 14, y0 - f * (y0 - y1) - 30], [x, y0 - f * (y0 - y1) - 60]], { lw: 6, stroke: "#ffffff" }); ctx.restore(); } }
function fisch(t, x, y, s = 1, col = "#ff8a1a", flip = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); const w = Math.sin(t * 8) * 0.2; shape([[-70, 0], [-110, -30 + w * 40], [-110, 30 + w * 40]], col, { lw: 4 }); ell(0, 0, 80, 46, col, { lw: 5 }); ell(40, -10, 12, 12, "#ffffff", { lw: 3 }); ell(43, -10, 6, 6, "#1a0f10", { lw: 0 }); ctx.restore(); }
function unterwasser(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3a9ae8"); g.addColorStop(1, "#0a2a5a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 6; k++) { ctx.save(); ctx.globalAlpha = 0.12; shape([[k * 200, 0], [k * 200 + 80, 0], [k * 200 + 300, H], [k * 200 + 150, H]], "#ffffff", { lw: 0 }); ctx.restore(); } rect(0, 1650, W, 270, "#c8a870", { lw: 0 }); for (let i = 0; i < 12; i++) { const f = (t * 0.3 + hash(i, 81)) % 1; ell(hash(i, 82) * W, H - f * H, 8, 8, "rgba(255,255,255,0.4)", { lw: 2, stroke: "#ffffff" }); } }
function schwimmer(t, x, cast, o = {}) { view(0, -560, 1.0); person(t, x, cast, { y: o.y ?? 120, turn: o.turn ?? 0, look: o.look, smile: o.smile ?? 0.4, teeth: o.teeth, seed: o.seed || 3, pose: (c) => { c.armL = { a: -1.6 + 0.3 * Math.sin(t * 3), b: -0.6, h: "open" }; c.armR = { a: 1.6 - 0.3 * Math.sin(t * 3), b: 0.6, h: "open" }; if (o.pose) o.pose(c); } }); }
function lying(t, x, y, cast, o = {}) { ctx.save(); ctx.translate(x + 130, y + 70); ctx.rotate(-Math.PI / 2); ctx.scale(0.72, 0.72); ctx.translate(-x, 0); person(t, x, cast, { turn: 0, look: o.look || [0, -0.3], smile: o.smile ?? 0, seed: o.seed || 2, pose: o.pose }); ctx.restore(); }
// Frage der Folge als Text oben im Bild (Vorgabe: Frage steht da, während sie gesprochen wird)
function frageBanner(t, txt, t0) { const a = ramp(t, t0, t0 + 0.35), s = 0.85 + 0.15 * a; if (a <= 0) return; ctx.save(); ctx.font = "900 70px Nunito"; const words = txt.split(" "), lines = []; let cur = "";
  for (const w of words) { const n = cur ? cur + " " + w : w; if (ctx.measureText(n).width > 860 && cur) { lines.push(cur); cur = w; } else cur = n; } lines.push(cur);
  const h = lines.length * 88 + 60, y0 = 230; ctx.globalAlpha = a; ctx.translate(540, y0 + h / 2); ctx.scale(s, s); ctx.rotate(-0.02); rrect(-500, -h / 2, 1000, h, 36, "#ffe14a", { lw: 10, stroke: "#2a2228" });
  lines.forEach((l, i) => text(l, 0, -h / 2 + 30 + 44 + i * 88, 70, { font: "Nunito", weight: 900, fill: "#2a2228" })); ctx.restore(); }
const fq = (txt, fn) => (t) => { fn(t); screen(); frageBanner(t, txt, T.s2 + 0.1); };
