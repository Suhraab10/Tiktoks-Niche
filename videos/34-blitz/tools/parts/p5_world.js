// ===== Video 34: Blitz – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#14080aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#14080aE6", { lw: 6 }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5 }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 38, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
// ===== Video 34: Blitz – Welt, Figuren, Effekte =====
const SK = "#f0c8a6";
const GLOVE = { sleeve: "#2ab36a", skin: "#f4f4f0" };
CAST.ich = { skin: SK, hair: "#6b3b22", style: "short", top: "#2ab36a", topStyle: "tee", pants: "#1e1e24", shoes: "#f0e030", bw: 1.05, hw: 70 };
CAST.trainer = { skin: "#e9b48e", hair: "#3a3430", style: "cap", cap: "#1e1e24", top: "#2a2a34", topStyle: "jacket", pants: "#2a2a34", shoes: "#ece4d6", bw: 1.2, stache: true, hw: 74 };
const MATE = Array.from({ length: 6 }, (_, i) => ({ ...EXTRA[i], top: "#3a6ad8", topStyle: "tee", pants: "#f2f2f2", shoes: "#2a2a2a", style: ["short", "curly", "bowl", "short", "pony", "curly"][i] }));
const FOE = Array.from({ length: 6 }, (_, i) => ({ ...EXTRA[i + 6], top: "#d8423a", topStyle: "tee", pants: "#2a2a2a", shoes: "#ece4d6", style: ["short", "bowl", "curly", "short", "cap", "short"][i], cap: "#2a2a2a" }));
const gloves = (c) => { c.extra = (R, AL, AR) => { for (const A of [AL, AR]) { ell(A.w[0], A.w[1], 30, 34, "#f4f4f0", { lw: 5 }); flatEll(A.w[0], A.w[1] + 4, 20, 8, "#2ab36a", 0.9); } }; };
// Sturm-Himmel: st 0 = sonnig, 1 = Gewitter
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], u)).toString(16).padStart(2, "0")).join(""); };
function stormSky(t, st, y0 = -2600, y1 = 0) { sky(mixc("#5fa8e0", "#1c2030", st), mixc("#cfe8f4", "#4a5060", st), y0, y1);
  for (let k = 0; k < 9; k++) { const x = -2400 + k * 600 + ((t * (20 + st * 60) + k * 300) % 600), y = y0 + 500 + (k % 3) * 280; cloud(x, y, 2.4 + (k % 2) * 0.8, mixc("#f6f3ea", "#3a3e4c", st)); }
  if (st > 0.3) for (let k = 0; k < 6; k++) cloud(-2000 + k * 800 + Math.sin(t * 0.3 + k) * 60, y0 + 150 + (k % 2) * 120, 4.5, mixc("#5a5e6c", "#262a36", st)); }
function floodlight(x, y, h, on) { rect(x - 10, y - h, 20, h, "#8a8e96", { lw: 4 }); rrect(x - 70, y - h - 70, 140, 80, 10, "#5a5e66", { lw: 4 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) ell(x - 44 + i * 44, y - h - 50 + j * 36, 14, 12, on ? "#fff6c8" : "#c8ccd4", { lw: 2.5 }); }
function stands(t, y, x0 = -2600, x1 = 2600, cheer = 0) { rect(x0, y - 300, x1 - x0, 300, "#6a7080", { lw: 5 });
  for (let r = 0; r < 4; r++) line([[x0, y - 300 + r * 75], [x1, y - 300 + r * 75]], { lw: 3, stroke: "#4a5060" });
  for (let k = 0; k < 90; k++) { const x = x0 + 30 + ((x1 - x0 - 60) * k) / 90, r = k % 3, hy = y - 265 + r * 75 - (cheer ? Math.abs(Math.sin(t * 9 + k)) * 18 : 0);
    flatEll(x, hy + 34, 18, 22, ["#c84b3a", "#3a6ad8", "#e8c23a", "#5a9a5a", "#8a6a9a"][Math.floor(hash(k, 1, 5) * 5)], 1); ell(x, hy, 15, 16, ["#f2c9a8", "#c98f68", "#a8714a"][k % 3], { lw: 2.5 }); } }
function goalSide(x, y, dir = 1) { const w = 300, h = 300; ctx.save(); ctx.globalAlpha = 0.45; for (let k = 0; k <= 10; k++) { line([[x, y - h + k * 30], [x - dir * w * 0.5, y - h * 0.7 + k * 21]], { lw: 2.5, stroke: "#f4f4f4" }); line([[x - dir * k * 15, y - h + k * 9], [x - dir * k * 15, y]], { lw: 2.5, stroke: "#f4f4f4" }); } ctx.restore();
  rect(x - 12, y - h, 24, h, "#fafafa", { lw: 5 }); }
function pitchSide(t, st, o = {}) { stormSky(t, st, -2600, -300); stands(t, -300, -2600, 2600, o.cheer); floodlight(-1500, -560, 700, st > 0.4); floodlight(1500, -560, 700, st > 0.4);
  ground(mixc("#4caf50", "#2e6a3a", st), -300); for (let k = 0; k < 14; k++) rect(-2600 + k * 400, -300, 200, 2400, mixc("#57bb5b", "#337540", st), { lw: 0 });
  line([[-2600, -40], [2600, -40]], { lw: 8, stroke: "#f4f4f4b0" }); }
// POV aus dem Tor aufs Feld (Bildschirmraum)
function pitchPOV(t, st, o = {}) { screen(); const hz = o.hz ?? 760, g = ctx.createLinearGradient(0, -200, 0, hz); g.addColorStop(0, mixc("#5fa8e0", "#161a28", st)); g.addColorStop(1, mixc("#d4ecf6", "#3a4050", st)); ctx.fillStyle = g; ctx.fillRect(-200, -400, W + 400, hz + 400);
  for (let k = 0; k < 6; k++) cloud(((k * 260 + t * (15 + 50 * st)) % 1500) - 200, hz - 380 + (k % 3) * 90, 1.6 + (k % 2) * 0.6, mixc("#f6f3ea", "#3a3e4c", st));
  rect(-200, hz - 130, W + 400, 130, "#6a7080", { lw: 4 }); for (let k = 0; k < 40; k++) ell(-10 + k * 29, hz - 95 + (k % 2) * 40, 10, 11, ["#c84b3a", "#3a6ad8", "#e8c23a"][k % 3], { lw: 2 });
  floodlight(80, hz - 130, 380, st > 0.4); floodlight(1000, hz - 130, 380, st > 0.4);
  ctx.fillStyle = mixc("#4caf50", "#2a5e34", st); ctx.fillRect(-200, hz, W + 400, H - hz + 400);
  for (let k = 0; k < 10; k++) { const y0 = hz + Math.pow(k / 10, 2) * 1400, y1 = hz + Math.pow((k + 1) / 10, 2) * 1400; if (k % 2) { ctx.fillStyle = mixc("#58bc5c", "#316c3e", st); ctx.fillRect(-200, y0, W + 400, y1 - y0); } }
  const P = (x, d) => [540 + (x - 540) * (0.25 + d * 0.75), hz + d * d * 1400]; ctx.save(); ctx.globalAlpha = 0.85;
  line([P(-900, 0.62), P(1980, 0.62)], { lw: 7, stroke: "#f4f4f4" }); line([P(-900, 0.62), P(-900, 1.1)], { lw: 7, stroke: "#f4f4f4" }); line([P(1980, 0.62), P(1980, 1.1)], { lw: 7, stroke: "#f4f4f4" });
  line([P(-200, 0.86), P(1280, 0.86)], { lw: 7, stroke: "#f4f4f4" }); ell(...P(540, 0.7), 12, 6, "#f4f4f4", { lw: 0 }); ctx.restore(); }
function goalFrame(z = 1) { screen(); ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960); rect(-60, -60, 110, 2200, "#fafafa", { lw: 7 }); rect(1030, -60, 110, 2200, "#fafafa", { lw: 7 }); rect(-60, -60, 1200, 90, "#fafafa", { lw: 7 }); ctx.restore(); }
function rain(t, a = 1, ang = 0.18) { if (a <= 0) return; screen(); ctx.save(); ctx.globalAlpha = 0.5 * a; ctx.strokeStyle = "#cfe0ff"; ctx.lineWidth = 3; ctx.beginPath();
  for (let k = 0; k < 140; k++) { const x = (hash(k, 1, 3) * 1300 + t * 300 * ang) % 1300 - 100, y = ((hash(k, 2, 3) * 2100 + t * (1800 + hash(k, 3, 3) * 600)) % 2100) - 90; ctx.moveTo(x, y); ctx.lineTo(x - 60 * ang, y + 60); } ctx.stroke(); ctx.restore(); }
// Blitz: gezackte Linie + Äste, mit Glühen
function boltPts(x0, y0, x1, y1, seed, n = 14, j = 70) { const p = [[x0, y0]]; for (let i = 1; i < n; i++) { const u = i / n; p.push([lerp(x0, x1, u) + (hash(i, seed, 9) - 0.5) * j * 2, lerp(y0, y1, u) + (hash(i, seed, 10) - 0.5) * j * 0.6]); } p.push([x1, y1]); return p; }
function bolt(x0, y0, x1, y1, seed, a = 1, w = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = "round"; ctx.lineCap = "round"; const P = boltPts(x0, y0, x1, y1, seed), br = [];
  for (let b = 0; b < 4; b++) { const i = 2 + Math.floor(hash(b, seed, 4) * (P.length - 5)), q = P[i]; br.push(boltPts(q[0], q[1], q[0] + (hash(b, seed, 5) - 0.5) * 700, q[1] + 200 + hash(b, seed, 6) * 300, seed + b + 1, 6, 40)); }
  const st = (pts, lw, col) => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts) ctx.lineTo(...q); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); };
  for (const [lw, col] of [[90, "rgba(140,160,255,0.18)"], [44, "rgba(170,190,255,0.35)"], [18, "rgba(220,230,255,0.9)"], [7, "#ffffff"]]) { st(P, lw * w, col); for (const b of br) st(b, lw * w * 0.45, col); }
  ctx.restore(); }
// Lichtenberg-Figur: rekursive Farn-Äste
function fern(x, y, ang, len, d, g, seed, col) { if (d <= 0 || len < 6) return; const u = clamp(g * 5 - (5 - d)); if (u <= 0) return;
  const x1 = x + Math.cos(ang) * len * u, y1 = y + Math.sin(ang) * len * u; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(ang + 0.3) * len * 0.5 * u, y + Math.sin(ang + 0.3) * len * 0.5 * u, x1, y1); ctx.lineWidth = Math.max(1.5, d * 2.6); ctx.strokeStyle = col; ctx.stroke();
  if (u < 1) return; const nb = 3; for (let i = 0; i < nb; i++) { const k = (i + 1) / (nb + 1), bx = lerp(x, x1, k), by = lerp(y, y1, k), s = i % 2 ? 1 : -1;
    fern(bx, by, ang + s * (0.7 + hash(i, d, seed) * 0.4), len * (0.45 + 0.15 * hash(i, d + 3, seed)), d - 1, g, seed + i * 7, col); }
  fern(x1, y1, ang + (hash(d, 1, seed) - 0.5) * 0.5, len * 0.7, d - 1, g, seed + 13, col); }
function lichtArm(t, g, fade = 0, o = {}) { screen(); ctx.save(); ctx.translate(430, o.y ?? 960); ctx.rotate(o.rot ?? -0.12); ctx.scale(0.92, 0.92);
  tube([[-760, 120], [0, 40], [700, -20]], 300, 250, SK, { lw: 8 }); ctx.save(); ctx.beginPath(); ctx.rect(-760, -260, 1500, 500); ctx.clip(); ctx.lineCap = "round"; ctx.globalAlpha = 0.85 * (1 - fade);
  fern(-640, 80, -0.05, 420, 5, g, 3, "#d2505a"); fern(-300, 60, -0.6, 230, 4, g, 8, "#c8424e"); fern(-200, 70, 0.5, 220, 4, g, 11, "#c8424e"); fern(150, 30, -0.3, 260, 4, g, 17, "#d2505a"); ctx.restore();
  ell(560, -10, 120, 110, "#f4f4f0", { lw: 7 }); flatEll(560, 10, 80, 30, "#2ab36a", 0.9); ctx.restore(); }
// EKG
function ecg(t, y, beat, col = "#3effa0", dead = 0) { screen(); ctx.save(); ctx.fillStyle = "#06140cE0"; ctx.fillRect(0, y - 170, W, 340); ctx.strokeStyle = "#0f3a24"; ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(k * 90, y - 170); ctx.lineTo(k * 90, y + 170); ctx.stroke(); }
  ctx.beginPath(); for (let x = 0; x <= W; x += 6) { const ph = ((x / W) * 3 - t * beat) % 1, p = ((ph % 1) + 1) % 1; let v = 0; if (!dead) { if (p > 0.4 && p < 0.44) v = -30; else if (p > 0.44 && p < 0.48) v = 130; else if (p > 0.48 && p < 0.53) v = -60; else if (p > 0.6 && p < 0.7) v = -18 * Math.sin((p - 0.6) * 31); } x ? ctx.lineTo(x, y - v) : ctx.moveTo(x, y - v); }
  ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 20; ctx.stroke(); ctx.restore(); }
function heartIcon(x, y, s, col = "#ff3a4a", a = 1) { screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-90, -30, -40, -100, 0, -50); ctx.bezierCurveTo(40, -100, 90, -30, 0, 30); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#1a0a0a"; ctx.stroke(); ctx.restore(); }
function ball(x, y, r, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ell(0, 0, r, r, "#fafafa", { lw: r * 0.12 }); for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; flatEll(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.2, r * 0.2, "#1e1e24", 1); } flatEll(0, 0, r * 0.26, r * 0.26, "#1e1e24", 1); ctx.restore(); }
function steam(t, x, y, a, n = 14) { for (let k = 0; k < n; k++) { const u = ((t * 0.6 + hash(k, 1, 6)) % 1); flatEll(x + (hash(k, 2, 6) - 0.5) * 260 + Math.sin(t * 2 + k) * 30, y - u * 520, 40 + u * 70, 34 + u * 60, "#eef2f6", a * (1 - u) * 0.7); } }
function glowBody(c, sp, a, t) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = "#9fc0ff"; ctx.shadowBlur = 60; ctx.filter = "brightness(2.2) saturate(0.2)"; drawChar(c, sp); ctx.restore(); ctx.filter = "none"; }
function sparks(t, x, y, r, a = 1) { ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < 14; k++) { const an = hash(k, 1, 8) * 6.28 + t * 3, l = r * (0.5 + hash(k, Math.floor(t * 20), 8) * 0.6); line([[x + Math.cos(an) * r * 0.3, y + Math.sin(an) * r * 0.3], [x + Math.cos(an) * l, y + Math.sin(an) * l]], { lw: 5, stroke: "#dfe8ff" }); } ctx.restore(); }
// Ich als Torwart (Seitenansicht)
function ich(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0, blinkSeed: 5, look: o.look || [0, 0], smile: o.smile ?? 0.2, brow: o.brow || 0, mo: o.mo || 0, open: o.open ?? 1, hairWind: o.wind || 0 }); idle(c, t, 5);
  if (o.ready) { c.armL = { a: -0.9, b: 0.6, h: "open" }; c.armR = { a: 0.9, b: -0.6, h: "open" }; c.legL = { a: -0.25, b: 0.2 }; c.legR = { a: 0.25, b: -0.2 }; c.hop = -10; }
  if (o.up) { c.armL = { a: -2.6, b: -0.1, h: "open" }; c.armR = { a: 2.6, b: 0.1, h: "open" }; c.hop = o.hop ?? 120; c.legL = { a: -0.3, b: 0.5 }; c.legR = { a: 0.2, b: 0.6 }; }
  if (o.lie) { c.lean = -1.5; c.hop = -180; c.armL = { a: -1.2, b: 0.2, h: "open" }; c.armR = { a: 1.4, b: 0.1, h: "open" }; c.open = 0.1; }
  if (o.pose) o.pose(c); if (!o.noGloves) gloves(c); drawChar(c, o.sp || CAST.ich); return c; }
function trainer(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0.3, blinkSeed: 9, look: o.look || [0.3, 0], mo: talk("X", t), smile: o.smile ?? -0.2, brow: o.brow ?? -0.5, teeth: o.teeth || 0 }); idle(c, t, 9);
  if (o.shout) { c.armL = { a: -0.6, b: -2.2, h: "open" }; c.armR = { a: 1.6 + 0.3 * Math.sin(t * 6), b: 0.6, h: "point" }; c.mo = Math.max(c.mo, 0.5 * talk("X", t)); }
  if (o.thumb) { c.armR = { a: 2.2, b: 0.6, h: "thumb" }; c.armL = { a: -1.6, b: -1.2, h: "fist" }; }
  drawChar(c, CAST.trainer); return c; }
function player(t, k, x, y, s, team, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0, blinkSeed: k + 20, look: o.look || [0, 0], smile: o.smile ?? 0.1, brow: o.brow || 0, mo: o.mo || 0 }); if (o.run) runPose(c, t + k, o.run); else idle(c, t, k + 20); if (o.pose) o.pose(c); drawChar(c, (team ? FOE : MATE)[k % 6]); return c; }
// HUD + Fakten
function hud(t) { if (t < T.s1 + 0.2 || t > T.s16) return;
  if (t < T.s2) hudBox("KREISLIGA · 89:" + String(10 + Math.floor((t - T.s1) * 2)).padStart(2, "0"), "1 : 1", "#ffe14a");
  else if (t < T.s6 - 0.05) { const km = Math.max(0, lerp(12, 0, ramp(t, T.s2, T.trifft))); hudBox("GEWITTER ENTFERNT", km.toFixed(1).replace(".", ",") + " km", km < 3 ? "#ff5a4a" : "#ffe14a"); }
  else if (t < T.s7) hudBox("TEMPERATUR", fmt(lerp(0, 30000, eout(ramp(t, T.zeitlupe, T.grad)))) + " °C", "#ff8a3a");
  else if (t < T.s8) hudBox("STROMSTÄRKE", fmt(lerp(0, 30000, eout(ramp(t, T.s7, T.ampere)))) + " A", "#9fc0ff");
  else if (t > T.s10 && t < T.s12) hudBox("PULS", "0", "#ff3a4a");
  else if (t > T.s12 && t < T.s13) hudBox("PULS", String(Math.round(lerp(0, 72, ramp(t, T.schlag, T.noch + 0.5)))), "#3effa0");
  else if (t > T.s14 && t < T.x2) hudBox("ÜBERLEBENSCHANCE", Math.round(lerp(0, 90, eout(ramp(t, T.s14, T.prozent)))) + " %", "#3effa0");
  if (t > T.s6 && t < T.s10) { screen(); ctx.save(); ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 10); text("● SUPERZEITLUPE", 540, 368, 38, { font: "Nunito", weight: "900", fill: "#ff4a4a", stroke: "#000", sw: 8 }); ctx.restore(); }
  factCard(t); }
const FACTS = () => [[T.s3 + 0.4, T.s4 - 0.15, "🌩️", "Blitze schlagen bis zu 10 km", "vom Gewitter entfernt ein."], [T.s14 + 0.3, T.donnert - 0.2, "🧢", "Ranger Roy Sullivan wurde", "7-mal vom Blitz getroffen – und überlebte."]];
