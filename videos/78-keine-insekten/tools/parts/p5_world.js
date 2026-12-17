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
// ===== Keine Insekten =====
// Insekt schwirrt um einen Punkt (Welt- oder Bildschirmraum, je nach aktueller Transformation)
function buzz(t, ch, cx, cy, r, size = 60, a = 1, seed = 1) { const p = t * (3 + hash(seed, 1) * 2) + seed; emoji(ch, cx + Math.cos(p) * r + Math.sin(t * 17 + seed) * 10, cy + Math.sin(p * 1.3) * r * 0.6 + Math.cos(t * 13 + seed) * 8, size, a, Math.sin(p) * 0.4); }
function puffCloud(x, y, u, s = 1) { if (u <= 0 || u >= 1) return; ctx.save(); ctx.globalAlpha = 1 - u; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; ell(x + Math.cos(a) * 60 * u * s, y + Math.sin(a) * 60 * u * s, (30 + 40 * u) * s, (30 + 40 * u) * s, "#e8e8f0", { lw: 4, stroke: "#9a9ab0" }); } ctx.restore(); }
const BUGS = ["🦟", "🐝", "🐞", "🦋", "🪳", "🐜", "🐛", "🪲"];
// Blume mit Gesicht; sad 0..1, wilt 0..1
function flower(x, y, s, col, t, o = {}) { const w = o.wilt || 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line([[0, 0], [10 * w, -120], [60 * w, -230 + 60 * w]], { lw: 12, stroke: "#4a9a3a" }); ell(-40, -90, 40, 16, "#5ab84a", { lw: 5, rot: -0.5 });
  ctx.translate(60 * w, -240 + 60 * w); ctx.rotate(0.9 * w); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.sin(t) * 0.05; ell(Math.cos(a) * 52, Math.sin(a) * 52, 40, 40, col, { lw: 5 }); }
  ell(0, 0, 40, 40, "#ffd24a", { lw: 5 }); const sd = o.sad || 0; ell(-13, -6, 5, 7, "#1a0f10", { lw: 0 }); ell(13, -6, 5, 7, "#1a0f10", { lw: 0 }); line([[-14, 14 - 6 * sd + 6 * (1 - sd)], [0, 14 + 6 * (1 - sd) - 4 * sd], [14, 14 - 6 * sd + 6 * (1 - sd)]], { lw: 4 }); ctx.restore(); }
function meadow(t, o = {}) { sky("#9fd0f0", "#f4f0d8", -2600, -300); for (let i = -8; i <= 8; i++) ell(i * 300, -330, 260, 140, "#7ab84a", { lw: 5 }); ground("#8ac85a", -300);
  for (let k = 0; k < 14; k++) flower(-1300 + k * 200 + hash(k, 3) * 60, -40 + hash(k, 4) * 120, 0.8 + hash(k, 5) * 0.4, ["#ff7ab8", "#ffffff", "#c87aff", "#ff8a3a"][k % 4], t + k, o); }
function nest(t, x, y, s, feed = 0, quiet = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line([[-700, 60], [700, 30]], { lw: 50, stroke: "#7a5232" });
  for (let k = 0; k < 3; k++) { const cx = -110 + k * 110, op = quiet ? 0.15 : 0.5 + 0.5 * Math.sin(t * 9 + k); ell(cx, -60 - 20 * (1 - quiet), 55, 55, quiet ? "#c8c09a" : "#ffe14a", { lw: 6 }); shape([[cx - 30, -95], [cx, -95 - 70 * op], [cx + 30, -95]], "#ff8a3a", { lw: 5 }); shape([[cx - 30, -95], [cx, -95 + 30 * op], [cx + 30, -95]], "#ff6a1a", { lw: 5 });
    ell(cx - 18, -75, 6, quiet ? 2 : 8, "#1a0f10", { lw: 0 }); ell(cx + 18, -75, 6, quiet ? 2 : 8, "#1a0f10", { lw: 0 }); }
  ell(0, 0, 230, 90, "#9a6a3a", { lw: 7 }); for (let k = 0; k < 12; k++) line([[-220 + k * 40, -20 + 10 * hash(k, 2)], [-180 + k * 40, 40]], { lw: 6, stroke: "#6a4220" }); ctx.restore(); }
function shelves(t, empty = 0) { ctx.fillStyle = "#f4f4f0"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#d8d8d0", 0); text("OBST & GEMÜSE", 0, -1500, 90, { font: "Nunito", weight: "900", fill: "#3a8a3a" });
  const F = ["🍎", "🍓", "🍒", "🍐", "🥒", "🍅", "🍋", "🥕", "🍑", "🫐"]; for (let r = 0; r < 4; r++) { rect(-1100, -1300 + r * 320, 2200, 30, "#b0b0b8", { lw: 5 });
    for (let k = 0; k < 10; k++) { const gone = hash(k, r + 7) < empty; if (!gone) emoji(F[(k + r * 3) % 10], -1000 + k * 222, -1340 + r * 320, 110); } if (empty > 0.5) rrect(-200, -1420 + r * 320, 400, 90, 14, "#e3262b", { lw: 5 }), text("AUSVERKAUFT", 0, -1375 + r * 320, 44, { font: "Nunito", weight: "900", fill: "#fff" }); } }
function soil(t, hard = 0) { screen(); ctx.fillStyle = "#9fd0f0"; ctx.fillRect(0, 0, W, 700); rect(0, 700, W, 1220, mixc("#6a4228", "#a8885a", hard), { lw: 0 });
  for (let k = 0; k < 5; k++) { const x = 140 + k * 200; flower(x, 700, 0.8, ["#ff7ab8", "#c87aff", "#ff8a3a", "#fff", "#ff7ab8"][k], t + k, { wilt: hard, sad: hard }); line([[x, 700], [x - 30, 900], [x + 20, 1050]], { lw: 6, stroke: "#e8d8b8" }); }
  if (hard < 0.5) { for (let k = 0; k < 6; k++) { const y = 1000 + k * 140; line([[0, y], [300, y + 60], [600, y - 30], [W, y + 40]], { lw: 30, stroke: "#4a2a18" }); emoji(["🐜", "🪲", "🐛"][k % 3], (t * 120 + k * 300) % W, y + 20, 70, 1 - hard * 2); } }
  else for (let k = 0; k < 9; k++) { const x = 60 + k * 120; line([[x, 720], [x + 30, 900], [x - 10, 1100], [x + 40, 1400]], { lw: 6, stroke: "#5a4a2a" }); } }
function poop(x, y, s, t, k = 1) { emoji("💩", x, y, 120 * s, 1); ctx.save(); ctx.globalAlpha = 0.7 * k; for (let i = -1; i <= 1; i++) { const p = (t * 0.8 + i * 0.3) % 1; line([[x + i * 40, y - 80 - p * 140], [x + i * 40 + 20 * Math.sin(t * 5 + i), y - 120 - p * 140], [x + i * 40, y - 160 - p * 140]], { lw: 9, stroke: "#7ac83a", alpha: 1 - p }); } ctx.restore(); }
function jenga(t, fall = 0, pull = 0) { const L = [["🐻", "#c8a878"], ["🦊", "#ff9a5a"], ["🐦", "#7ab8ff"], ["🐸", "#7ac85a"], ["🐟", "#5ab8d8"], ["🌸", "#ff9ad8"], ["🐞 INSEKTEN", "#ffd24a"]];
  for (let i = 0; i < L.length; i++) { const lvl = L.length - 1 - i, y = -110 - lvl * 120, bottom = i === L.length - 1;
    const fx = bottom ? -1400 * pull : Math.sin(i * 1.7) * 600 * fall * fall, fy = bottom ? 0 : (lvl + 1) * 115 * Math.min(1, fall * 1.4), r = bottom ? 0 : (i % 2 ? 1 : -1) * 1.2 * fall;
    ctx.save(); ctx.translate(fx, y + fy); ctx.rotate(r); rrect(-330, -55, 660, 110, 14, L[i][1], { lw: 7 }); text(L[i][0], 0, 4, 62, { font: "Nunito", weight: "900", fill: "#1a0f10" }); ctx.restore(); } }
function hud(t) { if (t < T.s3 || t >= T.s17) return; const v = t < T.s7 ? "TAG 1" : t < T.s10 ? "WOCHE 1" : t < T.s16 ? "WOCHE 2" : "MONATE";
  hudBox("📅 OHNE INSEKTEN", v, "#ffd24a"); }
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
