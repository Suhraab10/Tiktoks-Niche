// ===== Video 13: Flugzeug-Welten (Cockpit, Außenansicht, Kabine, Tower, Fluss) =====
Object.assign(CAST, {
  copilot: { skin: "#e9bb98", hair: "#3a2418", style: "bun", top: "#f2f0ea", topStyle: "sweater", pants: "#24304d", shoes: "#2a2a2a", bw: 0.95, lash: true, lips: true, hw: 68, headset: true, tie: true },
  lotse: { skin: "#c98f68", hair: "#2a1d18", style: "short", top: "#5d7088", topStyle: "sweater", pants: "#3a3a3a", shoes: "#2a2a2a", bw: 1.1, hw: 72, headset: true },
  pilot: { skin: "#eec4a2", hair: "#5a3a22", style: "cap", cap: "#24304d", top: "#f2f0ea", topStyle: "sweater", pants: "#24304d", shoes: "#2a2a2a", bw: 1.12, hw: 72, tie: true, stache: true },
  stewardess: { skin: "#f2c9a8", hair: "#c4562a", style: "bun", top: "#c0453a", topStyle: "jacket", pants: "#24304d", shoes: "#2a2a2a", bw: 0.92, lash: true, lips: true, hw: 66 },
});
// Headset / Krawatte als Extra
function crewExtra(c, sp) {
  const old = c.extra;
  c.extra = (R, AL, AR) => {
    if (sp.tie) { const n = R(c.turn * 8, -436); shape([[n[0] - 10, n[1]], [n[0] + 10, n[1]], [n[0] + 14, n[1] + 120], [n[0], n[1] + 140], [n[0] - 14, n[1] + 120]], "#24304d", { lw: 4 }); for (const s of [-1, 1]) { const p = R(s * 64 * (sp.bw || 1), -428); rect(p[0] - 26, p[1] - 6, 52, 14, "#d9b44a", { lw: 3.5 }); } }
    if (sp.headset && c.vis > 0.5) { const h = R(c.turn * 10, -526); const hx = h[0] + c.hdx, hy = h[1] + c.hdy; line([[hx - 78, hy], [hx - 70, hy - 80], [hx, hy - 104], [hx + 70, hy - 80], [hx + 78, hy]], { lw: 9, stroke: "#2a2a2e" }); ell(hx - 76, hy + 6, 18, 28, "#3a3a40", { lw: 4.5 }); ell(hx + 76, hy + 6, 18, 28, "#3a3a40", { lw: 4.5 }); line([[hx - 76, hy + 30], [hx - 40, hy + 64], [hx - 8 + c.turn * 20, hy + 62]], { lw: 5, stroke: "#2a2a2e" }); }
    if (old) old(R, AL, AR);
  };
  return c;
}
function CC(name, o, who, k) { const c = pose(o); if (who) { const m = talk(who, TNOW, k); if (m > 0) c.mo = Math.max(c.mo, m * 0.85); } crewExtra(c, CAST[name]); drawChar(c, CAST[name]); return c; }

// ---------- Flugzeug von der Seite (Nase rechts) ----------
function planeSide(o = {}) {
  const t = TNOW;
  shape([[-560, -70], [-690, -400], [-590, -405], [-430, -70]], "#c8453a", { lw: 6 });
  text("714", -590, -250, 64, { font: "Nunito", weight: "900", fill: "#f4ecdc", rot: -1.2 });
  shape([[-520, 40], [-700, -10], [-640, 0]], "#c8453a", { lw: 5 });
  // ferner Flügel
  shape([[60, -40], [260, -40], [-80, -170], [-180, -170]], "#8a929c", { lw: 5 });
  shape([[-730, -30], [-660, -95], [590, -100], [690, -84], [758, -34], [770, 10], [712, 66], [600, 98], [-560, 98], [-720, 36]], "#f4f1ea", { lw: 6.5, inner: () => {
    ctx.fillStyle = "#3a6ab0"; ctx.fillRect(-760, 16, 1540, 22);
    flat([[-760, 50], [780, 50], [780, 110], [-760, 110]], "#000", 0.08);
  } });
  for (let i = 0; i < 22; i++) rrect(-480 + i * 44, -54, 22, 30, 8, "#5a7f9c", { lw: 3 });
  rect(-560, -70, 44, 110, null, { lw: 4 }); rect(480, -70, 44, 110, null, { lw: 4 });
  shape([[620, -70], [690, -70], [722, -40], [640, -40]], "#3d5468", { lw: 4.5 });
  text("SKYLINE", -60, 72, 46, { font: "Nunito", weight: "900", fill: "#3a6ab0" });
  // naher Flügel + Triebwerk
  shape([[-140, 40], [180, 40], [-260, 230], [-400, 230]], "#a5adb6", { lw: 6 });
  const shake = o.engShake ? Math.sin(t * 60) * 5 : 0;
  rrect(-170 + shake, 120, 300, 104, 46, "#b9c1ca", { lw: 6 }); ell(118 + shake, 172, 18, 48, "#2a2d33", { lw: 5 }); flat([[-170, 196], [120, 196], [120, 222], [-170, 222]], "#000", 0.1);
  if (o.fire) flames(-170, 172, o.fire, t);
}
function flames(x, y, a, t) {
  for (let k = 0; k < 5; k++) { const L = (90 + 50 * Math.sin(t * 17 + k * 2)) * a; shape([[x, y - 36 + k * 16], [x - L * 0.5, y - 50 + k * 18 + Math.sin(t * 23 + k) * 12], [x - L, y - 20 + k * 10], [x - L * 0.6, y + 10 + k * 8]], k % 2 ? "#f2a33a" : "#e8553a", { lw: 4.5, wob: 2.4 }); }
  ell(x - 10, y, 34 * a, 30 * a, "#f6e27a", { lw: 0 });
}
function smokeTrail(x, y, n, a, t, col = "#5a5a60") { for (let k = 0; k < n; k++) { const u = k / n, r = 40 + k * 18; ell(x - 120 - k * 110 + Math.sin(t * 3 + k) * 14, y - k * 10 + Math.cos(t * 2 + k) * 10, r, r * 0.8, col, { lw: 4, alpha: a * (1 - u) * 0.85 }); } }
function cloudSea(t, y0, spd = 400, col = "#f4f1ea", dark = "#d8dee6") {
  ctx.fillStyle = dark; ctx.fillRect(-8000, y0 + 60, 16000, 4000);
  for (let i = 0; i < 40; i++) { const x = ((i * 397 - t * spd) % 6000 + 6000) % 6000 - 3000, r = 140 + hash(i, 1, 1) * 120; ell(x, y0 + hash(i, 2, 2) * 90, r * 1.4, r * 0.7, col, { lw: 4.5 }); }
}
// ---------- Bodenblick durch die Frontscheibe (einfache Perspektive) ----------
const CITY = Array.from({ length: 90 }, (_, i) => { const side = i % 2 ? 1 : -1, h = (k) => hash(i, k, 13); return { X: side * (380 + h(1) * 1600), Z: 300 + h(2) * 9000, w: 140 + h(3) * 200, bh: 60 + h(4) * 320, col: FACADE[i % FACADE.length] }; });
function groundView(o) { // o: h (Höhe), fwd (Vorwärts), bridgeZ
  const f = 900, h = o.h, P = (X, Y, Z) => { const d = Math.max(20, Z - o.fwd); return [X * f / d, (h - Y) * f / d]; };
  ctx.fillStyle = "#8c9a6e"; ctx.fillRect(-6000, 0, 12000, 6000);
  // Fluss
  const rv = []; for (const Z of [o.fwd + 12000, o.fwd + 120]) { const a = P(-300, 0, Z), b = P(300, 0, Z); rv.push(a, b); }
  shape([rv[0], rv[1], rv[3], rv[2]], "#5f8fb0", { lw: 5, inner: () => { for (let k = 0; k < 14; k++) { const Z = ((k * 400 - o.fwd) % 5600 + 5600) % 5600 + 80; const a = P(-120, 0, Z), b = P(40, 0, Z); line([a, b], { lw: 3, stroke: "#d6e6ef" }); } } });
  const L = CITY.map((b) => ({ ...b, Z: ((b.Z - o.fwd) % 9300 + 9300) % 9300 + 200 })).sort((a, b) => b.Z - a.Z);
  for (const b of L) { const p0 = P(b.X - b.w / 2, 0, b.Z + o.fwd), p1 = P(b.X + b.w / 2, b.bh, b.Z + o.fwd), w = p1[0] - p0[0], hh = p0[1] - p1[1]; rect(p0[0], p1[1], w, hh, b.col, { lw: 3.5, inner: w > 40 ? () => { ctx.fillStyle = "#e9eef2"; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) ctx.fillRect(p0[0] + w * (0.12 + c * 0.3), p1[1] + hh * (0.1 + r * 0.22), w * 0.16, hh * 0.12); } : null }); }
  if (o.bridgeZ && o.bridgeZ - o.fwd > 30) { const Z = o.bridgeZ, a = P(-700, 40, Z), b = P(700, 30, Z), c = P(700, 0, Z); rect(a[0], a[1], b[0] - a[0], (c[1] - a[1]) * 0.35, "#b8604a", { lw: 5 }); for (const X of [-160, 160]) { const t0 = P(X, 120, Z), t1 = P(X, 0, Z); rect(t0[0] - 10 * 900 / (Z - o.fwd), t0[1], 20 * 900 / (Z - o.fwd), t1[1] - t0[1], "#b8604a", { lw: 4 }); } }
}
function outsideView(o) { // innerhalb der Scheiben-Clip-Region, Weltkoordinaten Cockpit
  const t = TNOW;
  ctx.save(); ctx.translate(0, -1120); ctx.rotate(o.bank || 0); ctx.translate(0, o.pitch || 0);
  const g = ctx.createLinearGradient(0, -900, 0, 0); g.addColorStop(0, o.dusk ? "#6f8fc0" : "#5f97cf"); g.addColorStop(1, "#cfe2ee"); ctx.fillStyle = g; ctx.fillRect(-4000, -4000, 8000, 4000);
  if (o.mode === "cruise") { ctx.save(); ctx.scale(0.5, 0.5); cloudSea(t, 60, 300); ctx.restore(); for (let i = 0; i < 4; i++) cloud(((i * 700 - t * 120) % 2800 + 2800) % 2800 - 1400, -500 - i * 90, 1.2); }
  else if (o.mode === "ground") groundView(o);
  else if (o.mode === "water") { ctx.fillStyle = "#5f8fb0"; ctx.fillRect(-4000, 0, 8000, 4000); for (let k = 0; k < 18; k++) { const y = 20 + k * k * 6 + ((t * 300) % 60); line([[-3000, y], [3000, y]], { lw: 3, stroke: "#d6e6ef" }); } }
  ctx.restore();
  if (o.splash) { ctx.save(); ctx.globalAlpha = o.splash; ctx.fillStyle = "#d9ecf4"; ctx.fillRect(-4000, -4000, 8000, 8000); ctx.restore(); }
  if (o.drops) for (let i = 0; i < 26; i++) { const x = -950 + hash(i, 1, 4) * 1900, y = -1500 + ((hash(i, 2, 4) * 900 + t * (60 + hash(i, 3, 4) * 140)) % 900); shape([[x, y - 20], [x + 10, y + 8], [x, y + 16], [x - 10, y + 8]], "#e8f3f8", { lw: 3, alpha: o.drops }); line([[x, y - 20], [x, y - 80]], { lw: 3, stroke: "#e8f3f8", alpha: o.drops * 0.6 }); }
}
const PANES = [[[-1000, -1500], [-70, -1560], [-60, -720], [-980, -730]], [[70, -1560], [1000, -1500], [980, -730], [60, -720]], [[1080, -1440], [1600, -1300], [1600, -760], [1090, -740]]];
function screenBox(x, y, w, h, draw) { rrect(x - 10, y - 10, w + 20, h + 20, 10, "#1e2026", { lw: 5 }); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = "#0e1a26"; ctx.fillRect(x, y, w, h); if (draw) draw(x, y, w, h); ctx.restore(); line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], { lw: 4 }); }
function pfd(x, y, w, h, o) { // künstlicher Horizont + Höhe
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-(o.bank || 0)); const p = (o.pitch || 0) * 0.3;
  ctx.fillStyle = "#3f7fc4"; ctx.fillRect(-w, -h * 2 + p, w * 2, h * 2); ctx.fillStyle = "#8a5a32"; ctx.fillRect(-w, p, w * 2, h * 2); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w, p); ctx.lineTo(w, p); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = "#f2c94a"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w / 2 - 70, y + h / 2); ctx.lineTo(x + w / 2 - 20, y + h / 2); ctx.moveTo(x + w / 2 + 20, y + h / 2); ctx.lineTo(x + w / 2 + 70, y + h / 2); ctx.stroke();
  ctx.fillStyle = "#0e1a26"; ctx.fillRect(x + w - 92, y, 92, h); ctx.fillStyle = o.alt < 300 ? "#ff5a4a" : "#7dff8a"; ctx.font = "900 34px Nunito"; ctx.textAlign = "center"; ctx.fillText(Math.max(0, Math.round(o.alt)) + "", x + w - 46, y + h / 2 + 12);
}
function cockpit(o) {
  const t = TNOW;
  ctx.fillStyle = "#454a54"; ctx.fillRect(-3000, -3000, 6000, 6000);
  shape([[-1700, -3200], [1900, -3200], [1700, -1640], [-1500, -1640]], "#3a3f48", { lw: 6 });
  for (let i = 0; i < 40; i++) { const x = -1100 + (i % 10) * 230, y = -2500 + Math.floor(i / 10) * 200; rrect(x, y, 120, 80, 10, i % 7 === 3 ? "#5a8a6a" : "#5a606a", { lw: 4 }); line([[x + 60, y + 40], [x + 60, y + 6]], { lw: 6, stroke: "#d9d9d9" }); }
  rect(-1200, -1700, 2900, 160, "#3a3f48", { lw: 6 });
  for (const P of PANES) { const path = pathOf(P, true); ctx.save(); ctx.clip(path); outsideView(o); ctx.restore(); shape(P, null, { lw: 9, stroke: "#2a2d33" }); flat([P[0], [lerp(P[0][0], P[1][0], 0.35), lerp(P[0][1], P[1][1], 0.35)], [lerp(P[3][0], P[2][0], 0.12), lerp(P[3][1], P[2][1], 0.12)], P[3]], "#ffffff", 0.07); }
  rect(-70, -1580, 140, 880, "#3a3f48", { lw: 6 });
  // Blendschutz mit Warnlampen + Feuergriffen
  shape([[-1250, -740], [1650, -760], [1650, -600], [-1250, -590]], "#2b2e35", { lw: 6 });
  const flash = o.alarm && Math.floor(t * 4) % 2 === 0;
  for (const x of [-620, 640]) { rrect(x - 70, -720, 140, 80, 12, flash ? "#ff3a2a" : "#6a2a26", { lw: 5 }); text("WARNING", x, -680, 26, { font: "Nunito", weight: "900", fill: flash ? "#fff4e0" : "#c9a09a" }); }
  for (const [x, lab, on] of [[-150, "ENG 1", o.fire1], [150, "ENG 2", o.fire2]]) { const pull = (lab === "ENG 2" ? o.pull2 : 0) || 0; rrect(x - 70, -710 + pull * 40, 140, 60, 10, on && Math.floor(t * 5) % 2 ? "#ff3a2a" : "#b8322a", { lw: 5 }); text(lab + " FIRE", x, -680 + pull * 40, 24, { font: "Nunito", weight: "900", fill: "#fff4e0" }); }
  // Instrumententafel
  shape([[-1250, -600], [1650, -600], [1650, 600], [-1250, 600]], "#3a3e46", { lw: 6 });
  const dead = o.dead || 0;
  screenBox(-760, -560, 330, 300, (x, y, w, h) => { pfd(x, y, w, h, o); if (dead) { ctx.fillStyle = `rgba(14,26,38,${dead})`; ctx.fillRect(x, y, w, h); } });
  screenBox(-400, -560, 330, 300, (x, y, w, h) => { ctx.strokeStyle = "#7dff8a"; ctx.lineWidth = 3; for (const r of [80, 150, 220]) { ctx.beginPath(); ctx.arc(x + w / 2, y + h - 20, r, Math.PI, 2 * Math.PI); ctx.stroke(); } ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x + w / 2, y + h - 50); ctx.lineTo(x + w / 2 - 14, y + h - 20); ctx.lineTo(x + w / 2 + 14, y + h - 20); ctx.fill(); if (o.airport) { ctx.fillStyle = "#4ad8ff"; ctx.font = "900 26px Nunito"; ctx.fillText("✈ EDDF 38 km", x + w / 2 + 40, y + 40); } });
  screenBox(-40, -560, 330, 300, (x, y, w, h) => { for (const [i, ok] of [[0, !o.fail1], [1, !o.fire2 && !o.off2]]) { const cx = x + 85 + i * 160, cy = y + 120; ctx.strokeStyle = ok ? "#7dff8a" : "#ff5a4a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 58, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke(); const v = ok ? 0.82 + 0.02 * Math.sin(t * 3 + i) : 0.05; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(Math.PI * (0.8 + 1.4 * v)) * 50, cy + Math.sin(Math.PI * (0.8 + 1.4 * v)) * 50); ctx.stroke(); }
    ctx.font = "900 30px Nunito"; ctx.textAlign = "left"; if (o.fire2 && Math.floor(t * 4) % 2 === 0) { ctx.fillStyle = "#ff5a4a"; ctx.fillText("ENG 2 FIRE", x + 20, y + 230); } if (o.fail1) { ctx.fillStyle = "#ffb03a"; ctx.fillText("ENG 1 FAIL", x + 20, y + 270); } });
  screenBox(330, -560, 330, 300, (x, y, w, h) => pfd(x, y, w, h, o));
  for (let i = 0; i < 18; i++) { const x = -720 + (i % 9) * 150, y = -200 + Math.floor(i / 9) * 110; rrect(x, y, 90, 60, 10, (o.alarm && i % 5 === 0 && flash) ? "#ff7a4a" : "#5a606a", { lw: 4 }); }
  // Schubhebel
  rrect(-160, -10, 320, 400, 20, "#30343b", { lw: 6 });
  for (const i of [0, 1]) { const push = o.throttle || 0; tube([[-60 + i * 120, 300], [-60 + i * 120, 120 - push * 80]], 26, 26, "#2a2a2e", { lw: 4.5 }); rrect(-100 + i * 120, 80 - push * 80, 80, 50, 14, "#d9d9d9", { lw: 4.5 }); }
  // Steuerhorn
  tube([[-420, 900], [-420, -100]], 80, 70, "#2a2a2e", { lw: 6 });
  const yb = o.yoke || 0;
  ctx.save(); ctx.translate(-420, -130 + yb * 60); ctx.scale(1.35, 1.35); ctx.rotate(-(o.bank || 0) * 0.6);
  tube([[-170, -60], [-160, 30], [160, 30], [170, -60]], 64, 64, "#2a2a2e", { lw: 6 }); rrect(-80, -20, 160, 90, 20, "#3a3a40", { lw: 5 }); text("714", 0, 26, 34, { font: "Nunito", weight: "900", fill: "#c9cdd4" });
  if (o.ptt) ell(150, -70, 16, 16, "#ff5a4a", { lw: 4 });
  ctx.restore();
  // Copilotin
  if (!o.noCo) { const c = pose(Object.assign({ x: 640, y: -330, s: 1.65, turn: -0.55, look: [-0.7, 0], smile: 0.3, thigh: 0.3, shin: 0.6, armL: { a: -0.3, b: -0.9, h: "open" }, armR: { a: 0.3, b: -0.4, h: "open" } }, o.co || {})); idle(c, t, 7); CC("copilot", c, "C");
    const top = c.y - 175 * c.s; shape([[c.x - 330 * c.s, top], [c.x + 900, top - 30], [c.x + 900, top + 2000], [c.x - 380 * c.s, top + 2000]], "#30343b", { lw: 6 }); rrect(c.x - 250 * c.s, top + 40, 220, 90, 14, "#5a606a", { lw: 4 }); }
}
// Hände am Steuerhorn (Bildschirmkoordinaten aus Welt berechnen)
function toScreen(x, y) { const p = ctx.getTransform().transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }
function pilotHands(o = {}) {
  const yb = o.yoke || 0, b = (o.bank || 0) * 0.6;
  const L = o.L || toScreen(-420 - Math.cos(b) * 230, -130 + yb * 60 - 50 + Math.sin(b) * 230);
  const R = o.R || toScreen(-420 + Math.cos(b) * 230, -130 + yb * 60 - 50 - Math.sin(b) * 230);
  screen();
  const sl = { sleeve: "#24304d", cuff: true, vis: 1 };
  if (!o.noL) povArm(-1, L[0], L[1], o.poseL || "fist", sl);
  if (!o.noR) povArm(1, R[0], R[1], o.poseR || "fist", sl);
}
// ---------- Kabine (Blick nach hinten den Gang entlang) ----------
function cabin(o) {
  const t = TNOW;
  ctx.fillStyle = "#e7e1d4"; ctx.fillRect(-3000, -3000, 6000, 6000);
  shape([[-1400, -1700], [1400, -1700], [420, -1000], [-420, -1000]], "#d9d2c2", { lw: 6 });
  for (const s of [-1, 1]) {
    shape([[s * 1400, -1700], [s * 420, -1000], [s * 420, -740], [s * 1400, -1160]], "#ece6da", { lw: 6 });
    for (let k = 0; k < 5; k++) { const u = k / 5; rrect(s * lerp(1250, 470, u) - 30, lerp(-1080, -820, u), 60, 90 - k * 10, 20, "#9fc3d8", { lw: 4 }); }
  }
  shape([[-420, -1000], [420, -1000], [1400, 1200], [-1400, 1200]], "#8a7a9a", { lw: 6 });
  shape([[-90, -1000], [90, -1000], [300, 1200], [-300, 1200]], "#6a5a7a", { lw: 4 });
  const rows = 5;
  for (let r = rows - 1; r >= 0; r--) {
    const sc = 1 - r * 0.15, yb = 520 - r * 300 * (1 - r * 0.06);
    for (const s of [-1, 1]) for (const i of [0, 1]) {
      const x = s * (210 + i * 290) * sc, idx = r * 4 + (s > 0 ? 2 : 0) + i, ex = EXTRA[idx % EXTRA.length];
      rrect(x - 125 * sc, yb - 560 * sc, 250 * sc, 470 * sc, 40 * sc, "#3d5a8a", { lw: 5 });
      rrect(x - 105 * sc, yb - 560 * sc, 210 * sc, 70 * sc, 24 * sc, "#e8e2d4", { lw: 4 });
      const p = pose({ x, y: yb + 60 * sc, s: 0.95 * sc, noShadow: true, thigh: 0.3, shin: 0.6, look: [-x / 2000, 0.2], blinkSeed: idx });
      if (o.mood === "calm") { p.smile = 0.4; p.mo = idx % 3 === 0 ? 0.25 * Math.abs(Math.sin(t * 6 + idx)) : 0; idle(p, t, idx); }
      else if (o.mood === "panic") { p.eyeS = 1.3; p.pupil = 0.5; p.browUp = 1; p.mo = 0.7 + 0.25 * Math.sin(t * 12 + idx); p.smile = -0.5; p.armL = { a: -2.6 - 0.2 * Math.sin(t * 9 + idx), b: -0.4, h: "open" }; p.armR = { a: 2.6 + 0.2 * Math.sin(t * 9 + idx), b: 0.4, h: "open" }; p.hdx = Math.sin(t * 25 + idx) * 6; }
      else if (o.mood === "brace") { p.hdy = 50; p.tilt = 0.1 * s; p.open = 0.1; p.armL = { a: -2.9, b: -1.2, h: "open" }; p.armR = { a: 2.9, b: 1.2, h: "open" }; p.brow = -0.6; }
      else if (o.mood === "up") { p.eyeS = 1.15; p.browUp = 0.8; p.look = [0, -1]; p.mo = 0.15; p.smile = -0.1; }
      else if (o.mood === "joy") { p.smile = 1; p.teeth = 1; p.mo = 0.35 + 0.2 * Math.sin(t * 8 + idx); p.armL = { a: -2.5, b: -0.5, h: "fist" }; p.armR = { a: 2.5 + 0.2 * Math.sin(t * 7 + idx), b: 0.5, h: "fist" }; p.hop = Math.abs(Math.sin(t * 6 + idx)) * 10; }
      drawChar(p, ex);
      rrect(x - 135 * sc, yb - 30 * sc, 270 * sc, 90 * sc, 30 * sc, "#33507e", { lw: 5 });
      if (o.masks) { const sw = Math.sin(t * 3 + idx) * 0.25 * o.masks; const top = yb - 820 * sc, L = 200 * sc * o.masks; ctx.save(); ctx.translate(x + 60 * sc, top); ctx.rotate(sw); line([[0, 0], [0, L]], { lw: 3, stroke: "#f6f1e6" }); ell(0, L + 20 * sc, 28 * sc, 24 * sc, "#f2c94a", { lw: 4 }); ctx.restore(); }
    }
  }
}
// ---------- Tower ----------
function towerRoom(o) {
  const t = TNOW;
  ctx.fillStyle = "#3a4558"; ctx.fillRect(-3000, -3000, 6000, 6000);
  shape([[-1500, -1700], [1500, -1700], [1500, -650], [-1500, -650]], "#a9c6da", { lw: 7, inner: () => {
    for (let i = 0; i < 22; i++) { const x = -1500 + i * 140, hh = 180 + hash(i, 3, 9) * 420; rect(x, -650 - hh, 120, hh, ["#7f93a8", "#8fa0b0", "#6f8296"][i % 3], { lw: 4 }); }
    ctx.fillStyle = "#5f8fb0"; ctx.fillRect(-1500, -740, 3000, 90);
    if (o.plane) { ctx.save(); ctx.translate(400 - (t % 10) * 30, -1200 + (t % 10) * 20); ctx.scale(0.12, 0.12); ctx.rotate(0.15); planeSide({ fire: 1 }); ctx.restore(); }
  } });
  for (const x of [-700, 0, 700]) rect(x - 20, -1700, 40, 1050, "#2c3546", { lw: 5 });
  if (o.mid) o.mid();
  shape([[-1500, -300], [1500, -300], [1500, 1200], [-1500, 1200]], "#4a5262", { lw: 6 });
  screenBox(-480, -600, 520, 300, (x, y, w, h) => { const cx = x + w / 2, cy = y + h / 2; ctx.strokeStyle = "#3dff7a"; ctx.lineWidth = 3; for (const r of [50, 100, 150]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); } const a = t * 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 200, cy + Math.sin(a) * 200); ctx.stroke(); ctx.fillStyle = Math.floor(t * 4) % 2 ? "#ff5a4a" : "#ffd04a"; ctx.beginPath(); ctx.arc(cx + 70, cy - 40, 12, 0, 7); ctx.fill(); ctx.font = "900 26px Nunito"; ctx.fillText("714 SQ7700", cx + 90, cy - 50); });
}
// ---------- Fluss + Stadt (Seitenansicht) ----------
function riverSide(o = {}) {
  const t = TNOW;
  sky("#6fa2d2", "#dfe9ee", -3000, -200);
  cloud(-600, -1500, 1.4); cloud(900, -1300, 1.1);
  for (let i = -14; i <= 14; i++) { const hh = 300 + hash(i, 5, 5) * 700, x = i * 260; rect(x - 110, -150 - hh, 220, hh, ["#9aa8b8", "#b0b9c4", "#8b99aa", "#a8a29a"][(i + 20) % 4], { lw: 5, inner: () => { for (let r = 0; r < hh / 90 - 1; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = "#e9eef2"; ctx.fillRect(x - 80 + c * 60, -150 - hh + 40 + r * 90, 32, 44); } } }); }
  rect(-5000, -170, 10000, 60, "#7d8b62", { lw: 5 });
  ctx.fillStyle = "#5f8fb0"; ctx.fillRect(-6000, -110, 12000, 4000);
  for (let k = 0; k < 22; k++) { const y = -80 + k * k * 4 + k * 20, x0 = ((k * 233 + t * 40) % 600) - 3000; for (let x = x0; x < 3000; x += 600) line([[x, y], [x + 160, y]], { lw: 4, stroke: "#d6e6ef" }); }
  if (o.bridge !== undefined) { const bx = o.bridge; rect(bx - 1600, -520, 3200, 70, "#b8604a", { lw: 6 }); for (const s of [-700, 700]) { rect(bx + s - 40, -1100, 80, 1000, "#b8604a", { lw: 6 }); for (let k = 1; k < 8; k++) line([[bx + s, -1080], [bx + s + (s > 0 ? -1 : 1) * k * 85, -520]], { lw: 3, stroke: "#5a3a2a" }); } }
}
function splash(x, y, s, u) { // u: 0..1 Fortschritt
  if (u <= 0 || u >= 1) return; const a = 1 - u;
  for (let k = 0; k < 14; k++) { const an = -Math.PI * (0.1 + 0.8 * (k / 13)), r = (200 + 500 * u) * s * (0.6 + hash(k, 1, 6) * 0.6); ell(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.9, (90 + 140 * u) * s, (80 + 110 * u) * s, k % 2 ? "#e8f3f8" : "#b9d8e8", { lw: 5, alpha: a }); }
  for (let k = 0; k < 20; k++) { const an = -Math.PI * hash(k, 2, 6), r = 900 * u * s * (0.5 + hash(k, 3, 6)); ell(x + Math.cos(an) * r, y + Math.sin(an) * r - 300 * u * s * (1 - u), 20 * s, 24 * s, "#e8f3f8", { lw: 3.5, alpha: a }); }
}
function boat(x, y, s, t) { ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x) * 8); ctx.scale(s, s); shape([[-200, -40], [220, -40], [170, 50], [-170, 50]], "#e06a3a", { lw: 6 }); rect(-90, -130, 180, 90, "#f4f1ea", { lw: 5 }); rect(-60, -110, 50, 40, "#5a7f9c", { lw: 4 }); line([[40, -130], [40, -220]], { lw: 5 }); ell(40, -230, 16, 16, Math.floor(t * 4) % 2 ? "#4ab0ff" : "#ff5a4a", { lw: 4 }); ctx.restore(); }
