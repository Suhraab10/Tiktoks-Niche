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
// ---------- Außenwelt durch die Frontscheibe ----------
function polyPath(P) { const p = new Path2D(); p.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) p.lineTo(P[i][0], P[i][1]); p.closePath(); return p; }
function palm(x, y, s, bend = 0.2, t = 0, broken = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(t * 1.3 + x) * 0.04, top = [bend * 260 + sw * 300, -520 + (broken ? 260 : 0)];
  tube([[0, 0], [bend * 80, -200], top], 46, 30, "#9a6a3e", { lw: 5 });
  if (!broken) for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.55 + sw; const L = 230 + (k % 2) * 40; shape([top, [top[0] + Math.cos(a - 0.2) * L * 0.6, top[1] + Math.sin(a - 0.2) * L * 0.6 - 20], [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L + 60 * Math.abs(Math.cos(a))], [top[0] + Math.cos(a + 0.2) * L * 0.6, top[1] + Math.sin(a + 0.2) * L * 0.6 + 10]], k % 2 ? "#4f9a4a" : "#3f8a42", { lw: 4.5 }); }
  else shape([[top[0] - 30, top[1]], [top[0] + 30, top[1]], [top[0] + 10, top[1] - 40]], "#c79a6a", { lw: 4 });
  ctx.restore();
}
// Insel in der Ferne (Bildmitte = Horizont), D = Entfernung, h = Flughöhe
function islandFar(D, h, t) {
  const f = 900, w = 7000 * f / D, y = Math.max(4, h * f / D * 0.25); ctx.save(); ctx.translate(-560, 0);
  ell(0, y, w * 0.62, w * 0.07 + 3, "#e9d39a", { lw: Math.min(6, 2 + w / 200) });
  shape([[-w * 0.45, y], [-w * 0.25, y - w * 0.12], [0, y - w * 0.18], [w * 0.22, y - w * 0.1], [w * 0.42, y]], "#3f8a42", { lw: Math.min(6, 2 + w / 200) });
  if (w > 140) for (let k = 0; k < 6; k++) palm(-w * 0.4 + k * w * 0.16, y - w * 0.02, w / 2200, (k % 2 ? 0.2 : -0.15), t);
  ctx.restore();
}
function oceanFloor(o, t) {
  ctx.fillStyle = "#2f6f9a"; ctx.fillRect(-6000, 0, 12000, 6000);
  const f = 900, h = Math.max(30, o.h || 400);
  for (let k = 0; k < 40; k++) { const Z = ((k * 160 - t * (o.spd || 900)) % 6400 + 6400) % 6400 + 120, y = h * f / Z; if (y > 3000) continue; const w = 50000 / Z; for (let i = -3; i <= 3; i++) { const x = (i * 700 + hash(k, i + 9, 3) * 400) * f / Z; line([[x - w, y], [x + w, y]], { lw: Math.max(1.5, 4 - Z / 1600), stroke: "#cfe6f2", alpha: 0.7 }); } }
}
function outsideView(o) {
  const t = TNOW;
  ctx.save(); ctx.translate(0, -1260); ctx.rotate(o.bank || 0); ctx.translate(0, o.pitch || 0);
  const g = ctx.createLinearGradient(0, -1200, 0, 0); g.addColorStop(0, "#4f8fd0"); g.addColorStop(1, "#d8ebf4"); ctx.fillStyle = g; ctx.fillRect(-6000, -6000, 12000, 6000);
  const m = o.mode || "sky";
  if (m === "sky") { for (let i = 0; i < 10; i++) { const y = ((i * 340 - t * (o.fall || 200)) % 3400 + 3400) % 3400 - 1700; cloud(-1500 + hash(i, 1, 5) * 3000, y, 2.4 + hash(i, 2, 5) * 1.6, "#eef2f6"); } }
  if (m === "ocean" || m === "beach") { ctx.fillStyle = "#3b7eaa"; ctx.fillRect(-6000, 0, 12000, 40); oceanFloor(o, t); if (o.isl) islandFar(o.isl, o.h || 400, t); }
  if (m === "wreck") { ctx.fillStyle = "#3b7eaa"; ctx.fillRect(-6000, -40, 12000, 6000); for (let k = 0; k < 8; k++) line([[-3000, -20 + k * 26], [3000, -20 + k * 26]], { lw: 3, stroke: "#cfe6f2", alpha: 0.5 }); ctx.fillStyle = "#e9d39a"; ctx.fillRect(-6000, 160, 12000, 6000); palm(-900, 260, 1.4, 0.3, t); palm(700, 300, 1.7, -0.25, t); palm(1300, 240, 1.2, -0.1, t, 1); }
  ctx.restore();
  if (m === "beach") { // Strand rast heran
    const u = o.rush || 0; ctx.save(); ctx.translate(0, -1260 + (o.pitch || 0)); ctx.fillStyle = "#e9d39a"; const y = lerp(80, -200, u); ctx.fillRect(-6000, y + 300 * (1 - u), 12000, 6000);
    for (let k = 0; k < 5; k++) palm(-2100 + k * 1050 + (k % 2) * 200, y + 320 * (1 - u), 0.6 + u * 1.3, k % 2 ? 0.2 : -0.2, t);
    ctx.restore();
  }
  if (o.splash) { ctx.save(); ctx.globalAlpha = o.splash; ctx.fillStyle = "#e2cf9a"; ctx.fillRect(-6000, -6000, 12000, 12000); ctx.restore(); }
}
// ---------- realistisches Cockpit ----------
const WIN = [[[-1090, -1700], [-95, -1745], [-85, -860], [-1060, -880]], [[95, -1745], [1090, -1700], [1060, -880], [85, -860]],
  [[-1600, -1600], [-1150, -1690], [-1120, -880], [-1600, -820]], [[1150, -1690], [1600, -1600], [1600, -820], [1120, -880]]];
const PANEL = "#5c6775", PANEL2 = "#4b5562", KNOB = "#1c2026";
function btnGrid(x0, y0, cols, rows, bw, bh, gx, gy, seed, o, density = 0.55) {
  const t = TNOW;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * gx, y = y0 + r * gy, h1 = hash(c + seed, r, 21), h2 = hash(c, r + seed, 22);
    ctx.fillStyle = KNOB; ctx.fillRect(x, y, bw, bh); ctx.strokeStyle = "#0e1013"; ctx.lineWidth = 3; ctx.strokeRect(x, y, bw, bh);
    let col = h1 < 0.25 ? "#e8e6d8" : h1 < 0.33 ? "#7dff8a" : h1 < 0.4 ? "#ffb03a" : null;
    if (o.alarm && h2 < density && (Math.floor(t * (3 + h1 * 3) + h2 * 4) % 2 === 0)) col = "#ff2a1e";
    else if (o.alarm && h2 < density) col = "#6a1712";
    if (o.dead && h2 < 0.8) col = col === "#ff2a1e" || col === "#6a1712" ? "#3a1a18" : null;
    if (col) { ctx.fillStyle = col; ctx.fillRect(x + bw * 0.14, y + bh * 0.2, bw * 0.72, bh * 0.32); if (col === "#ff2a1e") { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillRect(x - 6, y - 6, bw + 12, bh + 12); ctx.restore(); } }
    if (h1 > 0.82) { ctx.fillStyle = "#c9ccd2"; ctx.fillRect(x + bw / 2 - 5, y - 14, 10, 18); }
  }
}
function knob(x, y, r) { ctx.fillStyle = "#16191d"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = "#3a3f46"; ctx.beginPath(); ctx.arc(x, y, r * 0.65, 0, 7); ctx.fill(); ctx.strokeStyle = "#d8d8d8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.6); ctx.stroke(); }
function led(str, x, y, size, col = "#ffb03a") { ctx.fillStyle = "#0a0c0e"; ctx.fillRect(x - 6, y - size * 0.9, str.length * size * 0.62 + 12, size * 1.15); ctx.fillStyle = col; ctx.font = `900 ${size}px Nunito`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillText(str, x, y); }
function screenBox(x, y, w, h, draw) { ctx.fillStyle = "#15181c"; ctx.fillRect(x - 16, y - 16, w + 32, h + 32); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = "#05080c"; ctx.fillRect(x, y, w, h); if (draw) draw(x, y, w, h); ctx.restore(); ctx.strokeStyle = "#2a2e34"; ctx.lineWidth = 4; ctx.strokeRect(x - 16, y - 16, w + 32, h + 32); }
function pfd(x, y, w, h, o) {
  const alt = o.alt ?? 10000;
  ctx.save(); ctx.translate(x + w * 0.45, y + h / 2); ctx.rotate(-(o.bank || 0)); const p = (o.pitch || 0) * 0.25;
  ctx.fillStyle = "#2f7fd0"; ctx.fillRect(-w, -h * 2 + p, w * 2, h * 2); ctx.fillStyle = "#9a5a2a"; ctx.fillRect(-w, p, w * 2, h * 2); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w, p); ctx.lineTo(w, p); for (let k = -3; k <= 3; k++) { if (!k) continue; ctx.moveTo(-30, p + k * 30); ctx.lineTo(30, p + k * 30); } ctx.stroke(); ctx.restore();
  ctx.strokeStyle = "#ffd400"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w * 0.45 - 90, y + h / 2); ctx.lineTo(x + w * 0.45 - 25, y + h / 2); ctx.moveTo(x + w * 0.45 + 25, y + h / 2); ctx.lineTo(x + w * 0.45 + 90, y + h / 2); ctx.stroke();
  ctx.fillStyle = "rgba(20,24,30,.85)"; ctx.fillRect(x, y, 70, h); ctx.fillRect(x + w - 90, y, 90, h);
  ctx.font = "900 26px Nunito"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText(String(Math.round(o.spd ?? 250)), x + 35, y + h / 2 + 8);
  ctx.fillStyle = alt < 500 ? "#ff3a2a" : "#7dff8a"; ctx.fillText(String(Math.max(0, Math.round(alt))), x + w - 45, y + h / 2 + 8);
  if (o.alarm && Math.floor(TNOW * 4) % 2) { ctx.fillStyle = "#ff3a2a"; ctx.font = "900 30px Nunito"; ctx.fillText(alt < 600 ? "PULL UP" : "STALL", x + w * 0.45, y + 40); }
}
function ecam(x, y, w, h, o) {
  const t = TNOW;
  for (let i = 0; i < 2; i++) { const cx = x + 80 + i * 170, cy = y + 90, ok = i === 0 ? !o.fail1 : !(o.fire2 || o.off2); ctx.strokeStyle = ok ? "#7dff8a" : "#ff3a2a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 55, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke(); const v = ok ? 0.85 : 0.04 + 0.02 * Math.sin(t * 9); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(Math.PI * (0.8 + 1.4 * v)) * 48, cy + Math.sin(Math.PI * (0.8 + 1.4 * v)) * 48); ctx.stroke(); ctx.fillStyle = ok ? "#7dff8a" : "#ff3a2a"; ctx.font = "900 22px Nunito"; ctx.textAlign = "center"; ctx.fillText(ok ? "92.4" : "XX", cx, cy + 40); }
  const L = []; if (o.fire2) L.push("ENG 2 FIRE"); if (o.fail1) L.push("ENG 1 FAIL"); if (o.fail1 && (o.fire2 || o.off2)) L.push("DUAL ENG FAILURE"); if (o.alarm) L.push("HYD SYS LO PR", "GEN 1+2 OFF");
  ctx.font = "900 26px Nunito"; ctx.textAlign = "left"; L.forEach((s, i) => { ctx.fillStyle = i < 3 ? (Math.floor(t * 4 + i) % 2 ? "#ff3a2a" : "#ff8a7a") : "#ffb03a"; ctx.fillText(s, x + 20, y + 200 + i * 32); });
}
function ndDisp(x, y, w, h, o) { const cx = x + w / 2, cy = y + h - 30; ctx.strokeStyle = "#e8e8e8"; ctx.lineWidth = 2.5; for (const r of [90, 180, 250]) { ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); } ctx.fillStyle = "#ffd400"; ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(cx - 14, cy); ctx.lineTo(cx + 14, cy); ctx.fill(); ctx.fillStyle = "#4ad8ff"; ctx.font = "900 22px Nunito"; ctx.textAlign = "center"; ctx.fillText(o.isl ? "◇ ISLAND" : "NO AIRPORT", cx + 40, y + 60); ctx.fillStyle = "#7dff8a"; ctx.fillText("GS 230  TAS 241", cx, y + 26); }
function cockpit(o) {
  const t = TNOW, A = !!o.alarm;
  ctx.fillStyle = "#353b43"; ctx.fillRect(-4000, -4000, 8000, 8000);
  // Overhead-Panel (Trapez, viele Module)
  ctx.fillStyle = PANEL; ctx.fill(polyPath([[-1650, -3600], [1650, -3600], [1300, -1780], [-1300, -1780]]));
  for (let r = 0; r < 9; r++) { const y = -3450 + r * 180, w = lerp(1550, 1250, (r + 1) / 9); ctx.strokeStyle = "#3e4752"; ctx.lineWidth = 4; ctx.strokeRect(-w, y - 20, w * 2, 170); btnGrid(-w + 30, y, Math.floor((w * 2 - 40) / 92), 2, 66, 46, 92, 74, r * 7, o, 0.6); }
  // Fensterrahmen + Scheiben
  ctx.fillStyle = "#4a535f"; ctx.fillRect(-1700, -1800, 3400, 980);
  for (const P of WIN) { ctx.save(); ctx.clip(polyPath(P)); outsideView(o); ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(-2000, -2000, 4000, 4000); ctx.restore(); ctx.strokeStyle = "#20252b"; ctx.lineWidth = 16; ctx.lineJoin = "round"; ctx.stroke(polyPath(P)); }
  if (o.crack) cracks(o.crack);
  // Blendschutz + FCU
  ctx.fillStyle = "#24282e"; ctx.fill(polyPath([[-1700, -890], [1700, -890], [1650, -650], [-1650, -650]]));
  ctx.fillStyle = PANEL2; ctx.fillRect(-560, -860, 1120, 170); led("250", -520, -760, 40); led("HDG 090", -350, -760, 40); led("ALT " + Math.max(0, Math.round(o.alt ?? 10000)), -60, -760, 40); led("V/S -" + (o.vs ?? 2400), 290, -760, 40);
  for (let i = 0; i < 5; i++) knob(-460 + i * 230, -715, 22); btnGrid(-540, -700, 12, 1, 60, 26, 92, 0, 3, o, 0.7);
  for (const s of [-1, 1]) { const x = s * 820; const on = A && Math.floor(t * 4) % 2 === 0;
    ctx.fillStyle = on ? "#ff2a1e" : "#5a1410"; ctx.fillRect(x - 90, -860, 180, 80); ctx.fillStyle = on ? "#fff" : "#c08a84"; ctx.font = "900 26px Nunito"; ctx.textAlign = "center"; ctx.fillText("MASTER", x, -828); ctx.fillText("WARN", x, -798);
    ctx.fillStyle = A ? "#ffb03a" : "#5a4410"; ctx.fillRect(x - 90, -770, 180, 70); ctx.fillStyle = "#2a1a08"; ctx.fillText("CAUTION", x, -726);
    btnGrid(x + s * 140 - 160, -860, 4, 2, 60, 40, 80, 70, 40 + s, o, 0.7); }
  // Hauptpanel
  ctx.fillStyle = PANEL; ctx.fill(polyPath([[-1700, -650], [1700, -650], [1700, 400], [-1700, 400]]));
  screenBox(-1160, -600, 300, 300, (x, y, w, h) => pfd(x, y, w, h, o)); screenBox(-820, -600, 300, 300, (x, y, w, h) => ndDisp(x, y, w, h, o));
  screenBox(-170, -600, 340, 330, (x, y, w, h) => ecam(x, y, w, h, o));
  screenBox(520, -600, 300, 300, (x, y, w, h) => ndDisp(x, y, w, h, o)); screenBox(860, -600, 300, 300, (x, y, w, h) => pfd(x, y, w, h, o));
  if (o.dead) { ctx.fillStyle = `rgba(5,8,12,${o.dead})`; for (const x of [-1160, -820, 520, 860]) ctx.fillRect(x - 4, -604, 308, 308); ctx.fillRect(-174, -604, 348, 338); }
  btnGrid(-1160, -250, 7, 2, 70, 44, 94, 70, 11, o, 0.6); btnGrid(520, -250, 7, 2, 70, 44, 94, 70, 12, o, 0.6);
  // Fahrwerkshebel + Standby
  ctx.fillStyle = "#15181c"; ctx.beginPath(); ctx.arc(-380, -150, 52, 0, 7); ctx.fill(); ctx.fillStyle = "#2f7fd0"; ctx.beginPath(); ctx.arc(-380, -150, 40, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#9a5a2a"; ctx.beginPath(); ctx.arc(-380, -150, 40, 0, Math.PI); ctx.fill();
  ctx.fillStyle = "#c9ccd2"; ctx.fillRect(260, -250, 24, 160); ctx.fillStyle = A && Math.floor(t * 4) % 2 ? "#ff2a1e" : "#8a1a14"; ctx.fillRect(230, -260, 84, 40); ctx.fillStyle = "#fff"; ctx.font = "900 20px Nunito"; ctx.textAlign = "center"; ctx.fillText("GEAR", 272, -232);
  // Mittelkonsole mit Schubhebeln + Funkpanels
  ctx.fillStyle = PANEL2; ctx.fill(polyPath([[-300, 80], [300, 80], [420, 1600], [-420, 1600]]));
  for (const i of [0, 1]) { ctx.fillStyle = "#1c2026"; ctx.fillRect(-150 + i * 170, 130, 130, 300); ctx.fillStyle = "#c9ccd2"; ctx.fillRect(-140 + i * 170, 200 - (o.throttle || 0) * 60, 110, 56); }
  btnGrid(-280, 470, 6, 6, 66, 40, 92, 66, 30, o, 0.5); led("118.700", -240, 920, 34, "#ffb03a"); led("121.500", 40, 920, 34, "#ffb03a");
  // Steuerhorn (links)
  tube([[-620, 1400], [-620, 0]], 90, 80, "#22262b", { lw: 6 });
  const yb = o.yoke || 0; ctx.save(); ctx.translate(-620, -40 + yb * 70); ctx.scale(1.45, 1.45); ctx.rotate(-(o.bank || 0) * 0.6 + (o.yokeShake || 0) * Math.sin(t * 40) * 0.05);
  tube([[-190, -80], [-175, 30], [175, 30], [190, -80]], 70, 70, "#22262b", { lw: 6 }); rrect(-90, -30, 180, 100, 20, "#33383f", { lw: 5 }); ctx.fillStyle = "#c9ccd2"; ctx.font = "900 24px Nunito"; ctx.textAlign = "center"; ctx.fillText("714", 0, 30);
  ctx.restore();
  // Copilotin rechts
  if (!o.noCo) { const c = pose(Object.assign({ x: 780, y: -330, s: 1.65, turn: -0.55, look: [-0.7, 0], smile: 0.3, thigh: 0.3, shin: 0.6, armL: { a: -0.3, b: -0.9, h: "open" }, armR: { a: 0.3, b: -0.4, h: "open" } }, o.co || {})); idle(c, t, 7); CC("copilot", c, "C");
    const top = c.y - 175 * c.s; ctx.fillStyle = "#2c3138"; ctx.fill(polyPath([[c.x - 330 * c.s, top], [c.x + 1200, top - 30], [c.x + 1200, top + 2000], [c.x - 380 * c.s, top + 2000]])); btnGrid(c.x - 300 * c.s, top + 40, 4, 3, 60, 40, 84, 64, 50, o, 0.5); }
  if (o.leaves) { palm(-700, -880, 2.4, 0.9, t, 0); }
  if (o.smoke) { for (let k = 0; k < 8; k++) ell(-900 + k * 260 + Math.sin(t * 0.7 + k) * 60, -1500 + Math.sin(t * 0.5 + k * 2) * 120 - ((t * 40 + k * 50) % 300), 320, 200, "#8a8a8a", { lw: 0, alpha: 0.18 * o.smoke }); }
}
function cracks(a) { const c = [-600, -1300]; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#f4f8fb"; ctx.lineWidth = 4; for (let k = 0; k < 11; k++) { const an = k / 11 * 6.283 + hash(k, 1, 31); let x = c[0], y = c[1]; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 5; s++) { x += Math.cos(an + (hash(k, s, 32) - 0.5)) * 110; y += Math.sin(an + (hash(k, s, 33) - 0.5)) * 110; ctx.lineTo(x, y); } ctx.stroke(); } for (const r of [60, 150]) { ctx.beginPath(); for (let k = 0; k <= 12; k++) { const an = k / 12 * 6.283; ctx.lineTo(c[0] + Math.cos(an) * r * (0.8 + hash(k, r, 34) * 0.4), c[1] + Math.sin(an) * r * (0.8 + hash(k, r, 35) * 0.4)); } ctx.stroke(); } ctx.restore(); }
function toScreen(x, y) { const p = ctx.getTransform().transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }
function pilotHands(o = {}) {
  const yb = o.yoke || 0, b = (o.bank || 0) * 0.6 - (o.yokeShake || 0) * Math.sin(TNOW * 40) * 0.05;
  const L = o.L || toScreen(-620 - Math.cos(b) * 270, -40 + yb * 70 - 100 + Math.sin(b) * 270);
  const R = o.R || toScreen(-620 + Math.cos(b) * 270, -40 + yb * 70 - 100 - Math.sin(b) * 270);
  screen(); const sl = { sleeve: "#1f2a44", vis: 1 };
  if (!o.noL) povArm(-1, L[0], L[1], o.poseL || "fist", sl);
  if (!o.noR) povArm(1, R[0], R[1], o.poseR || "fist", sl);
}
// ---------- Außen: Meer + Insel ----------
function oceanSide(o = {}) {
  const t = TNOW; sky("#4a8ad0", "#e2eef4", -3000, -100);
  ell(900, -1500, 120, 120, "#fff1b8", { lw: 0 }); cloud(-700, -1400, 1.8); cloud(600, -1100, 1.3);
  ctx.fillStyle = "#2f6f9a"; ctx.fillRect(-8000, -100, 16000, 6000);
  for (let k = 0; k < 24; k++) { const y = -80 + k * k * 4 + k * 18, x0 = ((k * 233 - t * (o.spd || 300)) % 700) - 4000; for (let x = x0; x < 4000; x += 700) line([[x, y], [x + 160, y]], { lw: 4, stroke: "#cfe6f2", alpha: 0.7 }); }
}
function islandSide(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape([[-1300, 40], [-900, -60], [-300, -110], [400, -100], [1000, -50], [1400, 40]], "#e9d39a", { lw: 6 });
  shape([[-800, -70], [-500, -320], [-100, -430], [300, -360], [700, -150], [850, -60]], "#3f8a42", { lw: 6 });
  for (let k = 0; k < 7; k++) palm(-950 + k * 300, -80 + Math.abs(k - 3) * 10, 0.7 + hash(k, 1, 41) * 0.3, k % 2 ? 0.25 : -0.2, t, o.broken === k ? 1 : 0);
  ctx.restore();
}
function sandSpray(x, y, s, u) { if (u <= 0 || u >= 1) return; const a = 1 - u; for (let k = 0; k < 16; k++) { const an = -Math.PI * (0.05 + 0.9 * (k / 15)), r = (200 + 600 * u) * s * (0.6 + hash(k, 1, 6) * 0.6); ell(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.8, (100 + 140 * u) * s, (80 + 100 * u) * s, k % 2 ? "#e9d39a" : "#cdb27a", { lw: 5, alpha: a }); } }
function pilotChar(o) { const c = pose(o); crewExtra(c, CAST.pilot); drawChar(c, CAST.pilot); return c; }
