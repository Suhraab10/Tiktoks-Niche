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
// ===== Tanzwut (Nacht, Nebel, Fackeln) =====
const PIC = { ...CAST["kalle"], style: "short", top: "#8a1a2a", topStyle: "coat", pants: "#2a2228" };
const MA = [{ ...CAST["frau2"], top: "#6a4a3a", topStyle: "coat", pants: "#3a2a22", style: "bun" }, { ...CAST["bernd"], top: "#4a4a3a", topStyle: "coat", pants: "#3a3228" }, { ...CAST["lisa"], top: "#5a3a4a", topStyle: "coat", pants: "#2a2228", style: "long" }, { ...CAST["baecker"], top: "#6a5a40", topStyle: "sweater", pants: "#3a3228", style: "short" }, { ...CAST["emma"], top: "#3a4a5a", topStyle: "coat", pants: "#2a2228" }];
const ARZT = { ...CAST["lehrer"], top: "#1a1a22", topStyle: "coat", pants: "#1a1a22" };
function himmel(t, k = 0) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, k > 0 ? `rgb(${lerp(8, 120, k)},${lerp(12, 90, k)},${lerp(30, 110, k)})` : "#080c1e"); g.addColorStop(1, k > 0 ? `rgb(${lerp(26, 240, k)},${lerp(30, 150, k)},${lerp(60, 110, k)})` : "#1e2244"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { ctx.save(); ctx.globalAlpha = (1 - k) * (0.4 + 0.6 * hash(i, 9)) * (0.7 + 0.3 * Math.sin(t * 3 + i)); ell(hash(i, 1) * W, hash(i, 2) * 700, 3, 3, "#ffffff", { lw: 0 }); ctx.restore(); } }
function fachwerk(x, y, w, h, col, seed) { shape([[x - 10, y], [x + w / 2, y - h * 0.45], [x + w + 10, y]], "#1a1418", { lw: 5, stroke: "#0a080a" }); rect(x, y, w, h, col, { lw: 5, stroke: "#0a080a" });
  for (let k = 1; k < 4; k++) line([[x, y + k * h / 4], [x + w, y + k * h / 4]], { lw: 8, stroke: "#120e10" }); line([[x + w / 2, y], [x + w / 2, y + h]], { lw: 8, stroke: "#120e10" }); line([[x, y], [x + w / 2, y + h / 4]], { lw: 6, stroke: "#120e10" }); line([[x + w, y], [x + w / 2, y + h / 4]], { lw: 6, stroke: "#120e10" });
  for (let k = 0; k < 2; k++) for (let r = 1; r < 3; r++) { const lit = hash(seed * 7 + k, r) > 0.45; rect(x + w * (0.15 + k * 0.5), y + r * h / 4 + 18, w * 0.2, h / 4 - 36, lit ? "#ffb84a" : "#141018", { lw: 4, stroke: "#0a080a" }); } }
function altstadt(t, o = {}) { himmel(t, o.k || 0); screen(); if (!o.k) moonD(830, 260, 80, 1);
  shape([[420, 760], [470, 260], [520, 760]], "#141024", { lw: 0 }); rect(380, 600, 180, 260, "#141024", { lw: 0 });
  const cs = ["#5a4a48", "#4a4050", "#5a5040", "#4a4a5a", "#584a42", "#4a4448"]; for (let k = 0; k < 6; k++) fachwerk(-40 + k * 190, 620 + (k % 2) * 40, 170, 420, cs[k], k + 1);
  rect(0, 1060, W, H - 1060, "#2a2630", { lw: 0 }); for (let r = 0; r < 14; r++) for (let k = 0; k < 9; k++) rrect(k * 130 + (r % 2) * 65 - 30, 1070 + r * 62, 120, 54, 14, r % 3 ? "#34303a" : "#302c36", { lw: 3, stroke: "#1a161e" });
  if (o.sign !== false) { line([[860, 720], [860, 800]], { lw: 6, stroke: "#1a1418" }); rrect(740, 790, 240, 90, 8, "#6a4a2a", { lw: 5 }); text(o.year || "1518", 860, 840, 54, { font: "Lilita One", fill: "#f0d8a0" }); } fackel(t, 120, 900); fackel(t, 960, 920); }
function fackel(t, x, y) { line([[x, y], [x, y + 120]], { lw: 14, stroke: "#4a2a1a" }); const f = 1 + 0.15 * Math.sin(t * 17 + x) + 0.1 * Math.sin(t * 29 + x); shape([[x - 24 * f, y], [x, y - 80 * f], [x + 24 * f, y]], "#ff8a1a", { lw: 0 }); shape([[x - 12, y], [x, y - 44 * f], [x + 12, y]], "#ffe14a", { lw: 0 }); }
function grusel(t, lights = [[120, 860], [960, 880]], o = {}) { screen(); ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = o.tint || "#6a74a8"; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const [x, y, r] of lights) { const f = 0.9 + 0.1 * Math.sin(t * 13 + x); const g = ctx.createRadialGradient(x, y, 10, x, y, (r || 420) * f); g.addColorStop(0, "rgba(255,150,60,0.35)"); g.addColorStop(1, "rgba(255,150,60,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } ctx.restore();
  for (let i = 0; i < 7; i++) { const x = ((hash(i, 3) * 1600 + t * (20 + 15 * hash(i, 4))) % 1700) - 300, y = 900 + hash(i, 5) * 900; ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = "#c8d0e8"; ctx.beginPath(); ctx.ellipse(x, y, 520, 60, 0, 0, 7); ctx.fill(); ctx.restore(); }
  const v = ctx.createRadialGradient(540, 900, 380, 540, 900, 1150); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.78)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
function pergament(t, bg, draw, people) { tafel(t, bg, draw, people, { fill: "#e8d8b0", frame: "#2a1a10" }); }
function lying(t, x, y, cast, o = {}) { ctx.save(); ctx.translate(x + 130, y + 70); ctx.rotate(-Math.PI / 2); ctx.scale(0.72, 0.72); ctx.translate(-x, 0); person(t, x, cast, { turn: 0, look: o.look || [0, -0.3], smile: o.smile ?? 0, seed: o.seed || 2, pose: o.pose }); ctx.restore(); }
// ===== Pestarzt =====
function pestarzt(t, x, y, s, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); const b = Math.sin(t * 2) * 4;
  shape([[-40, -60], [-30, 0], [-6, 0], [-10, -60]], "#141418", { lw: 5 }); shape([[40, -60], [30, 0], [6, 0], [10, -60]], "#141418", { lw: 5 });
  shape([[-70, -470 + b], [70, -470 + b], [130, -40], [-130, -40]], o.coat || "#1c1c24", { lw: 6, stroke: "#05050a" }); if (o.shine) for (let k = 0; k < 5; k++) line([[-60 + k * 30, -400], [-90 + k * 45, -80]], { lw: 4, stroke: "rgba(255,255,255,0.18)" });
  if (o.stick !== false) { line([[120, -330 + b], [200, 0]], { lw: 10, stroke: "#5a3a1a" }); ell(115, -330 + b, 26, 22, "#e8dcc8", { lw: 4 }); }
  ell(0, -540 + b, 70, 76, "#e8dcc8", { lw: 6 }); shape([[50, -560 + b], [240 + (o.peck || 0), -500 + b], [50, -500 + b]], "#d8c8a8", { lw: 6 }); line([[60, -530 + b], [200, -508 + b]], { lw: 3, stroke: "#a89878" });
  for (const ex of [-22, 28]) { ell(ex, -560 + b, 22, 22, "#2a2a30", { lw: 5 }); ell(ex, -560 + b, 14, 14, o.glow ? "#ff3a2a" : "#6a7a8a", { lw: 0 }); ell(ex - 5, -566 + b, 5, 5, "#ffffff", { lw: 0 }); }
  rect(-110, -650 + b, 220, 18, "#0a0a10", { lw: 4 }); rrect(-62, -760 + b, 124, 116, 10, "#0a0a10", { lw: 4 }); ctx.restore(); }
function kranker(t, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-220, -60, 440, 70, 10, "#6a4a2a", { lw: 5 }); rrect(-210, -110, 420, 60, 20, "#d8d0c0", { lw: 4 }); ell(-160, -120, 50, 46, "#c8b8a0", { lw: 5 }); ell(-175, -128, 6, 4, "#1a1418", { lw: 0 }); ell(-150, -128, 6, 4, "#1a1418", { lw: 0 }); for (let k = 0; k < 4; k++) ell(-185 + k * 18, -100, 6, 6, "#6a2a3a", { lw: 0 }); ctx.restore(); }
function ratte(t, x, y, s, flip = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); const w = Math.sin(t * 10) * 6; line([[-90, 0], [-170, -20 + w], [-220, 10]], { lw: 7, stroke: "#c88a8a" }); ell(0, -20, 100, 50, "#8a8288", { lw: 5 }); ell(95, -35, 45, 32, "#8a8288", { lw: 5 }); ell(80, -70, 18, 18, "#c88a8a", { lw: 4 }); ell(115, -42, 6, 6, "#ff2a2a", { lw: 0 }); ell(140, -32, 8, 7, "#ff9aaa", { lw: 0 }); ctx.restore(); }
function floh(x, y, s = 1) { ell(x, y, 9 * s, 7 * s, "#c86a3a", { lw: 3 }); line([[x - 6 * s, y + 4 * s], [x - 12 * s, y + 12 * s]], { lw: 2 }); line([[x + 6 * s, y + 4 * s], [x + 12 * s, y + 12 * s]], { lw: 2 }); }
function miasma(t, a) { if (a <= 0) return; for (let i = 0; i < 9; i++) { const x = ((hash(i, 5) * 1400 + t * 40) % 1500) - 200, y = 700 + hash(i, 6) * 1000; ctx.save(); ctx.globalAlpha = 0.28 * a; ell(x, y, 160, 90, "#7ab83a", { lw: 0 }); ell(x + 90, y - 30, 110, 70, "#6aa82a", { lw: 0 }); ctx.restore(); } }
function kraut(x, y, kind, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line([[0, 40], [0, -40]], { lw: 5, stroke: "#3a8a3a" }); if (kind === 0) for (let k = 0; k < 6; k++) ell(0, -40 + k * 10, 9, 7, "#9a6ae8", { lw: 2 }); else if (kind === 1) for (const d of [-1, 1]) ell(d * 18, -10, 20, 11, "#4ac86a", { lw: 3 }); else { ell(0, -40, 24, 22, "#e8304a", { lw: 3 }); ell(0, -40, 10, 10, "#a81a2a", { lw: 0 }); } ctx.restore(); }
function pestMaske(t) { ell(0, 0, 80, 84, "#e8dcc8", { lw: 6 }); shape([[-50, -10], [-230, 60], [-50, 50]], "#d8c8a8", { lw: 6 }); for (const ex of [-28, 26]) { ell(ex, -20, 22, 22, "#2a2a30", { lw: 5 }); ell(ex, -20, 14, 14, "#6a7a8a", { lw: 0 }); } }
// Frage der Folge als Text oben im Bild (Vorgabe: Frage steht da, während sie gesprochen wird)
function frageBanner(t, txt, t0) { const a = ramp(t, t0, t0 + 0.35), s = 0.85 + 0.15 * a; if (a <= 0) return; ctx.save(); ctx.font = "900 70px Nunito"; const words = txt.split(" "), lines = []; let cur = "";
  for (const w of words) { const n = cur ? cur + " " + w : w; if (ctx.measureText(n).width > 860 && cur) { lines.push(cur); cur = w; } else cur = n; } lines.push(cur);
  const h = lines.length * 88 + 60, y0 = 230; ctx.globalAlpha = a; ctx.translate(540, y0 + h / 2); ctx.scale(s, s); ctx.rotate(-0.02); rrect(-500, -h / 2, 1000, h, 36, "#ffe14a", { lw: 10, stroke: "#2a2228" });
  lines.forEach((l, i) => text(l, 0, -h / 2 + 30 + 44 + i * 88, 70, { font: "Nunito", weight: 900, fill: "#2a2228" })); ctx.restore(); }
const fq = (txt, fn) => (t) => { fn(t); screen(); frageBanner(t, txt, T.s2 + 0.1); };
