// ===== Video 16: Alle Menschen verschwinden – Welt, Verfall, Tiere =====
CAST.kevin = { skin: "#f0c8a6", hair: "#5a3a22", style: "bowl", top: "#4a6fa0", topStyle: "hoodie", pants: "#3a3a44", shoes: "#ece4d6", bw: 1.0, hw: 70 };
let GREY = 0;
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const VINE = "#4f8a3a", LEAF = "#6fae4a";

// ---------- Timer (Bildschirm) ----------
function timerHUD(t) {
  if (t < T.s1 + 0.3 || t > T.weg + 0.6) return;
  let rem;
  if (t < T.s6) { const u = clamp((t - T.s1 - 0.3) / (T.s6 - T.s1 - 0.3)); rem = Math.round(7200 * Math.pow(1 - u, 1.6) + 4 * u); }
  else rem = t < T.zwei ? 3 : t < T.eins ? 2 : t < T.weg ? 1 : 0;
  const h = Math.floor(rem / 3600), m = Math.floor(rem / 60) % 60, s = rem % 60, f = (n) => String(n).padStart(2, "0");
  screen(); const urgent = rem <= 3, pulse = urgent ? 1 + 0.08 * Math.sin(t * 20) : 1;
  ctx.save(); ctx.translate(540, 200); ctx.scale(pulse, pulse);
  rrect(-300, -80, 600, 160, 30, "#14080a", { lw: 7 });
  text(`${f(h)}:${f(m)}:${f(s)}`, 0, 6, 112, { font: "Nunito", weight: "900", fill: urgent || rem < 600 ? "#ff3a2a" : "#ffe14a" });
  ctx.restore();
}
// ---------- Handy groß (Bildschirm) ----------
function bigPhone(t, a, o = {}) {
  screen(); ctx.save(); ctx.translate(540 + (o.dx || 0), 980 + (1 - a) * 1400 + Math.sin(t * 40) * (o.buzz || 0) * 6); ctx.rotate(-0.04);
  rrect(-330, -620, 660, 1240, 70, "#1a1a20", { lw: 8 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-300, -590, 600, 1180, 50); ctx.clip();
  const g = ctx.createLinearGradient(0, -590, 0, 590); g.addColorStop(0, "#3a5a9a"); g.addColorStop(1, "#c45a8a"); ctx.fillStyle = g; ctx.fillRect(-300, -590, 600, 1180);
  text("14:00", 0, -420, 120, { font: "Nunito", weight: "900", fill: "#ffffffd0" });
  const b = pop(t, o.t0 ?? 0, 0.3);
  ctx.save(); ctx.translate(0, -180 + (1 - b) * -300); ctx.globalAlpha *= clamp(b);
  rrect(-270, -130, 540, 330, 36, "#f4f2ee", { lw: 0 });
  rrect(-245, -105, 70, 70, 16, "#e8323e", { lw: 0 }); text("!", -210, -70, 56, { font: "Nunito", weight: "900", fill: "#fff" });
  text("WARNUNG · Regierung", -155, -72, 36, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
  text("In 2 Stunden wird die", -245, 0, 40, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
  text("gesamte Menschheit", -245, 52, 40, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
  text("verschwinden.", -245, 104, 40, { font: "Nunito", weight: "900", fill: "#e8323e", align: "left" });
  ctx.restore(); ctx.restore(); ctx.restore();
}
// viele kleine Handys (Welt-Montage)
function phoneWall(t) {
  ctx.fillStyle = "#1c2233"; ctx.fillRect(-3000, -3000, 6000, 6000);
  for (let k = 0; k < 24; k++) {
    const x = -450 + (k % 4) * 300, y = -1150 + Math.floor(k / 4) * 420, on = t > (k === 5 ? 0.25 : 0.15 + hash(k, 1, 3) * 1.6);
    ctx.save(); ctx.translate(x + (on ? Math.sin(t * 50 + k) * 5 : 0), y); ctx.rotate((hash(k, 2, 3) - 0.5) * 0.3);
    rrect(-95, -170, 190, 340, 26, "#202028", { lw: 5 }); rect(-80, -150, 160, 300, on ? "#f4f2ee" : "#2a3a50", { lw: 0 });
    if (on) { rect(-80, -150, 160, 40, "#e8323e", { lw: 0 }); text("WARNUNG", 0, -130, 26, { font: "Nunito", weight: "900", fill: "#fff" }); for (let q = 0; q < 4; q++) rect(-64, -90 + q * 34, 128 - (q === 3 ? 50 : 0), 14, "#9a9a9a", { lw: 0 }); }
    ctx.restore();
  }
}
// ---------- Stadt ----------
function skyline(t, o) {
  for (let i = -9; i <= 9; i++) {
    const x = i * 330 - 140, h = 1500 + hash(i, 5, 1) * 1300, w = 260 + hash(i, 6, 1) * 60, fall = o.fallIdx?.includes(i) ? (o.fall || 0) : 0, dead = (o.ruin || 0) > hash(i, 7, 1) * 0.9 + 0.1 && !o.fallIdx?.includes(i);
    if (dead) { const hh = h * 0.25; rect(x, -500 - hh, w, hh, "#8a8478", { lw: 5 }); continue; }
    ctx.save(); ctx.translate(x + w, -500); ctx.rotate(fall * 1.2); ctx.translate(-(x + w), 500);
    const col = ["#9aa7b8", "#b8a898", "#a8b8b0", "#c0b0a8", "#8fa0b0"][Math.abs(i) % 5];
    rect(x, -500 - h, w, h, o.decay ? shade(col, 1 - o.decay * 0.3) : col, { lw: 5, inner: () => {
      for (let r = 0; r < h / 90; r++) for (let c = 0; c < 3; c++) { const lit = (o.night || 0) > 0 && hash(i * 31 + c, r, 4) > 0.35 && (o.lightsOff || 0) < hash(i, r, 9); const broken = (o.decay || 0) > hash(i + c, r, 6); rect(x + 25 + c * (w - 40) / 3, -500 - h + 30 + r * 90, (w - 40) / 3 - 18, 50, broken ? "#2a2a2a" : lit ? "#ffe9a0" : "#6f8496", { lw: 0 }); }
    } });
    if (o.vines) vines(x, -500, w, h * o.vines, i);
    ctx.restore();
  }
}
function vines(x, y, w, h, seed) { for (let k = 0; k < 4; k++) { const vx = x + 20 + k * (w - 40) / 3, pts = []; for (let j = 0; j <= 12; j++) pts.push([vx + Math.sin(j * 1.3 + seed + k) * 22, y - (j / 12) * h]); line(pts, { lw: 7, stroke: VINE }); for (let j = 1; j < 12; j++) flatEll(pts[j][0] + (j % 2 ? 16 : -16), pts[j][1], 20, 12, LEAF, 0.95); } }
function car(x, y, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.s || 1, o.s || 1);
  rrect(-180, -110, 360, 90, 30, o.rust ? shade(col, 0.6) : col, { lw: 6 }); shape([[-110, -110], [-70, -180], [80, -180], [120, -110]], o.rust ? shade(col, 0.6) : col, { lw: 6 });
  rect(-60, -168, 60, 50, o.rust ? "#3a3a3a" : "#bfe0f0", { lw: 4 }); rect(16, -168, 70, 50, o.rust ? "#3a3a3a" : "#bfe0f0", { lw: 4 });
  for (const sd of [-1, 1]) { ell(sd * 110, -18, 38, 38, "#2a2a2a", { lw: 5 }); if (!o.rust) ell(sd * 110, -18, 15, 15, "#bbb", { lw: 3 }); }
  if (o.moss) for (let k = 0; k < 6; k++) flatEll(-140 + k * 55, -116 - (k % 2) * 8, 34, 16, LEAF, 0.9);
  ctx.restore();
}
function grassTuft(x, y, s, col = "#6fae4a") { for (let k = -2; k <= 2; k++) line([[x + k * 8 * s, y], [x + k * 22 * s, y - (40 + Math.abs(k) * -6) * s]], { lw: 5, stroke: col }); }
function city(t, o = {}) {
  const nt = o.night || 0;
  if (o.storm) { sky("#1a1f27", "#4c545c", -3200, -500); for (let k = 0; k < 14; k++) flatEll((hash(k, 1, 4) - 0.5) * 4200, -3000 + hash(k, 2, 4) * 1700, 520 + hash(k, 3, 4) * 400, 150 + hash(k, 4, 4) * 90, k % 2 ? "#2a3038" : "#363d46", 0.85); }
  else sky(nt ? "#0c1430" : "#9cc6e6", nt ? "#2a3060" : "#e8e4d6", -3200, -500);
  if (o.storm) {}
  else if (nt) for (let k = 0; k < 40; k++) flatEll((hash(k, 1, 8) - 0.5) * 3000, -3200 + hash(k, 2, 8) * 1800, 4, 4, "#fff", 0.8);
  else { cloud(-500, -2500, 1.4); cloud(600, -2700, 1.1); }
  skyline(t, o);
  // vordere Häuserzeile
  if (!o.noFront) for (let i = -4; i <= 4; i++) { const h = 1100 + (hash(i, 1, 3) * 300) | 0; ctx.save(); if (o.decay) ctx.globalAlpha *= 1; building(i + 6, i * 460 - 230, 454, h, SHOPS[(i + 60) % SHOPS.length]); if (nt) flat([[i * 460 - 230, -h], [i * 460 + 224, -h], [i * 460 + 224, 0], [i * 460 - 230, 0]], "#0a1030", 0.55 * nt); if (o.vines) vines(i * 460 - 200, 0, 400, h * o.vines * 1.1, i + 20); ctx.restore(); }
  ground(o.grass ? "#8aa070" : "#8b8f94", 0);
  ctx.fillStyle = o.grass ? `rgba(80,130,60,${o.grass})` : "transparent"; ctx.fillRect(-4000, 0, 8000, 3000);
  line([[-4000, 0], [4000, 0]], { lw: 6 });
  for (let k = -6; k <= 6; k++) rect(k * 520 - 90, 330, 180, 26, o.grass ? "#c8c4a0" : "#f2efe6", { lw: 0, alpha: 1 - (o.grass || 0) * 0.7 });
  if (o.cracks) for (let k = 0; k < 14; k++) { const x = (hash(k, 1, 2) - 0.5) * 2400, y = 80 + hash(k, 2, 2) * 900; line([[x, y], [x + 60, y + 40], [x + 30, y + 110]], { lw: 4, stroke: "#3b2a20" }); for (let q = 0; q < 3; q++) grassTuft(x + q * 50, y + 60, 2.6 * o.cracks); }
  if (o.storm) { ctx.fillStyle = "rgba(30,38,46,0.35)"; ctx.fillRect(-4000, 0, 8000, 3000); for (let k = 0; k < 9; k++) { const x = (hash(k, 1, 6) - 0.5) * 2800, y = 140 + hash(k, 2, 6) * 900, w = 140 + hash(k, 3, 6) * 160; flatEll(x, y, w, w * 0.22, "#6a7a88", 0.7); flatEll(x - w * 0.2, y - 4, w * 0.4, w * 0.05, "#c8d4de", 0.5); for (let q = 0; q < 2; q++) { const u = ((TNOW * 1.6 + hash(k, q + 5, 6)) % 1); ctx.save(); ctx.globalAlpha = 0.6 * (1 - u); ctx.strokeStyle = "#dfe8ef"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x + (q - 0.5) * w * 0.8, y, 10 + u * 50, 3 + u * 12, 0, 0, 7); ctx.stroke(); ctx.restore(); } } }
  for (const [x, y, c] of o.cars || []) car(x, y, c, { rust: o.rust, moss: o.moss });
  if (o.trees) for (let k = 0; k < 7; k++) tree(-1500 + k * 480 + hash(k, 3, 3) * 120, 200 + (k % 3) * 160, 0.6 + 1.5 * o.trees, "#5f9a42");
  if (nt) { ctx.fillStyle = `rgba(8,12,40,${0.35 * nt})`; ctx.fillRect(-4000, -4000, 8000, 8000); }
}
// ---------- Tiere ----------
function dog(x, y, s, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); if (o.shake) ctx.translate(Math.sin(TNOW * 60) * 3, 0);
  const run = o.run ? Math.sin(TNOW * 14) : 0;
  for (const [lx, ph] of [[-70, 0], [-40, 1], [50, 1], [80, 0]]) tube([[lx, -60], [lx + (ph ? run : -run) * 20, 0]], 22, 18, col, { lw: 4.5 });
  ell(0, -90, 110, 50, col, { lw: 5 }); line([[-105, -100], [-150, -150 + run * 10]], { lw: 12, stroke: col });
  ell(110, -150, 52, 44, col, { lw: 5 }); ell(150, -135, 30, 20, col, { lw: 4.5 }); flatEll(176, -140, 8, 7, "#1c1210");
  shape([[85, -185], [95, -240], [120, -190]], shade(col, 0.8), { lw: 4 });
  ell(118, -160, 9, o.big ? 6 : 11, "#1c1210", { lw: 0 });
  if (o.drool) line([[150, -115], [150, -90]], { lw: 4, stroke: "#bfe3f5" });
  if (o.sweat) flatEll(80, -200, 8, 12, "#bfe3f5", 0.9);
  ctx.restore();
}
function boar(x, y, s, flip, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), s); const run = Math.sin(t * 12);
  for (const [lx, ph] of [[-80, 0], [-50, 1], [60, 1], [90, 0]]) tube([[lx, -50], [lx + (ph ? run : -run) * 18, 0]], 24, 20, "#3a2a20", { lw: 4.5 });
  ell(0, -100, 140, 70, "#5a4030", { lw: 5, inner: () => { for (let k = 0; k < 8; k++) line([[-100 + k * 26, -160], [-90 + k * 26, -140]], { lw: 3, stroke: "#2a1a10" }); } });
  ell(140, -100, 60, 50, "#5a4030", { lw: 5 }); rrect(180, -112, 50, 40, 14, "#c98f88", { lw: 4 }); flatEll(195, -92, 5, 6, "#1c1210"); flatEll(214, -92, 5, 6, "#1c1210");
  shape([[175, -80], [190, -120], [168, -86]], "#f4f2ee", { lw: 3.5 }); flatEll(150, -125, 7, 7, "#1c1210"); shape([[110, -140], [120, -175], [138, -142]], "#4a3020", { lw: 4 });
  ctx.restore();
}
function deer(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const lx of [-70, -45, 55, 80]) tube([[lx, -110], [lx, 0]], 16, 12, "#a8714a", { lw: 4 });
  ell(0, -140, 110, 48, "#b87a4a", { lw: 5 }); tube([[90, -160], [130, -260]], 40, 32, "#b87a4a", { lw: 5 });
  ell(150, -280, 44, 32, "#b87a4a", { lw: 5 }); flatEll(185, -276, 7, 6, "#1c1210"); flatEll(150, -290, 7, 7, "#1c1210");
  line([[130, -305], [110, -370], [90, -390]], { lw: 6, stroke: "#6a4a2a" }); line([[115, -350], [140, -380]], { lw: 6, stroke: "#6a4a2a" });
  ctx.restore();
}
function pigeon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, -30, 40, 26, "#9aa3ad", { lw: 4 }); ell(32, -56, 18, 16, "#7a8390", { lw: 4 }); shape([[48, -58], [64, -54], [48, -50]], "#e0a040", { lw: 3 }); flatEll(36, -60, 4, 4, "#1c1210"); ctx.restore(); }
// ---------- U-Bahn ----------
function subway(t, water) {
  ctx.fillStyle = "#2a2622"; ctx.fillRect(-3000, -3000, 6000, 6000);
  shape([[-900, 400], [-900, -900], [-600, -1350], [0, -1500], [600, -1350], [900, -900], [900, 400]], "#5a5650", { lw: 8, inner: () => { for (let k = 0; k < 10; k++) line([[-900, -1300 + k * 160], [900, -1300 + k * 160]], { lw: 3, stroke: "#3a3632" }); } });
  ell(0, -500, 380, 520, "#151312", { lw: 6 });
  for (let k = 0; k < 7; k++) { const y = -50 + k * k * 12 + k * 40; rect(-500 + k * 30, y, 1000 - k * 60, 18 + k * 2, "#6a5a48", { lw: 0 }); }
  line([[-200, -100], [-480, 400]], { lw: 10, stroke: "#9aa3ad" }); line([[200, -100], [480, 400]], { lw: 10, stroke: "#9aa3ad" });
  rrect(-360, -1150, 720, 150, 20, "#2a5ab0", { lw: 6 }); text("U2 · Alexanderplatz", 0, -1075, 62, { font: "Nunito", weight: "900", fill: "#fff" });
  for (let k = 0; k < 4; k++) flatEll(-300 + k * 200, -950, 40, 18, "#ffe9a0", water < 0.5 ? 0.6 : 0.1);
  if (water > 0) { const wy = 400 - water * 1400; ctx.save(); ctx.globalAlpha = 0.82; const pts = [[-1000, 1200]]; for (let i = 0; i <= 40; i++) pts.push([-1000 + i * 50, wy + Math.sin(i * 0.7 + t * 3) * 14]); pts.push([1000, 1200]); shape(pts, "#3f6f7a", { lw: 6, stroke: "#9fd0e0" }); ctx.restore(); for (let k = 0; k < 6; k++) { const u = (t * 0.7 + k / 6) % 1; ell(-500 + k * 200, wy - 20 - u * 40, 10 + u * 12, 10 + u * 12, null, { lw: 3, stroke: "#bfe3f0", alpha: 1 - u }); } }
}
// ---------- Brücke ----------
function bridge(t, rust, fallU) {
  sky("#8fb8d8", "#e8dcc6", -2600, -200); cloud(-400, -1800, 1.3); cloud(500, -2100, 1.0);
  ctx.fillStyle = "#3f7a9a"; ctx.fillRect(-4000, -200, 8000, 3000);
  for (let k = 0; k < 30; k++) line([[(hash(k, 1, 1) - 0.5) * 2400, -100 + hash(k, 2, 1) * 900], [(hash(k, 1, 1) - 0.5) * 2400 + 90, -100 + hash(k, 2, 1) * 900]], { lw: 4, stroke: "#9fd0e0", alpha: 0.6 });
  const col = rust ? "#9a5a34" : "#c04a3a";
  for (const px of [-900, 900]) { rect(px - 70, -1500, 140, 1500, col, { lw: 6 }); ell(px, -60, 160, 50, "#6a6a6a", { lw: 5 }); }
  for (const [x0, x1, seg] of [[-1600, -900, 0], [-900, 900, 1], [900, 1600, 2]]) {
    ctx.save(); if (seg === 1 && fallU > 0) { ctx.translate(0, fallU * fallU * 1600); ctx.rotate(Math.sin(fallU * 2) * 0.08); }
    rect(x0, -520, x1 - x0, 60, col, { lw: 6 }); for (let x = x0; x < x1; x += 120) line([[x, -520], [x + 60, -700 + (seg === 1 ? -Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 300 : 0)]], { lw: 6, stroke: col });
    if (seg === 1) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([lerp(x0, x1, u), -1450 + Math.pow(u - 0.5, 2) * 4 * 900]); } line(pts, { lw: 10, stroke: col }); }
    ctx.restore();
  }
  if (fallU > 0.4) { const u = (fallU - 0.4) / 0.6; for (let k = 0; k < 14; k++) ell(-700 + k * 100, -200 - Math.sin(k) * 80 - u * 400 * (0.5 + hash(k, 1, 4)), 40 + u * 60, 50 + u * 80, "#e8f4fa", { lw: 4, alpha: 1 - u * 0.7 }); }
}
// ---------- Pyramiden ----------
function pyramids(t) {
  sky("#f0a860", "#f8e0b0", -2600, -300); flatEll(500, -1500, 220, 220, "#fff2c0", 0.9);
  ctx.fillStyle = "#e0c088"; ctx.fillRect(-4000, -300, 8000, 4000);
  for (let k = 0; k < 4; k++) flatEll(-1200 + k * 800, -280, 700, 90, "#d4b078", 0.8);
  for (const [x, s] of [[-450, 0.8], [250, 1.1], [800, 0.6]]) { shape([[x - 600 * s, -300], [x, -300 - 900 * s], [x + 600 * s, -300]], "#d9b06a", { lw: 7, inner: () => { flat([[x, -300 - 900 * s], [x + 600 * s, -300], [x, -300]], "#000", 0.12); for (let r = 1; r < 9; r++) line([[x - 600 * s * (1 - r / 9), -300 - 900 * s * r / 9], [x + 600 * s * (1 - r / 9), -300 - 900 * s * r / 9]], { lw: 3, stroke: "#a8804a" }); } }); }
  for (let k = 0; k < 12; k++) { const u = (t * 0.2 + k / 12) % 1; flatEll(-1200 + u * 2400, -200 + k * 30, 30, 6, "#f4e0b0", 0.5); }
}
// ---------- Ufo + Alien ----------
function ufo(x, y, s, t, beam) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 20); ctx.scale(s, s);
  if (beam) { ctx.save(); ctx.globalCompositeOperation = "lighter"; shape([[-120, 40], [120, 40], [420, 1500], [-420, 1500]], "rgba(160,255,190,0.18)", { lw: 0 }); ctx.restore(); }
  ell(0, -40, 160, 110, "#bfe3f5", { lw: 6, alpha: 0.9 }); ell(0, 20, 380, 90, "#9aa3ad", { lw: 7 }); for (let k = 0; k < 7; k++) flatEll(-270 + k * 90, 30, 18, 18, ["#ffe14a", "#5ef08a", "#ff6a5a"][(k + Math.floor(t * 6)) % 3]);
  ctx.restore();
}
function alien(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tube([[-30, -200], [-40, 0]], 34, 30, "#7fd35a", { lw: 5 }); tube([[30, -200], [40, 0]], 34, 30, "#7fd35a", { lw: 5 });
  ell(0, -300, 90, 130, "#7fd35a", { lw: 6 }); ell(0, -540, 150, 130, "#7fd35a", { lw: 6 });
  for (const sd of [-1, 1]) { ell(sd * 62, -550, 46, o.shock ? 60 : 34, "#1c1210", { lw: 4, rot: sd * 0.4 }); flatEll(sd * 62 - 10, -566, 10, 10, "#fff"); line([[sd * 40, -650], [sd * 70, -760]], { lw: 6 }); ell(sd * 72, -770, 14, 14, "#ffe14a", { lw: 4 }); }
  if (o.shock) ell(0, -470, 22, 30, "#3b1d16", { lw: 4 }); else line([[-30, -470], [30, -470]], { lw: 6 });
  ctx.restore();
}
function laptop(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(-260, -360, 520, 340, 20, "#2a2d33", { lw: 7 }); rect(-235, -335, 470, 290, o.on ? "#f4f2ee" : "#1a1c22", { lw: 0 });
  if (o.on) { rect(-235, -335, 470, 50, "#4a6fa0", { lw: 0 }); text("Verlauf", -215, -310, 34, { font: "Nunito", weight: "900", fill: "#fff", align: "left" }); for (let q = 0; q < 5; q++) { rect(-215, -265 + q * 44, 300 + (q % 2) * 90, 22, "#1a1a1a", { lw: 0 }); text("ZENSIERT", -60 + (q % 2) * 45, -254 + q * 44, 18, { font: "Nunito", weight: "900", fill: "#e8323e" }); } }
  shape([[-300, -20], [300, -20], [340, 30], [-340, 30]], "#9aa3ad", { lw: 6 });
  ctx.restore();
}
// Kleiderhaufen nach dem Verschwinden
function clothes(x, y, sp, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(-20, -18, 90, 26, sp.pants, { lw: 5 }); ell(20, -38, 80, 30, sp.top, { lw: 5 }); ell(-70, -10, 30, 14, sp.shoes, { lw: 4 }); ell(70, -8, 30, 14, sp.shoes, { lw: 4 }); ctx.restore(); }
function crowd(t, o = {}) {
  const v = o.vanish ?? -1;
  for (let k = 0; k < 9; k++) {
    const sp = EXTRA[k], x = -1100 + k * 270 + hash(k, 2, 5) * 80, y = 80 + (k % 3) * 120, s = 0.78 + (k % 3) * 0.06;
    const lv = v < 0 ? -1 : clamp((v - hash(k, 9, 9) * 0.25) / 0.35);
    if (lv >= 1) { clothes(x, y, sp, s); continue; }
    const dir = hash(k, 4, 5) > 0.5 ? 1 : -1, c = pose({ x: x + (o.run ? dir * ((t * 300) % 400) : 0), y, s, turn: dir * 0.6, smile: -0.8, mo: 0.5 + 0.2 * Math.sin(t * 12 + k), teeth: 1, eyeS: 1.3, pupil: 0.6, browUp: 1, sweat: 1 });
    if (o.run) runPose(c, t + k * 0.3, 0.9); else { c.armL = { a: -2.6, b: -0.3, h: "open" }; c.armR = { a: 2.6, b: 0.3, h: "open" }; }
    if (hash(k, 7, 5) > 0.6) { c.armR = { a: 2.4, b: 2.4, h: "fist" }; c.extra = (R, AL, AR) => { rrect(AR.w[0] - 18, AR.w[1] - 60, 36, 62, 8, "#1a1a20", { lw: 3 }); }; }
    c.alpha = lv > 0 ? 1 - lv : 1; drawChar(c, sp);
    if (lv > 0) { sparkles(c.x, y - 300 * s, 180 * s, t, 1 - lv); clothes(x, y, sp, s * lv); }
  }
}
// ---------- POV: Kevin starrt auf sein Handy ----------
function povPhone(t, o = {}) {
  screen();
  const sx = Math.sin(t * 1.3) * 10 + (o.buzz || 0) * Math.sin(t * 45) * 8, sy = Math.sin(t * 1.7 + 1) * 8, z = 1 + (o.full || 0) * 0.12;
  const cx = 540 + sx, cy = 860 + sy;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.05 + Math.sin(t * 0.9) * 0.015); ctx.scale(z, z);
  rrect(-300, -560, 600, 1120, 64, "#15151b", { lw: 8 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-272, -532, 544, 1064, 46); ctx.clip();
  ctx.fillStyle = "#0e0e14"; ctx.fillRect(-272, -532, 544, 1064);
  // Feed scrollt
  const sc = o.scroll || 0, PAL = [["#ff7a59", "#ffd166"], ["#5b8def", "#9be7ff"], ["#b06ab3", "#ffb3c7"], ["#3ec97a", "#c9f27a"], ["#ff4f7b", "#ffa94d"]];
  for (let k = -1; k < 6; k++) {
    const idx = k + Math.floor(sc / 330), y = -470 + idx * 330 - sc, p = PAL[((idx % 5) + 5) % 5];
    const g = ctx.createLinearGradient(0, y, 0, y + 290); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-250, y, 500, 290, 26); ctx.fill();
    ell(-200, y + 40, 22, 22, "#ffffffc0", { lw: 0 }); rect(-165, y + 30, 140, 16, "#ffffffa0", { lw: 0 });
    text(["😂", "🔥", "🐶", "💀", "🍕"][((idx % 5) + 5) % 5], 0, y + 160, 110, { font: "Noto Color Emoji" });
    text("♥ " + (12 + ((idx * 37) % 90)) + "K", 170, y + 260, 30, { font: "Nunito", weight: "900", fill: "#fff" });
  }
  rect(-272, -532, 544, 56, "#0e0e14e0", { lw: 0 }); text("14:00", -200, -503, 30, { font: "Nunito", weight: "900", fill: "#fff" });
  // Benachrichtigung fällt rein
  if (o.t0 != null) { const b = pop(t, o.t0, 0.3); if (b > 0) {
    ctx.save(); ctx.translate(0, -340 + (1 - b) * -300); ctx.globalAlpha *= clamp(b);
    rrect(-256, -130, 512, 300, 34, "#f4f2ee", { lw: 0 });
    rrect(-232, -108, 64, 64, 14, "#e8323e", { lw: 0 }); text("!", -200, -76, 50, { font: "Nunito", weight: "900", fill: "#fff" });
    text("WARNUNG · Regierung", -150, -78, 33, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
    text("In 2 Stunden wird die", -232, -8, 37, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
    text("gesamte Menschheit", -232, 42, 37, { font: "Nunito", weight: "900", fill: "#2a1d18", align: "left" });
    text("verschwinden.", -232, 92, 37, { font: "Nunito", weight: "900", fill: "#e8323e", align: "left" });
    ctx.restore(); } }
  // Vollbild-Warnung
  if (o.full) { ctx.save(); ctx.globalAlpha *= clamp(o.full); ctx.fillStyle = "#b0121c"; ctx.fillRect(-272, -532, 544, 1064);
    ctx.globalAlpha *= 0.5 + 0.5 * (Math.sin(t * 8) > 0 ? 1 : 0.6);
    text("⚠", 0, -300, 190, { font: "Noto Color Emoji" });
    text("NOTFALL-", 0, -90, 74, { font: "Nunito", weight: "900", fill: "#fff" }); text("WARNUNG", 0, -10, 74, { font: "Nunito", weight: "900", fill: "#fff" });
    ctx.globalAlpha = clamp(o.full);
    text("In 2 Stunden wird", 0, 110, 40, { font: "Nunito", weight: "900", fill: "#ffe14a" }); text("die gesamte Menschheit", 0, 160, 40, { font: "Nunito", weight: "900", fill: "#ffe14a" }); text("verschwinden.", 0, 210, 40, { font: "Nunito", weight: "900", fill: "#ffe14a" });
    rrect(-180, 330, 360, 90, 45, "#fff", { lw: 0 }); text("OK", 0, 377, 44, { font: "Nunito", weight: "900", fill: "#b0121c" });
    ctx.restore(); }
  // Glanz
  ctx.save(); ctx.globalAlpha = 0.07; shape([[-272, -532], [40, -532], [-272, 100]], "#fff", { lw: 0 }); ctx.restore();
  ctx.restore(); ctx.restore();
  // Hände (Kevins Hoodie)
  const op = { sleeve: CAST.kevin.top, skin: CAST.kevin.skin };
  povArm(-1, cx - 270 * z, cy + 470 * z, "open", op);
  const th = o.thumb || 0; povArm(1, cx + 250 * z - th * 40, cy + 440 * z - th * 70, "open", op);
}
// ---------- Regen / düstere Stimmung (Bildschirm-Overlay) ----------
let RAIN = 0, FLASH = [];
function rainFX(t, r) {
  screen();
  ctx.fillStyle = `rgba(14,20,30,${0.42 * r})`; ctx.fillRect(0, 0, W, H);
  const fg = ctx.createLinearGradient(0, 700, 0, 1600); fg.addColorStop(0, "rgba(120,132,145,0)"); fg.addColorStop(1, `rgba(120,132,145,${0.28 * r})`); ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.lineCap = "round";
  for (let k = 0; k < 320; k++) {
    const sp = 2200 + hash(k, 3, 9) * 1400, L = 50 + hash(k, 4, 9) * 80, y = ((hash(k, 2, 9) * 2300 + t * sp) % 2300) - 150, x = ((hash(k, 1, 9) * 1400 - y * 0.18) % 1400 + 1400) % 1400 - 160;
    ctx.strokeStyle = `rgba(200,215,235,${(0.18 + hash(k, 5, 9) * 0.3) * r})`; ctx.lineWidth = 1.5 + hash(k, 6, 9) * 2.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L * 0.18, y + L); ctx.stroke();
  }
  ctx.restore();
  let f = 0; for (const a of FLASH) { const d = t - a; if (d > 0 && d < 0.6) f = Math.max(f, (d < 0.08 ? 1 : d < 0.16 ? 0.3 : d < 0.24 ? 0.8 : 1 - (d - 0.24) / 0.36) * (1 - d / 0.8)); }
  if (f > 0) { ctx.fillStyle = `rgba(215,225,255,${0.55 * f * r})`; ctx.fillRect(0, 0, W, H); }
}
