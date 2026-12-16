// ===== Video 66: Schwarzes Loch – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#0a0c1aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function emoji(ch, x, y, size, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px "Noto Color Emoji"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ch, 0, 0); ctx.restore(); }

// ===== Weltall (Bildschirmraum) =====
function space(t, o = {}) { screen(); const g = ctx.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, o.top || "#0b0f2e"); g.addColorStop(0.55, o.mid || "#1a1446"); g.addColorStop(1, o.bot || "#2a0f3a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Nebel-Wolken
  ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let k = 0; k < 6; k++) { const x = hash(k, 1, 66) * W, y = hash(k, 2, 66) * H, r = 300 + hash(k, 3, 66) * 400; const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, ["#5a2a8a33", "#2a5a9a33", "#8a2a6a2a"][k % 3]); gg.addColorStop(1, "#00000000"); ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore();
  const sp = o.speed || 0, dir = o.dir || [-1, 0];
  for (let k = 0; k < 220; k++) { const z = 0.3 + hash(k, 5, 9) * 0.7; let x = (hash(k, 1, 9) * (W + 400) + dir[0] * t * sp * 900 * z) % (W + 400); if (x < 0) x += W + 400; x -= 200;
    let y = (hash(k, 2, 9) * (H + 400) + dir[1] * t * sp * 900 * z) % (H + 400); if (y < 0) y += H + 400; y -= 200;
    const tw = 0.6 + 0.4 * Math.sin(t * 3 + k), r = (1.2 + z * 2.6) * tw; ctx.fillStyle = k % 9 ? "#ffffff" : "#ffd9a0";
    if (sp > 0.3) { ctx.save(); ctx.strokeStyle = ctx.fillStyle; ctx.globalAlpha = 0.8; ctx.lineWidth = r * 1.3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dir[0] * sp * 60 * z, y - dir[1] * sp * 60 * z); ctx.stroke(); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } } }
// Warp-Streifen von der Mitte nach außen
function warp(t, cx, cy, a = 1) { if (a <= 0) return; screen(); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = "round";
  for (let k = 0; k < 90; k++) { const ang = hash(k, 1, 31) * 6.283, u = (t * (0.8 + hash(k, 2, 31)) + hash(k, 3, 31)) % 1, r0 = 80 + u * u * 1400, r1 = r0 + 40 + u * 220;
    ctx.strokeStyle = k % 5 ? "#dfe8ff" : "#ffd28a"; ctx.lineWidth = 2 + u * 6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); ctx.stroke(); } ctx.restore(); }

// Schwarzes Loch mit Akkretionsscheibe und Lichtring (gelinste Scheibe oben drüber). r = Radius des Schattens
function bhole(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y); const spin = t * (o.spin || 1.2), tilt = o.tilt ?? 0.28, hot = o.hot ?? 1;
  // Glühen
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 3.4); gl.addColorStop(0, `rgba(255,170,60,${0.35 * hot})`); gl.addColorStop(1, "rgba(255,120,40,0)"); ctx.fillStyle = gl; ctx.fillRect(-r * 3.4, -r * 3.4, r * 6.8, r * 6.8); ctx.restore();
  const disk = (front) => { for (let k = 0; k < 7; k++) { const rr = r * (1.35 + k * 0.28), col = ["#fff6d0", "#ffe08a", "#ffc04a", "#ff9a3a", "#f06a2a", "#c8422a", "#8a2a3a"][k];
      ctx.save(); ctx.scale(1, tilt); ctx.beginPath(); if (front) ctx.arc(0, 0, rr, 0, Math.PI); else ctx.arc(0, 0, rr, Math.PI, 2 * Math.PI); ctx.lineWidth = r * 0.3; ctx.strokeStyle = col; ctx.globalAlpha = 0.95 - k * 0.06; ctx.stroke(); ctx.restore(); }
    // Wirbel-Striche
    ctx.save(); ctx.scale(1, tilt); ctx.lineCap = "round"; for (let k = 0; k < 26; k++) { const rr = r * (1.4 + hash(k, 1, 5) * 1.6), a0 = hash(k, 2, 5) * 6.283 + spin * (2.2 - rr / r * 0.5), len = 0.35;
      const inFront = Math.sin(a0 + len / 2) > 0; if (inFront !== front) continue; ctx.beginPath(); ctx.arc(0, 0, rr, a0, a0 + len); ctx.lineWidth = r * 0.05; ctx.strokeStyle = "#fffbe8"; ctx.globalAlpha = 0.55; ctx.stroke(); } ctx.restore(); };
  disk(false);
  // gelinster Bogen über dem Loch (Licht der Rückseite)
  ctx.save(); ctx.lineCap = "round"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * (1.2 + k * 0.16), r * (1.05 + k * 0.14), 0, Math.PI * 1.08, Math.PI * 1.92); ctx.lineWidth = r * 0.16; ctx.strokeStyle = ["#fff2c0", "#ffcc66", "#ff9a3a", "#d85a2a"][k]; ctx.globalAlpha = 0.85 - k * 0.15; ctx.stroke(); } ctx.restore();
  // Photonenring + Schatten
  ctx.beginPath(); ctx.arc(0, 0, r * 1.04, 0, 7); ctx.lineWidth = r * 0.07; ctx.strokeStyle = "#fff3c8"; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#000000"; ctx.fill();
  disk(true); ctx.restore(); }

// Raumschiff (Seitenansicht nach rechts), Kollegin im Fenster
function ship(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  if (o.flame) { const f = 1 + 0.25 * Math.sin(t * 40); shape([[-430, -60], [-430 - 260 * f * o.flame, 0], [-430, 60]], "#ff9a2a", { lw: 6 }); shape([[-430, -30], [-430 - 150 * f * o.flame, 0], [-430, 30]], "#fff2a0", { lw: 4 }); }
  shape([[-300, -150], [-470, -260], [-380, -120]], "#d8433a", { lw: 7 }); shape([[-300, 150], [-470, 260], [-380, 120]], "#d8433a", { lw: 7 });
  rrect(-440, -80, 90, 160, 20, "#5a6070", { lw: 7 });
  shape([[-380, -150], [180, -150], [380, -70], [440, 0], [380, 70], [180, 150], [-380, 150]], "#eef1f6", { lw: 8 });
  rect(-330, -40, 460, 34, "#d8433a", { lw: 5 }); text("KNOBEL-1", -120, 70, 46, { font: "Nunito", weight: "900", fill: "#3a4a6a" });
  ell(250, -30, 78, 66, "#9fd4ff", { lw: 7 }); if (o.crew) { ctx.save(); ctx.beginPath(); ctx.ellipse(250, -30, 72, 60, 0, 0, 7); ctx.clip(); o.crew(); ctx.restore(); }
  flat(ellPts(225, -55, 22, 14), "#ffffff", 0.7);
  for (const k of [0, 1, 2]) ell(-260 + k * 90, -95, 16, 16, "#9fd4ff", { lw: 4 });
  ctx.restore(); }

// Astronaut: Ich im Raumanzug (Weltkoordinaten, Füße bei y)
CAST.ich = { skin: "#f0c8a6", hair: "#6b3b22", style: "short", top: "#eef0f5", topStyle: "jacket", pants: "#e2e5ec", shoes: "#8a90a0", bw: 1.18, hw: 70 };
CAST.kollegin = { ...CAST.emma, top: "#eef0f5", topStyle: "jacket", pants: "#e2e5ec", shoes: "#8a90a0" };
function helmet(hx, hy, glow = 0) { ctx.save(); ctx.beginPath(); ctx.arc(hx, hy + 6, 128, 0, 7); ctx.fillStyle = glow ? `rgba(255,140,80,${0.25 * glow})` : "rgba(170,215,255,0.18)"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.beginPath(); ctx.arc(hx, hy + 6, 112, Math.PI * 1.15, Math.PI * 1.55); ctx.lineWidth = 14; ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineCap = "round"; ctx.stroke();
  rrect(hx - 120, hy + 104, 240, 46, 20, "#c8ccd6", { lw: 6 }); ctx.restore(); }
function astro(t, x, y, s, o = {}) { const sp = o.sp || CAST.ich; const cy0 = y - 260 * s; ctx.save(); ctx.translate(x, cy0); ctx.rotate(o.rot || 0); ctx.translate(-x, -cy0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-115 + (o.turn || 0) * 30, -470, 230, 260, 40, "#b8bcc8", { lw: 7 }); if (o.jet) { const f = 1 + 0.3 * Math.sin(t * 45); for (const d of [-1, 1]) { shape([[d * 70 - 30, -210], [d * 70, -210 + 170 * f * o.jet], [d * 70 + 30, -210]], "#ff9a2a", { lw: 5 }); } }
  if (o.puff) for (let k = 0; k < 3; k++) flatEll(-60 + k * 60, -190 + o.puff * 80 - k * 20, 40 + o.puff * 30, 30 + o.puff * 20, "#c8ccd6", 0.8 * (1 - o.puff)); ctx.restore();
  const c = pose({ x, y, s, turn: o.turn ?? 0, blinkSeed: 5, look: o.look || [0, 0], smile: o.smile ?? 0.3, brow: o.brow || 0, browUp: o.browUp || 0, mo: o.mo || 0, open: o.open ?? 1, sweat: o.sweat || 0, blush: o.blush || 0, teeth: o.teeth || 0, noShadow: true });
  c.armL = { a: -0.6, b: 0.4, h: "open" }; c.armR = { a: 0.6, b: -0.4, h: "open" }; c.legL = { a: -0.2, b: 0.25 }; c.legR = { a: 0.25, b: -0.1 }; idle(c, t, 5); c.lean = o.lean || 0; c.tilt = o.tilt || 0;
  if (o.pose) o.pose(c); c.extra = (R, AL, AR, hx, hy) => helmet(hx, hy, o.glow || 0); drawChar(c, sp); ctx.restore(); return c; }
const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
const point = (c) => { c.armR = { a: 1.6, b: 0.2, h: "point" }; };
const panic = (c) => { c.armL = { a: -2.5, b: -0.4, h: "open" }; c.armR = { a: 2.5, b: 0.4, h: "open" }; c.legL = { a: -0.5, b: 0.6 }; c.legR = { a: 0.5, b: -0.6 }; };

// Raumschiff-Innenraum (Bildschirmraum)
function cabin(t, o = {}) { screen(); ctx.fillStyle = "#3a4258"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 6; k++) rect(0, 180 + k * 320, W, 10, "#2e3548", { lw: 0 });
  ell(540, 760, 380, 380, "#1a1f30", { lw: 12 }); ctx.save(); ctx.beginPath(); ctx.arc(540, 760, 360, 0, 7); ctx.clip(); o.window ? o.window() : space(t); ctx.restore();
  ctx.beginPath(); ctx.arc(540, 760, 372, 0, 7); ctx.lineWidth = 26; ctx.strokeStyle = "#8a92a8"; ctx.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; ell(540 + Math.cos(a) * 372, 760 + Math.sin(a) * 372, 9, 9, "#c8ccd8", { lw: 3 }); }
  rect(0, 1320, W, 600, "#2a3042", { lw: 6 }); for (let k = 0; k < 8; k++) ell(110 + k * 125, 1420, 26, 26, ["#ff4a4a", "#4aff8a", "#ffd24a", "#4ab8ff"][k % 4], { lw: 4 }); }
// Uhr am Handgelenk (Bildschirmraum)
function watch(x, y, s, t, rate = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-70, -130, 140, 260, 30, "#3a3e4a", { lw: 6 }); ell(0, 0, 100, 100, "#f4f2ec", { lw: 8 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; line([[Math.sin(a) * 78, -Math.cos(a) * 78], [Math.sin(a) * 90, -Math.cos(a) * 90]], { lw: 5 }); }
  const a = t * rate * 6.283 / 6; line([[0, 0], [Math.sin(a) * 80, -Math.cos(a) * 80]], { lw: 6, stroke: "#d8433a" }); line([[0, 0], [Math.sin(a / 12) * 50, -Math.cos(a / 12) * 50]], { lw: 9 }); ell(0, 0, 10, 10, OUT, { lw: 0 }); ctx.restore(); }
// Erde mit Gesicht
function earth(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y); ell(0, 0, r, r, "#3a8ad8", { lw: 8 }); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip();
  for (const [a, b, rx, ry] of [[-0.4, -0.3, 0.45, 0.3], [0.35, 0.1, 0.35, 0.45], [-0.2, 0.55, 0.3, 0.18]]) flatEll(a * r + Math.sin(t * 0.3) * r * 0.1, b * r, rx * r, ry * r, "#4ab86a", 1); ctx.restore();
  const sm = o.smile ?? 0.6; ell(-r * 0.3, -r * 0.1, r * 0.11, r * 0.14, "#ffffff", { lw: 5 }); ell(r * 0.3, -r * 0.1, r * 0.11, r * 0.14, "#ffffff", { lw: 5 }); ell(-r * 0.28, -r * 0.08, r * 0.05, r * 0.06, OUT, { lw: 0 }); ell(r * 0.32, -r * 0.08, r * 0.05, r * 0.06, OUT, { lw: 0 });
  line([[-r * 0.25, r * 0.25], [0, r * 0.25 + sm * r * 0.18], [r * 0.25, r * 0.25]], { lw: 7 }); ctx.restore(); }
// Kollegin am Fenster (für ship crew)
function kollegin(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0.3, blinkSeed: 9, look: o.look || [0.4, 0], smile: o.smile ?? 0.2, brow: o.brow || 0, open: o.open ?? 1, mo: o.mo || 0 }); idle(c, t, 9); if (o.pose) o.pose(c); drawChar(c, CAST.kollegin); return c; }
// Abo-Pause-Overlay
function aboCard(t, t0) { screen(); const a = pop(t, t0 + 0.4), b = pop(t, t0 + 0.8); ctx.save(); ctx.translate(540, 1500); ctx.scale(a, a); rrect(-360, -80, 720, 160, 40, "#e3262b", { lw: 8 }); text("🔔 ABONNIEREN", 0, 4, 76, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore();
  ctx.save(); ctx.translate(540, 1690); ctx.scale(b, b); rrect(-220, -70, 440, 140, 40, "#ffffff", { lw: 8 }); text("❤️ LIKE", 0, 4, 70, { font: "Nunito", weight: "900", fill: "#e3262b" }); ctx.restore(); }

function hud(t) { if (t < T.s1 + 0.15 || t > T.s20) return;
  if (t < T.s2) hudBox("ENTFERNUNG", fmt(lerp(26000, 0, eio(ramp(t, T.s1 + 0.2, T.s2 + 0.1)))) + " Lichtjahre", "#9fd8ff");
  else if (t < T.s4) hudBox("MASSE", t > T.mio ? "4.000.000 × ☀️" : "???", "#ffd24a");
  else if (t < T.s5) hudBox("TEMPERATUR", t > T.grad ? "MILLIONEN °C" : "…", "#ff8a4a");
  else if (t >= T.s6 && t < T.s7) hudBox("TEMPO", fmt(lerp(10, 90000, Math.pow(ramp(t, T.s6, T.s7), 2))) + " km/s", "#ff5a6a");
  else if (t >= T.s9 && t < T.s10) hudBox("DEINE ZEIT · VON AUSSEN", (lerp(1, 0.02, ramp(t, T.s9, T.stehen))).toFixed(2) + " ×", "#ff8a8a");
  else if (t >= T.s10 && t < T.s11) hudBox("DEINE ZEIT · FÜR DICH", "1,00 ×", "#4aff9a");
  else if (t >= T.s11 && t < T.s12) hudBox("WEG ZURÜCK", t > T.zurueck ? "UNMÖGLICH" : "…", "#ff4a5a");
  else if (t >= T.s18 && t < T.s19) hudBox("NÄCHSTES SCHWARZES LOCH", t > T.lj2 ? "Hunderte Lichtjahre" : "…", "#4aff9a"); }
