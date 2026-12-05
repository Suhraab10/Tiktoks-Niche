// ===== Video 15: Fentanyl – Bus, Körper, Gehirn, Infografiken =====
CAST.mann = { skin: "#e6bf9f", hair: "#4a3a2e", style: "short", top: "#5d6470", topStyle: "hoodie", pants: "#3a3d44", shoes: "#2a2a2a", bw: 1.05, hw: 70, stache: true };
CAST.teen = { skin: "#a8714a", hair: "#2a1d18", style: "curly", top: "#c84b3a", topStyle: "hoodie", pants: "#2f3b55", shoes: "#ece4d6", bw: 1.0, hw: 70 };
CAST.freund = { skin: SKIN, hair: "#d8a85a", style: "cap", cap: "#3a6ab0", top: "#e0b03a", topStyle: "tee", pants: "#3f4f78", shoes: "#2a2a2a", bw: 1.0, hw: 70 };
let GREY = 0;
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const FLOOR = 0;

// ---------- Bus (Innenansicht, Blick auf die Fensterseite) ----------
function bgBus(t, o = {}) {
  const spd = o.speed ?? 900, dark = o.dark || 0;
  // draußen: Himmel + vorbeiziehende Stadt
  sky("#9cc0d8", "#e3e6dc", -1700, -700);
  for (let i = -8; i < 14; i++) {
    const x = ((i * 520 - t * spd) % 9360 + 9360) % 9360 - 3600, h = 500 + hash(i + 40, 1, 9) * 600;
    const col = ["#c9a98a", "#b9c2b0", "#d6b9a0", "#a9b6c2", "#cdbb9a"][Math.abs(i) % 5];
    rect(x, -720 - h, 470, h + 40, col, { lw: 5 });
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) rect(x + 50 + q * 140, -680 - h + 70 + r * 130, 80, 80, "#e9eef0", { lw: 3.5 });
  }
  for (let i = 0; i < 8; i++) { const x = ((i * 1300 - t * spd * 1.6) % 10400 + 10400) % 10400 - 4000; tree(x, -650, 0.8); }
  // Buswand mit Fenstern
  const wall = "#e7e1d3";
  ctx.fillStyle = wall; ctx.fillRect(-4000, -2400, 8000, 700); ctx.fillRect(-4000, -760, 8000, 800);
  for (let i = -4; i <= 4; i++) { rect(i * 900 - 70, -1720, 140, 980, wall, { lw: 6 }); }
  rect(-4000, -1745, 8000, 40, "#c9c1b0", { lw: 5 }); rect(-4000, -770, 8000, 40, "#c9c1b0", { lw: 5 });
  flat([[-4000, -1705], [4000, -1705], [4000, -770], [-4000, -770]], "#bfe0f0", 0.12);
  // Werbestreifen + Haltestangen
  for (let i = -3; i <= 3; i++) { rrect(i * 900 + 160, -2060, 580, 170, 18, ["#f2c94a", "#7fb3d8", "#e88a7a"][Math.abs(i) % 3], { lw: 5 }); text(["NÄCHSTER HALT", "BITTE FESTHALTEN", "LINIE 42"][Math.abs(i) % 3], i * 900 + 450, -1975, 54, { font: "Nunito", weight: "900", fill: "#2a1d18" }); }
  rect(-4000, -2160, 8000, 26, "#d8b440", { lw: 5 });
  for (let i = -4; i <= 4; i++) { const x = i * 900 + 450 + Math.sin(t * 2 + i) * 6; line([[x - 4, -2134], [x, -1990]], { lw: 5 }); ell(x, -1965, 30, 36, null, { lw: 7 }); }
  for (let i = -4; i <= 4; i++) rect(i * 900 - 15, -2140, 30, 2140, "#e8c440", { lw: 5 });
  // Boden
  ctx.fillStyle = "#6f7378"; ctx.fillRect(-4000, 0, 8000, 2000);
  for (let k = -40; k < 40; k++) flatEll(k * 110, 60 + (k % 3) * 40, 14, 6, "#000", 0.12);
  if (dark) { ctx.fillStyle = `rgba(20,24,40,${dark})`; ctx.fillRect(-4000, -3000, 8000, 6000); }
}
function busSeat(x, s = 1, col = "#3f62a8") {
  ctx.save(); ctx.translate(x, FLOOR); ctx.scale(s, s);
  rect(-20, -110, 40, 110, "#8a8f96", { lw: 5 });
  rrect(-150, -560, 70, 460, 24, col, { lw: 6, inner: () => { for (let k = 0; k < 8; k++) flatEll(-115, -520 + k * 55, 12, 8, "#f2c94a", 0.7); } });
  rrect(-160, -170, 330, 70, 22, col, { lw: 6, inner: () => { for (let k = 0; k < 6; k++) flatEll(-120 + k * 55, -135, 12, 8, "#f2c94a", 0.7); } });
  ctx.restore();
}
// Sitzende Figur im Profil (turn > 0 = schaut nach rechts). fold 0..1 = zusammengeklappt
function sitter(sp, o) {
  const c = pose({ x: o.x, y: FLOOR + 55, s: o.s || 1, turn: 0.75, noShadow: true, shin: 1.45, ...o.face });
  c.legL = { a: 1.45, b: -1.5 }; c.legR = { a: 1.35, b: -1.4 };
  const f = o.fold || 0, br = Math.sin(TNOW * (o.breath ?? 1.6)) * (1 - f * 0.7);
  c.lean = lerp(0.05, 0.95, f) + br * 0.015; c.tilt = lerp(0, 0.55, f); c.hdx = f * 30; c.hdy = f * 30;
  c.armL = { a: lerp(0.4, 0.15, f), b: lerp(-1.2, 0, f), h: "open" }; c.armR = { a: lerp(0.5, 0.25, f), b: lerp(-1.1, 0.1, f), h: "open" };
  if (o.arms) Object.assign(c, o.arms);
  Object.assign(c, o.face || {});
  drawChar(c, sp); return c;
}
const manFace = (f, extra = {}) => ({ open: lerp(1, 0.12, f), look: [0.3, 0.9], smile: -0.1, mo: f * 0.12, eyeS: 0.95, pupil: 0.45, ...extra });

// ---------- Röntgen / Infografik-Hintergrund ----------
function bgInfo(t, col = "#10203a", grid = "#2a4a70") {
  ctx.fillStyle = col; ctx.fillRect(-4000, -4000, 8000, 8000);
  ctx.save(); ctx.globalAlpha = 0.35; for (let x = -2000; x <= 2000; x += 120) line([[x, -2000], [x, 2000]], { lw: 2, stroke: grid, wob: 0.6 }); for (let y = -2000; y <= 2000; y += 120) line([[-2000, y], [2000, y]], { lw: 2, stroke: grid, wob: 0.6 }); ctx.restore();
  for (let k = 0; k < 26; k++) { const x = (hash(k, 1, 4) - 0.5) * 1400, y = ((hash(k, 2, 4) * 2400 - t * 40 * (0.5 + hash(k, 3, 4))) % 2400 + 2400) % 2400 - 1200; flatEll(x, y, 4, 4, "#8fd0ff", 0.4); }
}
// Gehirn (Seitenansicht). o.glow: Belohnungszentrum, o.stem: Hirnstamm rot, o.face
function brain(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // Hirnstamm + Kleinhirn
  tube([[40, 120], [60, 260], [70, 380]], 90, 70, o.stem ? `hsl(0,75%,${55 + 10 * Math.sin(TNOW * 8)}%)` : "#e8a0a8", { lw: 6 });
  ell(170, 160, 120, 80, "#e48f9c", { lw: 6, inner: () => { for (let k = 0; k < 5; k++) line([[90, 120 + k * 20], [250, 125 + k * 20]], { lw: 3, stroke: "#b8606e" }); } });
  // Großhirn
  const P = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, r = 1 + 0.04 * Math.sin(a * 7); P.push([Math.cos(a) * 330 * r, Math.sin(a) * 230 * r - 20 - (Math.sin(a) > 0 ? Math.sin(a) * 40 : 0)]); }
  shape(P, o.col || "#f2a7b4", { lw: 7, inner: () => {
    for (let k = 0; k < 9; k++) { const yy = -200 + k * 50; line([[-300, yy], [-200, yy + 20 * Math.sin(k)], [-80, yy - 15], [40, yy + 20], [160, yy - 10], [300, yy + 15]], { lw: 4, stroke: "#c66a7c" }); }
    if (o.glow) { const g = o.glow; ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let r = 0; r < 4; r++) flatEll(-30, 40, 90 + r * 55 * g, 70 + r * 45 * g, "#ffd84a", 0.25 * g); ctx.restore(); }
  } });
  if (o.face) { const f = o.face; for (const sd of [-1, 1]) { if (f.heart) heart(sd * 95, -40, 46 + 6 * Math.sin(TNOW * 10), "#e8323e"); else { ell(sd * 95, -40, 34, 38, "#fbf8f2", { lw: 5 }); flatEll(sd * 95, -34, 14, 14, "#1c1210"); } } line([[-60, 60], [0, 90 + (f.smile || 0) * 30], [60, 60]], { lw: 7 }); }
  ctx.restore();
}
function heart(x, y, r, col) { const P = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, X = 16 * Math.pow(Math.sin(a), 3), Y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); P.push([x + X * r / 16, y + Y * r / 16]); } shape(P, col, { lw: 5 }); }
// Synapse: oben Nervenende, unten Membran mit Rezeptoren
function synapse(t, o = {}) {
  const nR = o.nRec ?? 8, alive = o.alive ?? nR;
  shape([[-700, -1200], [700, -1200], [520, -480], [300, -360], [0, -330], [-300, -360], [-520, -480]], "#d98fd0", { lw: 7, inner: () => { for (let k = 0; k < 9; k++) ell(-380 + k * 95, -480 + (k % 2) * 40, 34, 34, "#f2c6ea", { lw: 4 }); } });
  shape([[-700, 1200], [-700, 320], [-350, 290], [0, 280], [350, 290], [700, 320], [700, 1200]], "#7fb0e0", { lw: 7 });
  const recX = (k) => -560 + k * (1120 / (nR - 1));
  for (let k = 0; k < nR; k++) { const vis = clamp(alive - k, 0, 1); if (vis <= 0) continue; ctx.save(); ctx.globalAlpha *= vis; const x = recX(k), y = 300 + (1 - vis) * 60; shape([[x - 50, y + 60], [x - 50, y - 30], [x - 30, y - 30], [x - 22, y + 20], [x + 22, y + 20], [x + 30, y - 30], [x + 50, y - 30], [x + 50, y + 60]], o.recCol || "#4a7ac4", { lw: 5 }); ctx.restore(); }
  // Opioid-Moleküle fallen in die Rezeptoren
  if (o.drug) { for (let k = 0; k < nR; k++) { if (k >= alive) continue; const u = eio(clamp((o.drug - k * 0.06) / 0.7)); const x = lerp(recX(k) + (hash(k, 1, 2) - 0.5) * 300, recX(k), u), y = lerp(-280 - hash(k, 2, 2) * 300, 300, u); molecule(x, y, 0.8, t + k); } }
  // Dopamin
  if (o.dopa) { const n = Math.floor(160 * o.dopa); for (let k = 0; k < n; k++) { const a = hash(k, 3, 3) * Math.PI * 2, sp = 200 + hash(k, 4, 3) * 900, u = ((t * 0.6 + hash(k, 5, 3)) % 1); const x = Math.cos(a) * sp * u * 1.2, y = -330 + Math.abs(Math.sin(a)) * sp * u; ctx.save(); ctx.globalCompositeOperation = "lighter"; flatEll(x, y, 18, 18, "#ffd84a", 0.9 * (1 - u * 0.5)); flatEll(x, y, 34, 34, "#ffb020", 0.25); ctx.restore(); } }
}
function molecule(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2) * 0.4); for (const [dx, dy] of [[0, 0], [38, -22], [38, 22], [-38, -22], [-38, 22], [0, -44]]) ell(dx, dy, 22, 22, "#e8423e", { lw: 4.5 }); ctx.restore(); }
// Lunge, b = Atemphase 0..1
function lungs(x, y, s, b, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tube([[0, -330], [0, -140]], 46, 46, "#e9d2c4", { lw: 6 }); line([[0, -140], [-90, -60]], { lw: 22, stroke: "#e9d2c4" }); line([[0, -140], [90, -60]], { lw: 22, stroke: "#e9d2c4" });
  const k = 1 + b * 0.16, col = o.col || "#ef8f8f";
  for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd * k, k); shape([[30, -200], [120, -230], [220, -150], [260, 40], [240, 200], [150, 240], [60, 200], [30, 60]], col, { lw: 7, inner: () => { for (let q = 0; q < 6; q++) line([[60, -120 + q * 50], [140, -100 + q * 55], [200, -60 + q * 50]], { lw: 3, stroke: "#c45a62" }); } }); ctx.restore(); }
  ctx.restore();
}
// Zahl-/Balken-Anzeige
function meter(x, y, w, label, val, max, col, unit = "") {
  rrect(x, y, w, 120, 26, "#1a2a44", { lw: 6 });
  rrect(x + 14, y + 66, (w - 28) * clamp(val / max), 38, 14, col, { lw: 0 });
  text(label, x + 24, y + 36, 46, { font: "Nunito", weight: "900", fill: "#fff", align: "left" });
  text(Math.round(val) + unit, x + w - 24, y + 36, 50, { font: "Nunito", weight: "900", fill: col, align: "right" });
}
// Atemkurve (Monitor)
function monitor(t, x, y, w, h, rate, amp, col = "#5ef08a", t0 = 0) {
  rrect(x, y, w, h, 30, "#0c1418", { lw: 7 });
  ctx.save(); ctx.beginPath(); ctx.rect(x + 20, y + 20, w - 40, h - 40); ctx.clip();
  const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120, tt = t - (1 - u) * 6; const r = rate(tt), a = amp(tt); pts.push([x + 20 + u * (w - 40), y + h / 2 - Math.sin(Math.max(0, tt - t0) * r * Math.PI * 2 / 60) * a * h * 0.35]); }
  line(pts, { lw: 8, stroke: col, wob: 0.5 }); ctx.restore();
}
// Sprühflasche Naloxon + Handy mit 112
function naloxon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-60, -60, 120, 260, 30, "#f4f2ee", { lw: 6 }); rect(-34, -150, 68, 90, "#f4f2ee", { lw: 6 }); rrect(-22, -230, 44, 90, 18, "#e9e4da", { lw: 5 }); rect(-60, 10, 120, 90, "#e8423e", { lw: 5 }); text("NALOXON", 0, 55, 30, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore(); }
function phone(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  rrect(-110, -210, 220, 420, 34, "#1c1c22", { lw: 6 }); rect(-92, -180, 184, 360, o.scr || "#2a3a50", { lw: 0 });
  if (o.call) { text("112", 0, -80, 86, { font: "Nunito", weight: "900", fill: "#fff" }); text("Notruf …", 0, -10, 34, { font: "Nunito", weight: "900", fill: "#bfe3f5" }); ell(0, 110, 44, 44, "#e8423e", { lw: 5 }); }
  if (o.rec) { ell(-60, -150, 12, 12, "#e8423e", { lw: 0 }); text("REC", -10, -150, 28, { font: "Nunito", weight: "900", fill: "#fff" }); }
  ctx.restore();
}
