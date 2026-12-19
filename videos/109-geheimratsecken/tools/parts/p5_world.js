// ===== Video 70: Kaugummi – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); if ([...str].length > 3) size = Math.min(size, 80); ctx.font = `900 ${size}px ${font}`; { const w = ctx.measureText(str).width * 1.15; if (w > 880) size *= 880 / w; } ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#0a0c1aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function emoji(ch, x, y, size, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px "Noto Color Emoji"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ch, 0, 0); ctx.restore(); }
// Abo-Pause-Overlay
function aboCard(t, t0) { screen(); const a = pop(t, t0 + 0.4), b = pop(t, t0 + 0.8); ctx.save(); ctx.translate(540, 1500); ctx.scale(a, a); rrect(-360, -80, 720, 160, 40, "#e3262b", { lw: 8 }); text("🔔 ABONNIEREN", 0, 4, 76, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore();
  ctx.save(); ctx.translate(540, 1690); ctx.scale(b, b); rrect(-220, -70, 440, 140, 40, "#ffffff", { lw: 8 }); text("❤️ LIKE", 0, 4, 70, { font: "Nunito", weight: "900", fill: "#e3262b" }); ctx.restore(); }

// ===== Küche (Welt: Boden y=0) =====
CAST.ich = { ...CAST.max, top: "#3f86d8", topStyle: "hoodie", pattern: null, pants: "#3a4a6a" };
CAST.arzt = { ...CAST.lehrer, top: "#f4f6f8", topStyle: "jacket" };
CAST.laeufer = { ...CAST.tim, top: "#f2c94a", topStyle: "tee", pants: "#2a3a5a" };
function kitchen(t) { ctx.fillStyle = "#bfe3f5"; ctx.fillRect(-3000, -3000, 6000, 3200);
  for (let x = -1500; x < 1500; x += 110) for (let y = -1100; y < -600; y += 110) rect(x + 4, y + 4, 102, 102, (Math.floor(x / 110) + Math.floor(y / 110)) % 2 ? "#e9f6fb" : "#d6eef8", { lw: 2.5 });
  windowBox(-640, -1650, 420, 480, "#9fd8f0", "#ffffff"); ell(-430, -1560, 60, 60, "#ffe27a", { lw: 0 }); cloud(-520, -1400, 0.5, "#ffffff");
  rrect(380, -1500, 340, 1500, 30, "#f4f7fa", { lw: 6 }); line([[400, -900], [700, -900]], { lw: 5 }); rect(660, -1250, 20, 160, "#9aa6b2", { lw: 3 }); rect(660, -820, 20, 160, "#9aa6b2", { lw: 3 });
  ground("#e8c99a", 0); }
function table(x, w = 900) { rect(x - w / 2, -340, w, 44, "#b8784a", { lw: 6 }); rect(x - w / 2 + 30, -296, 40, 296, "#9a6038", { lw: 5 }); rect(x + w / 2 - 70, -296, 40, 296, "#9a6038", { lw: 5 }); }
function bottle(x, y, s = 1, lvl = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(-42, -230, 84, 230, 26, "#dff3ff", { lw: 5 }); ctx.save(); ctx.beginPath(); ctx.rect(-40, -230 * lvl, 80, 230 * lvl); ctx.clip(); rrect(-40, -228, 80, 226, 24, "#5ab8f0", { lw: 0 }); ctx.restore();
  rect(-44, -150, 88, 56, "#3a8ad8", { lw: 4 }); text("💧", 0, -122, 34, {}); rect(-18, -268, 36, 40, "#2a6ab8", { lw: 4 }); ctx.restore(); }
function glass(x, y, s = 1, lvl = 0.7) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape([[-50, -140], [50, -140], [40, 0], [-40, 0]], "#e8f6ff", { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(-60, -140 * lvl, 120, 140 * lvl); ctx.clip(); shape([[-48, -138], [48, -138], [39, -2], [-39, -2]], "#5ab8f0", { lw: 0 }); ctx.restore(); ctx.restore(); }
// Kind; o.drink 0..1 = Flasche am Mund, o.dizzy = Schwindel
function kid(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0.25, blinkSeed: 3, look: o.look || [0.2, 0], smile: o.smile ?? 0.4, brow: o.brow || 0, browUp: o.browUp || 0, open: o.open ?? 1, mo: o.mo || 0, teeth: o.teeth || 0, sweat: o.sweat || 0, blush: o.blush || 0 });
  idle(c, t, 3); if (o.drink) { const d = o.drink; c.armR = { a: lerp(0.3, 2.3, d), b: lerp(0.2, 1.9, d), h: "fist" }; c.tilt -= 0.25 * d; c.look = [0.3, -0.6 * d]; c.mo = 0.5; }
  if (o.dizzy) { c.tilt += Math.sin(t * 5) * 0.12 * o.dizzy; c.lean += Math.sin(t * 3.3) * 0.08 * o.dizzy; }
  if (o.pose) o.pose(c);
  c.extra = (R, AL, AR, hx, hy) => { if (o.drink || o.hold) bottle(AR.w[0], AR.w[1] + 40, 0.55, o.lvl ?? 0.6, o.drink ? lerp(0, 2.3, o.drink) : 0);
    if (o.dizzy) for (let k = 0; k < 3; k++) { const a = t * 4 + k * 2.1; emoji("💫", hx + Math.cos(a) * 150, hy - 150 + Math.sin(a) * 40, 60, o.dizzy); }
    if (o.green) { ctx.save(); ctx.globalAlpha = 0.35 * o.green; ell(hx, hy + 10, 95, 105, "#7ac85a", { lw: 0 }); ctx.restore(); }
    if (o.lamp) { const on = Math.sin(t * 14) > 0; ell(hx, hy - 175, 34, 34, on ? "#ff4a3a" : "#7a2a2a", { lw: 5 }); if (on) { ctx.save(); ctx.globalAlpha = 0.35; ell(hx, hy - 175, 70, 70, "#ff4a3a", { lw: 0 }); ctx.restore(); } }
    if (o.pulse) { const p = 0.5 + 0.5 * Math.sin(t * 12); ctx.save(); ctx.globalAlpha = o.pulse * p; for (const d of [-1, 1]) line([[hx + d * 110, hy - 120], [hx + d * 160, hy - 160]], { lw: 10, stroke: "#ff3a3a" }); ctx.restore(); } if (o.extra) o.extra(R, AL, AR, hx, hy); };
  drawChar(c, CAST.ich); return c; }

// ===== Körper-Innenwelt (Bildschirmraum) =====
function kidney(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 6); ctx.scale(s * (o.flip ? -1 : 1), s);
  shape([[-60, -150], [40, -160], [100, -90], [95, 40], [50, 150], [-50, 150], [-100, 60], [-40, 10], [-40, -30], [-100, -70]], "#c8504a", { lw: 7 });
  ctx.scale(o.flip ? -1 : 1, 1); const sw = o.sweat || 0;
  for (const d of [-1, 1]) { ell(d * 30, -40, 20, 24, "#fff", { lw: 4 }); ell(d * 30 + 4, -36, 9, 11, "#1a0f10", { lw: 0 }); line([[d * 50, -80 - sw * 10], [d * 12, -72 + sw * 12 * (d)]], { lw: 5 }); }
  if (sw > 0.3) line([[-25, 30], [0, 18], [25, 30]], { lw: 6 }); else line([[-25, 20], [0, 36], [25, 20]], { lw: 6 });
  if (sw > 0) for (let k = 0; k < 3; k++) { const u = (t * 1.5 + k / 3) % 1; ell(70 + k * 10, -110 + u * 120, 10, 14, "#8fd8ff", { lw: 3 }); }
  ctx.restore(); }
function blood(t, dil = 0) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc("#b8323a", "#d88a96", dil)); g.addColorStop(1, mixc("#7a1a24", "#b8687a", dil)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 18; k++) { const x = ((hash(k, 1) * W + t * (120 + hash(k, 2) * 160)) % (W + 300)) - 150, y = hash(k, 3) * H; ctx.save(); ctx.globalAlpha = 0.85; ell(x, y, 70, 30, "#e2464e", { lw: 5, rot: hash(k, 4) * 3 }); ell(x, y, 34, 12, "#b8323a", { lw: 0, rot: hash(k, 4) * 3 }); ctx.restore(); } }
function salt(x, y, s, sad = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.15); rrect(-50, -50, 100, 100, 14, "#ffffff", { lw: 6 });
  ell(-18, -10, 8, 10, "#1a0f10", { lw: 0 }); ell(18, -10, 8, 10, "#1a0f10", { lw: 0 }); if (sad) line([[-16, 28], [0, 18], [16, 28]], { lw: 5 }); else line([[-16, 18], [0, 28], [16, 18]], { lw: 5 }); ctx.restore(); }
function drop(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape([[0, -60], [30, -10], [34, 20], [0, 45], [-34, 20], [-30, -10]], "#6ac4f4", { lw: 5 }); ell(-10, 0, 8, 14, "#ffffff", { lw: 0 }); ctx.restore(); }
function cell(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y); const w = 1 + 0.03 * Math.sin(t * 4 + x);
  ell(0, 0, r * w, r / w, o.col || "#f2a0b4", { lw: 7 }); ell(r * 0.25, -r * 0.2, r * 0.28, r * 0.26, "#c8607a", { lw: 4 });
  for (const d of [-1, 1]) { ell(d * r * 0.25 - r * 0.1, r * 0.1, 12, 15, "#1a0f10", { lw: 0 }); } if (o.worried) ell(-r * 0.1, r * 0.4, 14, 10, "#1a0f10", { lw: 0 }); else line([[-r * 0.3, r * 0.35], [-r * 0.1, r * 0.45], [r * 0.1, r * 0.35]], { lw: 5 });
  ctx.restore(); }
function brain(x, y, s, t, o = {}) { const sw = o.swell || 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 330, 290, "#f2ead8", { lw: 10 }); ell(0, 0, 300, 262, "#e0d4bc", { lw: 0 });
  const k = 0.72 + 0.28 * sw + (sw > 0.6 ? 0.015 * Math.sin(t * 20) : 0); ctx.save(); ctx.scale(k * 1.05, k);
  ell(0, 0, 280, 240, "#f4a0b0", { lw: 7 }); line([[0, -240], [0, 240]], { lw: 6 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 120 + (i % 3) * 40; line([[Math.cos(a) * r, Math.sin(a) * r * 0.8], [Math.cos(a + 0.4) * (r - 50), Math.sin(a + 0.4) * (r - 50) * 0.8], [Math.cos(a + 0.8) * r, Math.sin(a + 0.8) * r * 0.8]], { lw: 5, stroke: "#c8607a" }); }
  for (const d of [-1, 1]) { ell(d * 80, -20, 30, 36, "#fff", { lw: 5 }); ell(d * 80, -14, 14, 18, "#1a0f10", { lw: 0 }); line([[d * 120, -80 - sw * 20], [d * 45, -70 + sw * 15]], { lw: 6 }); }
  if (sw > 0.5) ell(0, 90, 30, 24, "#1a0f10", { lw: 0 }); else line([[-40, 80], [0, 100], [40, 80]], { lw: 6 }); ctx.restore();
  if (sw > 0.85) { ctx.save(); ctx.globalAlpha = 0.6; for (const d of [-1, 1]) line([[d * 300, -80], [d * 340, -130]], { lw: 8, stroke: "#ff3a3a" }); ctx.restore(); }
  ctx.restore(); }


// ===== Röntgen-Körper (Bildschirmraum) =====
const XR = { bg: "#071a2e", line: "#7fe8ff", fill: "rgba(127,232,255,0.10)", bone: "rgba(220,240,255,0.55)" };
// Weg des Kaugummis: Mund → Speiseröhre → Magen → Dünndarm (Knäuel) → Dickdarm → raus
const GUM = (() => { const P = [[540, 330], [540, 520], [545, 760], [560, 880], [640, 960], [700, 1000], [600, 1070], [540, 1110]];
  for (let k = 0; k <= 60; k++) { const a = k / 60 * 6.28 * 3.2, r = 30 + k * 2.2; P.push([540 + Math.cos(a) * r, 1280 + Math.sin(a) * r * 0.75]); }
  P.push([760, 1500], [780, 1300], [770, 1080], [540, 1050], [310, 1080], [300, 1300], [320, 1500], [480, 1560], [540, 1680], [540, 1800]); return P; })();
const GLEN = (() => { const L = [0]; for (let i = 1; i < GUM.length; i++) L.push(L[i - 1] + Math.hypot(GUM[i][0] - GUM[i - 1][0], GUM[i][1] - GUM[i - 1][1])); return L; })();
const gumAt = (u) => { const d = clamp(u) * GLEN[GLEN.length - 1]; let i = 1; while (i < GLEN.length - 1 && GLEN[i] < d) i++; const f = (d - GLEN[i - 1]) / (GLEN[i] - GLEN[i - 1] || 1); return [lerp(GUM[i - 1][0], GUM[i][0], f), lerp(GUM[i - 1][1], GUM[i][1], f)]; };
// Wegmarken (Anteil am Pfad)
const U = { mund: 0, roehre: 0.06, magen: 0.11, ausgang: 0.135, duenn: 0.15, dick: 0.80, raus: 1 };
(() => { const near = (x, y) => { let best = 0, bd = 1e9; for (let i = 0; i < GUM.length; i++) { const d = Math.hypot(GUM[i][0] - x, GUM[i][1] - y); if (d < bd) { bd = d; best = i; } } return GLEN[best] / GLEN[GLEN.length - 1]; };
  U.roehre = near(540, 520); U.magen = near(640, 960); U.ausgang = near(540, 1110); U.duenn = near(570, 1280); U.dick = near(760, 1500); U.after = near(310, 1080); U.raus = near(540, 1800); })();
function glow(fn, col = XR.line, blur = 18) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = blur; fn(); ctx.restore(); }
function xstroke(pts, w = 6, col = XR.line, close = false) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineJoin = ctx.lineCap = "round"; ctx.stroke(); }
function xray(t, o = {}) { screen(); ctx.fillStyle = XR.bg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.12; for (let x = 0; x < W; x += 60) xstroke([[x, 0], [x, H]], 1.5, "#4aa8d8"); for (let y = 0; y < H; y += 60) xstroke([[0, y], [W, y]], 1.5, "#4aa8d8"); ctx.restore();
  // Körperumriss
  glow(() => { ctx.beginPath(); ctx.ellipse(540, 220, 150, 175, 0, 0, 7); ctx.fillStyle = XR.fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = XR.line; ctx.stroke();
    xstroke([[470, 390], [470, 440], [250, 500], [190, 1100], [230, 1700], [850, 1700], [890, 1100], [830, 500], [610, 440], [610, 390]], 6); });
  // Knochen
  ctx.save(); ctx.globalAlpha = 0.5; for (let y = 470; y < 1650; y += 46) rrect(522, y, 36, 34, 8, XR.bone, { lw: 0 });
  for (let k = 0; k < 6; k++) { const y = 560 + k * 70; for (const d of [-1, 1]) xstroke([[540 + d * 30, y], [540 + d * 200, y + 30], [540 + d * 250, y + 90]], 14, XR.bone); }
  ell(540, 1600, 260, 90, "rgba(220,240,255,0.25)", { lw: 0 }); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.6; ell(490, 210, 36, 30, "#0a2440", { lw: 0 }); ell(590, 210, 36, 30, "#0a2440", { lw: 0 }); ctx.restore();
  // Organe
  const sq = o.knead ? 1 + 0.08 * Math.sin(t * 9) : 1, hi = o.hi || "";
  const org = (name, fn) => { ctx.save(); if (hi && hi !== name) ctx.globalAlpha = 0.35; glow(fn, hi === name ? "#ffe14a" : XR.line, hi === name ? 28 : 14); ctx.restore(); };
  org("roehre", () => { const wv = o.wave != null ? o.wave : -1; const L = []; for (let y = 330; y <= 900; y += 10) L.push(y); ctx.beginPath(); L.forEach((y, i) => { const b = wv >= 0 ? 14 * Math.exp(-((y - wv) ** 2) / 1500) : 0; ctx[i ? "lineTo" : "moveTo"](522 - b, y); }); ctx.lineWidth = 6; ctx.strokeStyle = XR.line; ctx.stroke(); ctx.beginPath(); L.forEach((y, i) => { const b = wv >= 0 ? 14 * Math.exp(-((y - wv) ** 2) / 1500) : 0; ctx[i ? "lineTo" : "moveTo"](558 + b, y); }); ctx.stroke(); });
  org("magen", () => { ctx.save(); ctx.translate(640, 980); ctx.scale(sq, 2 - sq); ctx.beginPath(); ctx.ellipse(0, 0, 150, 110, -0.4, 0, 7); ctx.fillStyle = o.acid ? "rgba(140,255,120,0.25)" : XR.fill; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = hi === "magen" ? "#ffe14a" : XR.line; ctx.stroke(); ctx.restore();
    if (o.acid) for (let k = 0; k < 7; k++) { const u = (t * 0.7 + k / 7) % 1; ell(560 + k * 26, 1060 - u * 140, 9, 9, "#9aff7a", { lw: 0 }); } });
  org("duenn", () => { const P = GUM.slice(8, 69); xstroke(P, 34, "rgba(127,232,255,0.16)"); xstroke(P, 4, hi === "duenn" ? "#ffe14a" : XR.line); });
  org("dick", () => { xstroke([[760, 1500], [780, 1300], [770, 1080], [540, 1050], [310, 1080], [300, 1300], [320, 1500], [480, 1560]], 60, "rgba(127,232,255,0.14)"); xstroke([[760, 1500], [780, 1300], [770, 1080], [540, 1050], [310, 1080], [300, 1300], [320, 1500], [480, 1560]], 5, hi === "dick" ? "#ffe14a" : XR.line); });
  if (o.scan != null) { const y = o.scan * H; ctx.save(); ctx.globalAlpha = 0.8; const g = ctx.createLinearGradient(0, y - 60, 0, y + 10); g.addColorStop(0, "rgba(127,232,255,0)"); g.addColorStop(1, "rgba(127,232,255,0.9)"); ctx.fillStyle = g; ctx.fillRect(0, y - 60, W, 70); ctx.restore(); } }
// Kaugummi als kleine rosa Figur
function gum(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.sx || 1), s * (o.sy || 1)); glow(() => {
  shape([[-50, -30], [-20, -48], [25, -44], [52, -18], [48, 24], [18, 46], [-26, 44], [-52, 14]], o.pale ? "#e8c8d4" : "#ff7ab8", { lw: 6 }); }, "#ff7ab8", o.glow ? 26 : 0);
  ell(-16, -8, 9, 11, "#fff", { lw: 3 }); ell(16, -8, 9, 11, "#fff", { lw: 3 }); ell(-15, -5, 4, 6, "#1a0f10", { lw: 0 }); ell(17, -5, 4, 6, "#1a0f10", { lw: 0 });
  if (o.scared) ell(0, 20, 10, 8, "#1a0f10", { lw: 0 }); else line([[-14, 16], [0, 24], [14, 16]], { lw: 4 }); ctx.restore(); }
function gumOnPath(t, u, s = 1, o = {}) { const [x, y] = gumAt(u); gum(x, y, s * 0.55, t, { glow: 1, ...o }); return [x, y]; }

const yawnPose = (u) => (c) => { c.mo = 1.25 * u; c.mw = 1 - 0.25 * u; c.open = lerp(1, 0.08, u); c.brow = -0.3 * u; c.smile = lerp(c.smile, -0.2, u); c.tilt -= 0.12 * u; c.hdy -= 10 * u;
  c.armL = { a: lerp(-0.15, -2.75, u), b: lerp(-0.1, -0.5, u), h: "fist" }; c.armR = { a: lerp(0.15, 2.75, u), b: lerp(0.1, 0.5, u), h: "fist" }; };
// Gähn-Verlauf: 0 → 1 → 0 über d Sekunden ab t0
const yawnU = (t, t0, d = 1.6) => { const u = clamp((t - t0) / d); return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI) ** 0.7; };
function person(t, x, cast, o = {}) { const c = pose({ x, y: o.y || 0, s: o.s || 1, turn: o.turn ?? 0, blinkSeed: o.seed || 5, look: o.look || [0, 0.1], smile: o.smile ?? 0.4 }); idle(c, t, o.seed || 5); if (o.yawn) yawnPose(o.yawn)(c); if (o.pose) o.pose(c); drawChar(c, cast); return c; }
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
// Frage der Folge als bunte Schrift oben im Bild (Vorgabe: Frage steht da, während sie gesprochen wird)
function frageBanner(t, txt, t0) { if (t < t0) return; ctx.save(); const F = "84px 'Lilita One'"; ctx.font = F; const words = txt.split(" "), lines = []; let cur = [];
  for (const w of words) { const n = [...cur, w].join(" "); if (ctx.measureText(n).width > 940 && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); } lines.push(cur);
  const COLS = [["#fff36a", "#ffb31a"], ["#7ae8ff", "#2a9aff"], ["#ff9ad0", "#ff4a8a"], ["#9aff7a", "#2ac85a"]]; let wi = 0; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  lines.forEach((ln, li) => { const y = 270 + li * 100, lw = ctx.measureText(ln.join(" ")).width; let x = 540 - lw / 2; const [c1, c2] = COLS[li % COLS.length];
    ln.forEach((w) => { const ww = ctx.measureText(w).width, a = ramp(t, t0 + wi * 0.06, t0 + wi * 0.06 + 0.25), s = a < 1 ? 0.6 + 0.4 * a + 0.12 * Math.sin(a * Math.PI) : 1; if (a > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); ctx.translate(x + ww / 2, y); ctx.rotate(-0.04 + 0.02 * Math.sin(wi * 1.7)); ctx.scale(s, s); ctx.font = F;
      ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillText(w, -ww / 2 + 6, 8); ctx.lineWidth = 16; ctx.strokeStyle = "#1a0f10"; ctx.strokeText(w, -ww / 2, 0); const g = ctx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillText(w, -ww / 2, 0); ctx.restore(); }
      x += ww + ctx.measureText(" ").width; wi++; }); }); ctx.restore(); }
const fq = (txt, fn) => (t) => { fn(t); screen(); frageBanner(t, txt, T.s2 + 0.1); };
const KUMPEL = { ...CAST["max"], top: "#3a8ae8" };
function eis(x, y, s = 1, n = 3, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape([[-40, 0], [40, 0], [0, 130]], "#e8b86a", { lw: 5 }); for (let k = 0; k < 3; k++) line([[-30 + k * 22, 8], [-6 + k * 12, 90]], { lw: 3, stroke: "#c8904a" }); const C = ["#ff9ac8", "#9af0c8", "#8a5a3a"]; for (let k = 0; k < n; k++) ell(0, -30 - k * 55, 52, 44, C[k], { lw: 5 }); ctx.restore(); }
function park(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, "#4aaaf0"); g.addColorStop(1, "#d0f0ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ell(900, 200, 80, 80, "#fff3a0", { lw: 0 }); wolke(240 + Math.sin(t * 0.2) * 20, 240, 1);
  for (let k = 0; k < 8; k++) ell(k * 160 - 30, 900, 120, 150, k % 2 ? "#4aa84a" : "#3a983a", { lw: 5 }); rect(0, 900, W, H - 900, "#7ac85a", { lw: 0 }); rect(0, 1300, W, 120, "#e0d0b0", { lw: 0 });
  rect(560, 560, 440, 420, "#fff6ea", { lw: 6 }); for (let k = 0; k < 8; k++) shape([[540 + k * 60, 560], [600 + k * 60, 560], [600 + k * 60, 620], [570 + k * 60, 650], [540 + k * 60, 620]], k % 2 ? "#ffffff" : "#ff7ab0", { lw: 4 }); rrect(600, 440, 360, 90, 14, "#ff7ab0", { lw: 6 }); text("EISDIELE", 780, 487, 56, { font: "Lilita One", fill: "#ffffff" }); rect(600, 700, 360, 160, "#9ad8f0", { lw: 5 }); for (let k = 0; k < 5; k++) ell(640 + k * 70, 790, 26, 22, ["#ff9ac8", "#9af0c8", "#8a5a3a", "#fff08a", "#ff6a5a"][k], { lw: 3 }); }
function kopf(t, o = {}) { const sk = "#ffd2b0";
  ctx.beginPath(); ctx.moveTo(420, 1500); ctx.lineTo(380, 1080); ctx.bezierCurveTo(170, 900, 160, 380, 480, 330); ctx.bezierCurveTo(720, 300, 830, 430, 840, 600); ctx.lineTo(850, 720); ctx.lineTo(930, 840); ctx.lineTo(860, 880); ctx.lineTo(870, 980); ctx.lineTo(860, 1060); ctx.bezierCurveTo(840, 1140, 780, 1160, 700, 1150); ctx.lineTo(680, 1500); ctx.closePath(); ctx.fillStyle = sk; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = "#2a2a2a"; ctx.stroke();
  ell(500, 600, 250, 190, "#f4a8b8", { lw: 6 }); for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(360 + k * 55, 600 + Math.sin(k * 2) * 60, 40, 0.3, 2.6); ctx.lineWidth = 5; ctx.strokeStyle = "#c86a8a"; ctx.stroke(); }
  ell(700, 1010, 160, 55, "#7a1a2a", { lw: 6 }); const pc = o.kalt ? `rgb(${lerp(230, 120, o.kalt)},${lerp(140, 190, o.kalt)},${lerp(150, 255, o.kalt)})` : "#e68c96"; rrect(540, 935, 330, 30, 14, pc, { lw: 5 });
  if (o.zunge !== undefined) ell(720, lerp(1040, 985, o.zunge), 130, 38, "#ff7a8a", { lw: 5 }); if (o.eis) rrect(730, 975, 90, 60, 12, "#bfeaff", { lw: 5, stroke: "#3a8ad8" });
  if (o.gef !== undefined) { const w = 6 + 14 * o.gef; line([[860, 920], [700, 915], [560, 900], [470, 780]], { lw: w + 6, stroke: "#5a0a10" }); line([[860, 920], [700, 915], [560, 900], [470, 780]], { lw: w, stroke: "#e8303a" }); if (o.flow) for (let k = 0; k < 5; k++) { const f = (t * o.flow + k / 5) % 1; const [x, y] = f < 0.5 ? [lerp(560, 860, 1 - f * 2), 905] : [lerp(560, 470, (f - 0.5) * 2), lerp(900, 780, (f - 0.5) * 2)]; ell(x, y, w * 0.5 + 4, w * 0.5 + 4, "#ff8a8a", { lw: 0 }); } }
  if (o.nerv) { ctx.save(); ctx.globalAlpha = o.nerv; const br = o.ast ? [[[660, 900], [720, 720], [790, 560]], [[660, 900], [820, 800]], [[660, 900], [800, 1080]], [[660, 900], [760, 680], [640, 500]]] : [[[660, 900], [720, 720], [790, 560]]]; for (const p of br) { line(p, { lw: 14, stroke: "#5a4a00" }); line(p, { lw: 8, stroke: "#ffe14a" }); } ctx.restore(); }
  if (o.stirn) { ctx.save(); ctx.globalAlpha = o.stirn * (0.7 + 0.3 * Math.sin(t * 12)); const g = ctx.createRadialGradient(790, 540, 10, 790, 540, 170); g.addColorStop(0, "rgba(255,40,40,0.9)"); g.addColorStop(1, "rgba(255,40,40,0)"); ctx.fillStyle = g; ctx.fillRect(560, 340, 460, 400); ctx.restore(); } }
function weltall(t) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#03040c"); g.addColorStop(1, "#101640"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); sterneF(t, 0, 0, W, H, 150); }
function sterneF(t, x0, y0, w, h, n) { for (let i = 0; i < n; i++) { const r = 1.5 + 2.5 * hash(i, 7); ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.5 + i * 1.3)); ell(x0 + hash(i, 8) * w, y0 + hash(i, 9) * h, r, r, "#ffffff", { lw: 0 }); ctx.restore(); } }
function erde(x, y, r, rot = 0, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(o.sx || 1, o.sy || 1); ctx.rotate(o.tilt || 0);
  const g = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 1.3); g.addColorStop(0, "rgba(120,190,255,0.55)"); g.addColorStop(1, "rgba(120,190,255,0)"); ctx.fillStyle = g; ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
  ell(0, 0, r, r, o.hot ? `rgb(${lerp(42, 230, o.hot)},${lerp(122, 80, o.hot)},${lerp(216, 30, o.hot)})` : "#2a7ad8", { lw: Math.max(3, r * 0.035) });
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.clip();
  const L = [[-0.35, -0.35, 0.32, 0.22], [-0.2, 0.2, 0.2, 0.36], [0.45, -0.25, 0.32, 0.24], [0.55, 0.3, 0.2, 0.16], [1.1, 0.05, 0.25, 0.3], [-0.95, -0.1, 0.22, 0.28]];
  const land = o.hot ? `rgb(${lerp(70, 140, o.hot)},${lerp(170, 50, o.hot)},${lerp(80, 20, o.hot)})` : "#4ab84a";
  for (const [lx, ly, rx, ry] of L) { const xx = (((lx + rot) % 2.8) + 4.2) % 2.8 - 1.4; const f = Math.sqrt(Math.max(0, 1 - xx * xx)); if (f <= 0.05) continue; ell(xx * r, ly * r, rx * r * f, ry * r, land, { lw: Math.max(2, r * 0.02) }); }
  if (o.flood) { ctx.save(); ctx.globalAlpha = 0.85 * o.flood; rect(-r, -r * 0.28, 2 * r, r * 0.56, "#2a7ad8", { lw: 0 }); ctx.restore(); }
  const cap = o.newland ? "#9a8a5a" : "#ffffff"; const cs = 1 + (o.newland || 0) * 0.8; ell(0, -r, r * 0.6 * cs, r * 0.2 * cs, cap, { lw: Math.max(2, r * 0.02) }); ell(0, r, r * 0.6 * cs, r * 0.2 * cs, cap, { lw: Math.max(2, r * 0.02) });
  if (o.shade !== 0) { const sg = ctx.createLinearGradient(-r, 0, r, 0); sg.addColorStop(0, "rgba(0,0,30,0)"); sg.addColorStop(0.55, "rgba(0,0,30,0)"); sg.addColorStop(1, `rgba(0,0,30,${o.shade ?? 0.45})`); ctx.fillStyle = sg; ctx.fillRect(-r, -r, 2 * r, 2 * r); }
  ctx.restore(); ell(0, 0, r, r, "rgba(0,0,0,0)", { lw: Math.max(3, r * 0.035) });
  if (o.face) { const s = r / 100, f = o.face; ell(-30 * s, -15 * s, 14 * s, 18 * s, "#ffffff", { lw: 3 * s }); ell(30 * s, -15 * s, 14 * s, 18 * s, "#ffffff", { lw: 3 * s }); ell(-30 * s, -12 * s, 7 * s, 9 * s, "#1a0f10", { lw: 0 }); ell(30 * s, -12 * s, 7 * s, 9 * s, "#1a0f10", { lw: 0 });
    if (f === "angst") ell(0, 35 * s, 18 * s, 22 * s, "#5a0a10", { lw: 3 * s }); else { ctx.beginPath(); ctx.arc(0, 15 * s, 30 * s, 0.2, Math.PI - 0.2); ctx.lineWidth = 6 * s; ctx.strokeStyle = "#1a0f10"; ctx.stroke(); } }
  ctx.restore(); }
function sonne(x, y, r, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.7); g.addColorStop(0, "rgba(255,190,60,0.75)"); g.addColorStop(1, "rgba(255,120,20,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, 7); ctx.fill();
  const g2 = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.05, x, y, r); g2.addColorStop(0, "#fffbd0"); g2.addColorStop(0.55, "#ffc83a"); g2.addColorStop(1, "#ff7a1a"); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.lineWidth = Math.max(3, r * 0.025); ctx.strokeStyle = "#c84a0a"; ctx.stroke();
  for (let k = 0; k < 7; k++) { const a2 = hash(k, 31) * 6.28 + t * 0.05, d = r * 0.6 * hash(k, 32); ctx.save(); ctx.globalAlpha *= 0.25; ell(x + Math.cos(a2) * d, y + Math.sin(a2) * d, r * 0.12, r * 0.08, "#ff9a2a", { lw: 0 }); ctx.restore(); } ctx.restore(); }
function mond(x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ell(x, y, r, r, "#cfcbbf", { lw: Math.max(3, r * 0.05) }); ell(x - r * 0.3, y - r * 0.2, r * 0.22, r * 0.18, "#a8a496", { lw: 0 }); ell(x + r * 0.35, y + r * 0.25, r * 0.25, r * 0.2, "#a8a496", { lw: 0 }); ell(x + r * 0.1, y - r * 0.5, r * 0.12, r * 0.1, "#a8a496", { lw: 0 }); ctx.restore(); }
function knopf(x, y, s = 1, p = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-120, 0, 240, 180, 18, "#5a5e6e", { lw: 6 }); for (let k = 0; k < 6; k++) shape([[-120 + k * 40, 130], [-100 + k * 40, 130], [-120 + k * 40 + 40, 180], [-120 + k * 40 + 20, 180]], "#ffd21a", { lw: 0 }); const d = p * 22; rect(-90, -40 + d, 180, 40 - d, "#b81a2a", { lw: 6 }); ell(0, -40 + d, 90, 30, "#ff4a4a", { lw: 6 }); ell(-30, -46 + d, 26, 8, "rgba(255,255,255,0.6)", { lw: 0 }); ctx.restore(); }
function nachtPark(t, m = 1) { nightBg2(t, "#070a22", "#1a2458"); if (m) moonD(800, 380, 90); for (let k = 0; k < 8; k++) ell(k * 160 - 30, 920, 120, 150, k % 2 ? "#1a4a3a" : "#14402f", { lw: 5 }); rect(0, 920, W, H - 920, "#24583a", { lw: 0 }); rect(0, 1320, W, 110, "#5a5a6a", { lw: 0 }); rect(140, 600, 16, 720, "#2a2a34", { lw: 0 }); ell(148, 590, 40, 26, "#fff3a0", { lw: 5 }); ctx.save(); ctx.globalAlpha = 0.18; shape([[148, 600], [40, 1320], [256, 1320]], "#fff3a0", { lw: 0 }); ctx.restore(); }
function station(t, o = {}) { screen(); rect(0, 0, W, H, "#c4c8d6", { lw: 0 }); for (let k = 0; k < 5; k++) line([[k * 260 + 20, 0], [k * 260 + 20, 1500]], { lw: 5, stroke: "#9a9eb0" }); for (let k = 0; k < 4; k++) line([[0, 200 + k * 330], [W, 200 + k * 330]], { lw: 5, stroke: "#9a9eb0" });
  rect(0, 1500, W, 420, "#7a7e92", { lw: 0 }); for (let k = 0; k < 9; k++) line([[k * 140, 1500], [k * 140 - 80, H]], { lw: 4, stroke: "#5a5e70" }); rect(0, 120, W, 40, "#e8eaf2", { lw: 4 });
  ell(270, 560, 170, 170, "#4a4e60", { lw: 8 }); ctx.save(); ctx.beginPath(); ctx.arc(270, 560, 140, 0, 7); ctx.clip(); ctx.fillStyle = "#03040c"; ctx.fillRect(100, 400, 340, 340); sterneF(t, 100, 400, 340, 340, 30); erde(330, 700, 140, t * 0.03); ctx.restore(); ell(270, 560, 140, 140, "rgba(0,0,0,0)", { lw: 8, stroke: "#2a2e3a" });
  const op = o.open || 0; rrect(600, 380, 420, 1140, 30, "#5a5e70", { lw: 8 }); ctx.save(); ctx.beginPath(); ctx.rect(640, 420, 340, 1080); ctx.clip(); ctx.fillStyle = "#03040c"; ctx.fillRect(640, 420, 340, 1080); sterneF(t, 640, 420, 340, 1080, 40); erde(900, 1400, 260, t * 0.03);
  ctx.translate(0, -op * 1080); rect(640, 420, 340, 1080, "#9aa0b4", { lw: 6 }); for (let k = 0; k < 7; k++) shape([[640 + k * 50, 1440], [665 + k * 50, 1440], [640 + k * 50 + 50, 1500], [640 + k * 50 + 25, 1500]], "#ffd21a", { lw: 0 }); ell(810, 760, 70, 70, "#6a7084", { lw: 6 }); line([[760, 760], [860, 760]], { lw: 10, stroke: "#3a3e4a" }); text("LUFTSCHLEUSE", 810, 560, 36, { font: "Lilita One", fill: "#2a2e3a" }); ctx.restore();
  if (o.alarm) { ctx.save(); ctx.globalAlpha = 0.25 * (0.5 + 0.5 * Math.sin(t * 12)) * o.alarm; ctx.fillStyle = "#ff2030"; ctx.fillRect(0, 0, W, H); ctx.restore(); ell(810, 330, 34, 22, "#ff3040", { lw: 5 }); }
  if (o.sog) for (let i = 0; i < 18; i++) { const f = (t * 1.4 + hash(i, 41)) % 1, x = lerp(80, 760, f), y = 500 + hash(i, 42) * 1000; ctx.save(); ctx.globalAlpha = o.sog * Math.sin(f * Math.PI) * 0.8; line([[x, y], [x + 60, y]], { lw: 5, stroke: "#ffffff" }); ctx.restore(); } }
function thermo(x, y, f, lbl, col = "#e8303a") { rrect(x - 40, y - 380, 80, 420, 40, "#ffffff", { lw: 7 }); ell(x, y + 60, 70, 70, col, { lw: 7 }); const h = 360 * clamp(f); rrect(x - 22, y + 20 - h, 44, h + 30, 22, col, { lw: 0 }); for (let k = 0; k < 6; k++) line([[x + 40, y - 330 + k * 60], [x + 70, y - 330 + k * 60]], { lw: 5 }); if (lbl) text(lbl, x, y - 440, 70, { font: "Lilita One", fill: col, stroke: "#1a0f10", sw: 10 }); }
const tafS = (t, draw, o = {}) => tafel(t, weltall, () => { sterneF(t, -140, 210, 1360, 1380, 90); draw(); }, null, { fill: "#0c1434", frame: "#6a7a9a", ...o });
const LBL = (s, x, y, size = 70, col = "#ffffff") => text(s, x, y, size, { font: "Lilita One", fill: col, stroke: "#1a0f10", sw: size * 0.18 });
function gesicht(x, y, s, o = {}) { const sk = o.skin || "#ffd2b0", hc = o.hair || "#5a3a1a", e = o.ecken || 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (!o.onlyHair) { ell(-205, 20, 40, 60, sk, { lw: 6 }); ell(205, 20, 40, 60, sk, { lw: 6 }); ell(0, 0, 200, 250, sk, { lw: 7 }); }
  if (o.glatze) { shape([[-200, 60], [-212, -60], [-185, -120], [-150, -60], [-170, 60]], hc, { lw: 6 }); shape([[200, 60], [212, -60], [185, -120], [150, -60], [170, 60]], hc, { lw: 6 }); ell(-60, -180, 50, 22, "rgba(255,255,255,0.45)", { lw: 0 }); }
  else { shape([[-200, -10], [-215, -160], [-140, -265], [0, -290], [140, -265], [215, -160], [200, -10], [175, -110], [140, -125 - 90 * e], [70, -150], [0, -145], [-70, -150], [-140, -125 - 90 * e], [-175, -110]], hc, { lw: 7 }); }
  if (o.onlyHair) { ctx.restore(); return; }
  ell(-70, -10, 26, o.panic ? 34 : 26, "#ffffff", { lw: 5 }); ell(70, -10, 26, o.panic ? 34 : 26, "#ffffff", { lw: 5 }); ell(-70 + (o.lx || 0) * 8, -6, 12, 14, "#1a0f10", { lw: 0 }); ell(70 + (o.lx || 0) * 8, -6, 12, 14, "#1a0f10", { lw: 0 });
  line([[-105, o.panic ? -75 : -55], [-40, -60]], { lw: 9 }); line([[105, o.panic ? -75 : -55], [40, -60]], { lw: 9 }); line([[0, 0], [-15, 60], [10, 65]], { lw: 6 });
  if (o.panic) ell(0, 130, 40, 50, "#7a1a2a", { lw: 6 }); else { ctx.beginPath(); ctx.arc(0, 100, 50, 0.3, Math.PI - 0.3); ctx.lineWidth = 7; ctx.strokeStyle = "#1a0f10"; ctx.stroke(); }
  if (o.stache) shape([[-60, 90], [60, 90], [40, 70], [-40, 70]], hc, { lw: 5 }); if (o.kreise && e > 0) for (const sx of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.7 + 0.3 * Math.sin((o.t || 0) * 8); ell(sx * 140, -150 - 50 * e, 70, 70, "rgba(0,0,0,0)", { lw: 9, stroke: "#e8303a" }); ctx.restore(); } ctx.restore(); }
function spiegel(t, draw) { screen(); rect(0, 0, W, H, "#bfe6e8", { lw: 0 }); for (let k = 0; k < 9; k++) for (let j = 0; j < 14; j++) rect(k * 130 - 20, j * 150, 128, 148, (k + j) % 2 ? "#d8f0f2" : "#c8e8ea", { lw: 2, stroke: "#9ac8cc" }); rrect(140, 200, 800, 1120, 400, "#dfeef4", { lw: 16, stroke: "#c8a04a" }); ctx.save(); ctx.beginPath(); ctx.roundRect(156, 216, 768, 1088, 390); ctx.clip(); draw(); ctx.restore(); rect(100, 1480, 880, 440, "#ffffff", { lw: 8 }); ell(540, 1560, 260, 60, "#e8f4f8", { lw: 6 }); }
function chrom(x, y, s, type, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const arm = (a, l) => { ctx.save(); ctx.rotate(a); rrect(-26, -l, 52, l, 26, col, { lw: 6 }); for (let k = 1; k < 4; k++) line([[-22, -l * k / 4], [22, -l * k / 4]], { lw: 3, stroke: "rgba(0,0,0,0.3)" }); ctx.restore(); };
  if (type === "X") { arm(-0.45, 150); arm(0.45, 150); arm(Math.PI - 0.45, 150); arm(Math.PI + 0.45, 150); } else { arm(-0.45, 120); arm(0.45, 120); arm(Math.PI, 90); } ell(0, 0, 26, 26, col, { lw: 6 }); ctx.restore(); }
function karte(x, y, lbl, e, hl, a = 1, o = {}) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; rrect(x - 110, y - 120, 220, 250, 24, hl ? "#fff3a0" : "#ffffff", { lw: hl ? 10 : 6, stroke: hl ? "#ff9a1a" : "#1a0f10" }); emoji(e, x, y - 20, 110); text(lbl, x, y + 90, 40, { font: "Lilita One", fill: "#2a2a2a" }); ctx.restore(); }
function dna(t, n, a = 1) { for (let k = 0; k < 26; k++) { const y = 360 + k * 46, p = Math.sin(k * 0.5 + t * 1.5), x1 = 540 + p * 180, x2 = 540 - p * 180; line([[x1, y], [x2, y]], { lw: 6, stroke: "#9ab0c8" }); ell(x1, y, 14, 14, "#3a8ae8", { lw: 4 }); ell(x2, y, 14, 14, "#e8603a", { lw: 4 }); if (n && hash(k, 77) < n) { ctx.save(); ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 6 + k)); ell(540, y, 24, 24, "#ffe14a", { lw: 4 }); ctx.restore(); } } }
function follikel(t, x, y, f, o = {}) { ctx.save(); ctx.translate(x, y); rect(-200, -300, 400, 60, "#ffd2b0", { lw: 5 }); rect(-200, -240, 400, 520, "#f4b8a0", { lw: 5 }); const w = lerp(34, 8, f), L = lerp(620, 160, f) * (o.grow ?? 1); if (f < 0.98) { rrect(-w / 2, -300 - L * 0.6 + 60, w, L, w / 2, o.hc || "#5a3a1a", { lw: 4 }); ell(0, lerp(200, 20, f), lerp(70, 26, f), lerp(90, 34, f), "#e88aa0", { lw: 6 }); } else ell(0, 20, 22, 22, "#e8a8b0", { lw: 4 }); ctx.restore(); }
function kopfOben(x, y, s, stage, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 160, 200, "#ffd2b0", { lw: 7 }); ell(-160, 0, 26, 50, "#ffd2b0", { lw: 6 }); ell(160, 0, 26, 50, "#ffd2b0", { lw: 6 }); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 156, 196, 0, 0, 7); ctx.clip(); ctx.fillStyle = "#5a3a1a"; ctx.beginPath(); ctx.rect(-170, -210, 340, 420); if (stage > 0) { ctx.moveTo(70 + stage * 30, -80); ctx.ellipse(0, -80, 70 + stage * 30, 50 + stage * 30, 0, 0, 7, true); } ctx.fill("evenodd"); ctx.restore(); ell(0, 0, 160, 200, "rgba(0,0,0,0)", { lw: 7 }); line([[-20, -200], [0, -225], [20, -200]], { lw: 6 }); ctx.restore(); }
function haarBuerste(t, n) { rrect(250, 560, 580, 150, 50, "#9a6aef", { lw: 8 }); rrect(800, 600, 220, 70, 30, "#6a3acf", { lw: 6 }); for (let k = 0; k < 14; k++) line([[280 + k * 38, 710], [280 + k * 38, 790]], { lw: 6 }); for (let i = 0; i < n; i++) { const x = 280 + 500 * hash(i, 3), y = 720 + 60 * hash(i, 4); line([[x, y], [x + 30 * Math.sin(i), y + 50], [x - 20, y + 90]], { lw: 3, stroke: "#5a3a1a" }); } }
function stammbaum(t, o = {}) { const dy = o.dy || 0, hl = o.hl || {}, C = { opaP: [150, 420, "Opa", o.opaPe || "👴"], omaP: [385, 420, "Oma", "👵"], opaM: [695, 420, "Opa", "👴"], omaM: [930, 420, "Oma", "👵"], papa: [268, 800, "Papa", o.papaE || "👨"], mama: [812, 800, "Mama", "👩"], pic: [540, 1520, "Piç", "👦"] };
  const ln = (a, b) => line([[C[a][0], C[a][1] + dy + 130], [C[b][0], C[b][1] + dy - 120]], { lw: 7, stroke: hl[a] && hl[b] ? "#ff9a1a" : "#8a8a9a" }); ln("opaP", "papa"); ln("omaP", "papa"); ln("opaM", "mama"); ln("omaM", "mama"); ln("papa", "pic"); ln("mama", "pic");
  for (const k in C) { const [x, y, l, e] = C[k]; const p = hl[k] ? 1 + 0.04 * Math.sin(t * 8) : 1; ctx.save(); ctx.translate(x, y + dy); ctx.scale(p, p); karte(0, 0, l, e, hl[k]); ctx.restore(); } if (o.onkel) karte(540, 800 + dy, "Onkel", "🧔", 1, o.onkel); }
function bad(t) { view(0, -560, 1); bgBath({}); }

const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
// ===== Ego-Perspektive (Bildschirmkoordinaten): eigener Arm von unten ins Bild =====
function egoArm(x0, y0, hx, hy, o = {}) { const sl = o.sleeve || "#3f86d8", sk = o.skin || "#f2c4a4", ang = Math.atan2(hy - y0, hx - x0), bare = o.bare || 0;
  const mx = lerp(x0, hx, 1 - bare), my = lerp(y0, hy, 1 - bare), wx = hx - Math.cos(ang) * 90, wy = hy - Math.sin(ang) * 90;
  if (bare > 0) { line([[x0, y0], [wx, wy]], { lw: 150, stroke: "#1a0f10" }); line([[x0, y0], [wx, wy]], { lw: 136, stroke: sk });
    const n = 26, up = o.hair || 0; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, px = lerp(mx, wx, u) + (hash(k, 7) - 0.5) * 90 * Math.sin(ang), py = lerp(my, wy, u) - (hash(k, 7) - 0.5) * 90 * Math.cos(ang);
      if (up > 0) ell(px, py, 13 * up, 11 * up, "#f8d8c0", { lw: 3, stroke: "#d89a7a" }); const ha = ang + Math.PI - lerp(0.15, 1.3, up), L = 26 + 8 * up; line([[px, py], [px + Math.cos(ha) * L, py + Math.sin(ha) * L]], { lw: 3, stroke: "#7a4a2a" }); } }
  if (bare < 1) { line([[x0, y0], [mx, my]], { lw: 172, stroke: "#1a0f10" }); line([[x0, y0], [mx, my]], { lw: 158, stroke: sl }); }
  ell(hx, hy, 95, 80, sk, { lw: 7, rot: ang }); for (let f = -1; f <= 1; f++) ell(hx + Math.cos(ang) * 80 + Math.sin(ang) * f * 40, hy + Math.sin(ang) * 80 - Math.cos(ang) * f * 40, 32, 22, sk, { lw: 5, rot: ang }); }
const bob = (t, a = 1) => { ctx.translate(Math.sin(t * 2.1) * 8 * a, Math.sin(t * 3.3) * 6 * a); };
