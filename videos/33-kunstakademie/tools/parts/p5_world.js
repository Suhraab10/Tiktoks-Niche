// ===== Video 33: Kunstakademie – Basis-Helfer aus Video 32 =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const SK = "#f0c8a6", SLEEVE = "#5b6f8f", ARM = { sleeve: SLEEVE, skin: SK };
const ARM23 = { sleeve: "#6a5a4a", skin: SK };
function note(x, y, s, rot, col = "#9ab89a") { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rect(-60, -30, 120, 60, col, { lw: 3 }); ell(0, 0, 18, 18, shade(col, 0.8), { lw: 2 }); line([[-48, -18], [-30, -18]], { lw: 2 }); line([[30, 18], [48, 18]], { lw: 2 }); ctx.restore(); }
function bundle(x, y, s, rot = 0, col = "#9ab89a") { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rect(-62, -40, 124, 52, shade(col, 0.85), { lw: 3.5 }); rect(-62, -52, 124, 22, col, { lw: 3.5 }); for (let k = 0; k < 4; k++) line([[-58, -30 + k * 10], [58, -30 + k * 10]], { lw: 1.6, stroke: "#3b1d1660" });
  rect(-12, -54, 24, 68, "#e8dcc0", { lw: 3 }); ctx.restore(); }
function bread(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ell(0, 0, 90, 46, "#c98a46", { lw: 5 }); for (let k = -1; k <= 1; k++) line([[k * 36 - 14, -26], [k * 36 + 14, 22]], { lw: 4, stroke: "#8a5428" }); flatEll(-20, -18, 40, 12, "#ffffff", 0.22); ctx.restore(); }
function bgOld(t, o = {}) { sky("#cfc4ae", "#e8dcc4", -2600, -600); const W0 = 470;
  for (let i = -7; i <= 7; i++) { const h = 1350 + (hash(i, 1, 23) * 400) | 0, x = i * W0 - W0 / 2, col = ["#b8a488", "#a89a84", "#c4b090", "#9a8a74"][(i + 20) % 4];
    if (o.ruin && hash(i, 5, 23) < 0.6) { const r = h * (0.45 + hash(i, 6, 23) * 0.3); shape([[x, 0], [x, -r], [x + W0 * 0.3, -r - 120], [x + W0 * 0.45, -r + 60], [x + W0 * 0.7, -r - 200], [x + W0 - 6, -r + 30], [x + W0 - 6, 0]], shade(col, 0.85), { lw: 6 }); for (let k = 0; k < 3; k++) windowBox(x + 60 + k * 120, -r + 150, 70, 110, "#2a2420", shade(col, 0.7)); continue; }
    rect(x, -h, W0 - 6, h, col, { lw: 6 }); shape([[x - 20, -h], [x + W0 / 2, -h - 120], [x + W0 + 14, -h]], "#6a4a3a", { lw: 6 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) windowBox(x + 60 + c * 200, -h + 140 + r * 260, 130, 170, "#7a8a8a", "#e8dcc0");
    rect(x + 40, -340, W0 - 86, 340, shade(col, 0.8), { lw: 5 }); if (o.signs?.[i]) { rect(x + 60, -430, W0 - 126, 76, "#2a2420", { lw: 5 }); text(o.signs[i], x + W0 / 2 - 3, -392, 46, { fill: "#e8dcc0" }); } }
  ground("#8a8070", 0); for (let r = 0; r < 14; r++) for (let k = -30; k < 30; k++) { const y = 30 + r * r * 8, x = k * (60 + r * 12) + (r % 2) * 30; ell(x, y, 24 + r * 5, 10 + r * 2, "#9a9080", { lw: 2.5, wob: 1 }); }
  for (let i = -5; i <= 5; i += 2) { const x = i * 470; rect(x - 10, -640, 20, 640, "#2a2a2a", { lw: 4 }); shape([[x - 50, -640], [x + 50, -640], [x + 30, -720], [x - 30, -720]], "#3a3a3a", { lw: 4 }); flatEll(x, -680, 26, 30, "#f6e0a0", 0.8); }
}
function wheelbarrow(t, shake) { screen(); const b = Math.sin(t * 9) * 8 * shake;
  shape([[160, 1500 + b], [920, 1500 + b], [1010, 1120 + b], [70, 1120 + b]], "#6a5a48", { lw: 8 });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - (r % 2); k++) bundle(200 + k * 140 + (r % 2) * 70 + hash(r, k, 3) * 20, 1170 - r * 60 + b, 1.25, (hash(r, k, 4) - 0.5) * 0.3);
  ell(540, 1080 + b, 70, 70, "#3a3a3a", { lw: 7 }); tube([[60, 2100], [250, 1480 + b]], 50, 40, "#7a5a3a", { lw: 7 }); tube([[1020, 2100], [830, 1480 + b]], 50, 40, "#7a5a3a", { lw: 7 }); }
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#14080aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#14080aE6", { lw: 6 }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5 }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 38, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
// ===== Video 33: Figuren, Welten, HUD =====
ARM.sleeve = "#4a4a5a";
CAST.adolf = { skin: "#efd2bc", hair: "#2a1d16", style: "sidepart", brush: true, top: "#2e2e36", topStyle: "jacket", pants: "#2a2a30", shoes: "#1a1a1a", bw: 0.95, hw: 68 };
CAST.prof1 = { skin: "#eec4a2", hair: "#c9c4c0", style: "short", top: "#3a3a42", topStyle: "jacket", pants: "#2a2a30", shoes: "#1a1a1a", bw: 1.2, glasses: true, stache: true, hw: 74 };
CAST.prof2 = { skin: "#e3b08a", hair: "#8a8580", style: "short", top: "#4a3a3a", topStyle: "jacket", pants: "#2a2a30", shoes: "#1a1a1a", bw: 1.1, stache: true, hw: 72 };
const STUD = Array.from({ length: 6 }, (_, i) => ({ ...EXTRA[i + 2], topStyle: "jacket", top: ["#4a4a5a", "#5a4a3a", "#3a4a4a", "#6a5a4a", "#4a3a4a", "#3a3a3a"][i], style: ["short", "bowl", "short", "curly", "short", "bowl"][i], pants: "#3a3a3a" }));
// Redner-Gestik (Faust schütteln, Zeigefinger) – nie ein gestreckter Arm
function orator(c, t, on = 1) { const k = on * (0.6 + 0.4 * Math.abs(Math.sin(t * 5))); c.armR = { a: lerp(0.15, 2.2 + 0.25 * Math.sin(t * 9), k), b: lerp(-0.1, 1.0, k), h: "fist" }; c.armL = { a: lerp(-0.15, -1.1 + 0.3 * Math.sin(t * 6), on), b: lerp(0.1, -1.1, on), h: "point" }; c.lean = 0.08 * on * Math.sin(t * 3); c.brow = 0.9 * on; c.eyeS = 1 + 0.25 * on; return c; }
function adolf(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0, mo: talk("A", t), look: o.look || [0, 0.1], smile: o.smile ?? -0.1, blinkSeed: 13, hairWind: 0 }); idle(c, t, 13); if (o.orate) orator(c, t, o.orate);
  if (o.paint) { c.armR = { a: 1.4 + 0.2 * Math.sin(t * 4), b: 0.5 + 0.3 * Math.sin(t * 7), h: "fist" }; c.armL = { a: -0.6, b: -1.2, h: "open" }; c.extra = (R, AL, AR) => { line([AR.w, [AR.w[0] + 40, AR.w[1] - 70]], { lw: 7, stroke: "#8a5a3a" }); ell(AR.w[0] + 42, AR.w[1] - 74, 8, 8, o.col || "#c8323a", { lw: 2 }); ell(AL.w[0] - 10, AL.w[1] + 10, 60, 40, "#d8b88a", { lw: 4 }); for (let k = 0; k < 4; k++) ell(AL.w[0] - 40 + k * 22, AL.w[1] + 4, 9, 9, ["#c8323a", "#3a6ab0", "#f0c23a", "#3ec97a"][k], { lw: 2 }); }; }
  if (o.cheer) { const j = Math.abs(Math.sin(t * 7)); c.hop = j * 26; c.armL = { a: -2.7, b: 0.25, h: "fist" }; c.armR = { a: 2.7, b: -0.25, h: "fist" }; c.smile = 1; c.mo = Math.max(c.mo, 0.5); c.brow = 0; }
  if (o.sheet) { c.armL = { a: -0.9, b: -1.0, h: "open" }; c.extra = (R, AL, AR) => { rect(AL.w[0] - 140, AL.w[1] - 200, 160, 210, "#f4efe4", { lw: 4 }); for (let k = 0; k < 3; k++) rect(AL.w[0] - 120 + k * 45, AL.w[1] - 120 - k * 20, 38, 90 + k * 20, "#c8b8a0", { lw: 2.5 }); }; }
  drawChar(c, CAST.adolf); return c; }
// Gemälde (Häuser / Kirche / Brücke)
function painting(x, y, w, h, kind, frame = "#8a5a3a") { rect(x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28, frame, { lw: 5 }); rect(x - w / 2, y - h / 2, w, h, "#cfe0e6", { lw: 4 });
  flat([[x - w / 2, y + h * 0.2], [x + w / 2, y + h * 0.2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], "#9ab87a", 1);
  if (kind === 0) for (let k = 0; k < 3; k++) { const bx = x - w * 0.38 + k * w * 0.27; rect(bx, y - h * 0.15, w * 0.22, h * 0.4, ["#e8c8a0", "#d8a898", "#c8d0b8"][k], { lw: 2.5 }); shape([[bx - 6, y - h * 0.15], [bx + w * 0.11, y - h * 0.32], [bx + w * 0.22 + 6, y - h * 0.15]], "#9a5a4a", { lw: 2.5 }); }
  else if (kind === 1) { rect(x - w * 0.18, y - h * 0.1, w * 0.36, h * 0.35, "#e8dcc0", { lw: 2.5 }); rect(x - w * 0.07, y - h * 0.4, w * 0.14, h * 0.32, "#e8dcc0", { lw: 2.5 }); shape([[x - w * 0.09, y - h * 0.4], [x, y - h * 0.48], [x + w * 0.09, y - h * 0.4]], "#5a8a7a", { lw: 2.5 }); }
  else { flat([[x - w / 2, y + h * 0.05], [x + w / 2, y + h * 0.05], [x + w / 2, y + h * 0.25], [x - w / 2, y + h * 0.25]], "#6a9ac0", 1); shape([[x - w * 0.45, y + h * 0.08], [x - w * 0.2, y - h * 0.12], [x + w * 0.2, y - h * 0.12], [x + w * 0.45, y + h * 0.08]], null, { lw: 5, closed: false }); for (let k = -2; k <= 2; k++) line([[x + k * w * 0.1, y - h * 0.1], [x + k * w * 0.1, y + h * 0.08]], { lw: 3 }); } }
function easel(x, y, s, kind, back = false) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line([[-90, 0], [0, -520]], { lw: 8, stroke: "#8a5a3a" }); line([[90, 0], [0, -520]], { lw: 8, stroke: "#8a5a3a" }); line([[0, 0], [0, -500]], { lw: 7, stroke: "#7a4a2a" });
  if (back) rect(-150, -480, 300, 260, "#d8c8a8", { lw: 5 }); else if (kind < 0) { rect(-150, -480, 300, 260, "#f4efe4", { lw: 5 }); ell(0, -350, 50, 64, null, { lw: 3, closed: true }); } else painting(0, -350, 270, 230, kind); rect(-160, -220, 320, 20, "#8a5a3a", { lw: 4 }); ctx.restore(); }
// Prüfungssaal der Akademie
function bgAcademy(t) { ctx.fillStyle = "#e6dcc8"; ctx.fillRect(-4000, -3200, 8000, 3300);
  for (let k = -3; k <= 3; k++) { const x = k * 620; shape([[x - 160, -700], [x - 160, -1700], [x, -1900], [x + 160, -1700], [x + 160, -700]], "#bcd4dc", { lw: 7 }); line([[x, -1880], [x, -700]], { lw: 5 }); line([[x - 160, -1300], [x + 160, -1300]], { lw: 5 }); flat([[x - 160, -700], [x + 160, -700], [x + 260, 0], [x - 60, 0]], "#fff6d8", 0.2); rect(x + 270, -2000, 70, 2000, "#d8ccb4", { lw: 6 }); }
  rect(-4000, -2100, 8000, 100, "#c8b89a", { lw: 6 }); ground("#a88a6a", 0); for (let k = -20; k <= 20; k++) line([[k * 180, 0], [k * 300, 2200]], { lw: 3, stroke: "#3b1d1624" });
  for (let k = -2; k <= 2; k++) { rect(k * 520 - 40, -640, 80, 200, "#e8e2d6", { lw: 5 }); ell(k * 520, -700, 60, 70, "#f4f0e8", { lw: 5 }); }
  // Prüfertisch
  rect(-500, -340, 1000, 60, "#6a4a32", { lw: 6 }); rect(-480, -280, 960, 280, "#7a5a3a", { lw: 6 }); for (let k = 0; k < 5; k++) rect(-420 + k * 170, -370, 130, 34, "#f4efe4", { lw: 3 }); }
function examiners(t, y = -300, s = 0.95) { for (const [x, sp, k] of [[-220, CAST.prof1, 21], [200, CAST.prof2, 22]]) { const c = pose({ x, y, s, look: [0, 0.2], brow: 0.5, smile: -0.2, blinkSeed: k }); idle(c, t, k); c.armL = { a: -0.6, b: -1.4, h: "open" }; c.armR = { a: 0.6, b: 1.4, h: "fist" }; drawChar(c, sp); } rect(-500, -340, 1000, 60, "#6a4a32", { lw: 6 }); rect(-480, -280, 960, 280, "#7a5a3a", { lw: 6 }); }
function myBoard(t) { screen(); shape([[60, 1960], [140, 1220], [940, 1220], [1020, 1960]], "#f4efe4", { lw: 7 }); ell(540, 1520, 120, 150, null, { lw: 4, closed: true, stroke: "#3b1d1690" }); line([[480, 1480], [520, 1500]], { lw: 3 }); line([[560, 1500], [600, 1480]], { lw: 3 }); line([[540, 1500], [530, 1580], [550, 1585]], { lw: 3 });
  const x = 760 + Math.sin(t * 3) * 40, y = 1600 + Math.cos(t * 4) * 30; povArm(1, x, y, "fist", ARM); line([[x - 10, y - 40], [x - 60, y - 110]], { lw: 12, stroke: "#2a2a2a" }); }
// Aushang
function bgBoard(t, o = {}) { ctx.fillStyle = "#d8ccb4"; ctx.fillRect(-4000, -3200, 8000, 3300); for (let y = -3000; y < 0; y += 220) line([[-4000, y], [4000, y]], { lw: 3, stroke: "#3b1d1620" }); ground("#9a8a74", 0);
  rect(-520, -1900, 1040, 1250, "#8a6a4a", { lw: 8 }); rect(-470, -1850, 940, 1150, "#f4efe4", { lw: 5 }); text("K. K. AKADEMIE DER BILDENDEN KÜNSTE", 0, -1780, 36, { fill: "#3b1d16" }); text("AUFNAHME 1907 · MALERSCHULE", 0, -1720, 44, { fill: "#3b1d16" });
  const N = ["Franz B.", "Karl W.", "Josef M.", "Adolf H.", "Emil T.", "Rudolf K.", "Anton S.", "Ludwig P."]; N.forEach((n, k) => { const y = -1620 + k * 105; if (n === "Adolf H." && o.hi > 0) flat([[-300, y - 40], [300, y - 40], [300, y + 40], [-300, y + 40]], "#ffe14a", 0.8 * o.hi); text(n, -180, y, 54, { fill: "#2a2a2a", align: "left" }); text("aufgenommen", 230, y, 30, { fill: "#6a6a6a" }); });
  if (o.stamp > 0) { ctx.save(); ctx.translate(180, -1080); ctx.rotate(-0.15); ctx.scale(lerp(2.2, 1, eout(o.stamp)), lerp(2.2, 1, eout(o.stamp))); ctx.globalAlpha = clamp(o.stamp * 3); rrect(-260, -70, 520, 140, 16, null, { lw: 10, stroke: "#2a9a4a" }); text("AUFGENOMMEN", 0, 0, 70, { font: "Nunito", weight: "900", fill: "#2a9a4a" }); ctx.restore(); } }
// Atelier unterm Dach
function bgAtelier(t, o = {}) { const day = o.day ?? 1; ctx.fillStyle = mixc("#3a3448", "#e8d8bc", day); ctx.fillRect(-4000, -3200, 8000, 3300);
  shape([[-900, -2200], [-300, -1500], [-300, -900], [-900, -900]], mixc("#1a2040", "#bcd8e8", day), { lw: 7 }); line([[-600, -1850], [-600, -900]], { lw: 5 }); line([[-900, -1300], [-300, -1300]], { lw: 5 });
  if (day < 0.5) for (let k = 0; k < 8; k++) ell(-850 + hash(k, 1, 7) * 500, -1800 + hash(k, 2, 7) * 800, 4, 4, "#fff6c8", { lw: 0 });
  flat([[-900, -900], [-300, -900], [0, 0], [-1200, 0]], "#fff2c8", 0.25 * day); ground(mixc("#4a3a2a", "#a8845e", day), 0);
  const n = o.n ?? 6; for (let k = 0; k < n; k++) { const x = 250 + (k % 4) * 260, y = -1500 + Math.floor(k / 4) * 330; painting(x, y, 200, 170, k % 3); }
  for (let k = 0; k < Math.max(0, n - 6); k++) painting(-700 + k * 90, -140 - k * 8, 220, 180, k % 3);
  if (day < 0.6) flatEll(200, -700, 300, 300, "#ffd88a", (0.6 - day) * 0.5); }
const mixc = (a, b, u) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); return "#" + [16, 8, 0].map((s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, clamp(u))).toString(16).padStart(2, "0")).join(""); };
// Zeitung
function newspaper(x, y, s, head, sub, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rect(-300, -400, 600, 800, "#f0e8d4", { lw: 6 }); text("WIENER EXTRABLATT", 0, -330, 46, { fill: "#2a2a2a" }); line([[-270, -290], [270, -290]], { lw: 4 });
  text(head, 0, -190, Math.min(130, 900 / head.length), { font: "Nunito", weight: "900", fill: "#1a1a1a" }); text(sub, 0, -90, 36, { fill: "#3a3a3a" }); for (let k = 0; k < 9; k++) line([[-260, 0 + k * 38], [k % 3 === 2 ? 60 : 260, 0 + k * 38]], { lw: 4, stroke: "#9a9488" }); ctx.restore(); }
// Leere Halle (ohne Symbole)
function bgHallEmpty(t) { ctx.fillStyle = "#2a2a34"; ctx.fillRect(-5000, -4000, 10000, 4100); for (let k = -6; k <= 6; k++) rect(k * 500 - 30, -2600, 60, 2600, "#3a3a46", { lw: 5 });
  ground("#3a3430", 0); for (let r = 0; r < 9; r++) for (let k = -12; k <= 12; k++) { const y = 100 + r * r * 14 + r * 60, x = k * (70 + r * 14); rect(x - 22 - r * 2, y - 40 - r * 4, 44 + r * 4, 40 + r * 4, "#5a4a42", { lw: 2.5 }); }
  rect(-500, -600, 1000, 560, "#4a4a56", { lw: 6 }); rect(-90, -900, 180, 300, "#5a5a66", { lw: 6 }); for (const x of [-1600, 1600]) { shape([[x, -2600], [x - 400, 0], [x + 400, 0]], "#fff6d8", { lw: 0, alpha: 0.06 }); } flatEll(0, -700, 900, 700, "#fff6d8", 0.22); for (let k = 0; k < 3; k++) flatEll(0, -300 - k * 120, 420 - k * 80, 260 - k * 40, "#fff6d8", 0.12); }
// Geschichtsbuch
function historyBook(t, flip) { ctx.fillStyle = "#5a4a3a"; ctx.fillRect(-4000, -3200, 8000, 3300); for (let k = 0; k < 14; k++) line([[-4000, -2600 + k * 220], [4000, -2600 + k * 220]], { lw: 3, stroke: "#4a3a2a" });
  shape([[-760, -1100], [0, -1000], [760, -1100], [760, 200], [0, 300], [-760, 200]], "#f4efe4", { lw: 7 }); line([[0, -1000], [0, 300]], { lw: 5 });
  text("KAPITEL 1933", -380, -900, 52, { fill: "#3b1d16" }); for (let k = 0; k < 12; k++) line([[-680, -780 + k * 70], [-80 - (k % 4) * 60, -780 + k * 70]], { lw: 5, stroke: "#b8ac98" });
  ctx.save(); ctx.globalAlpha = clamp(flip); text("?", 380, -400, 520, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); text("1939 – 1945", 380, 50, 52, { fill: "#3b1d16" }); }
// Friedliche Straße (Familien)
function peaceStreet(t, dark) { bgOld(t, { signs: { "-1": "CAFÉ", "1": "SCHULE" } }); screen(); ctx.fillStyle = `rgba(20,20,40,${0.55 * dark})`; ctx.fillRect(0, 0, W, H); }
// Flohmarkt
function fleamarket(t) { sky("#a8cde0", "#eef0dc", -2600, -400); cloud(-400, -1500, 1.2); ground("#b8a890", 0); bgStreetFar(t);
  rect(-900, -320, 1800, 60, "#c8945a", { lw: 6 }); rect(-880, -260, 1760, 260, "#9a6a4a", { lw: 6 }); for (let k = 0; k < 5; k++) rect(-800 + k * 340, -470, 140, 150, ["#c45a4a", "#5a8a7a", "#d0a24a", "#6a7fb0", "#8a6a9a"][k], { lw: 4 });
  for (let k = 0; k < 3; k++) painting(-600 + k * 560, -760, 240, 200, (k + 1) % 3, "#c8a060");
  rrect(-400, -1250, 800, 120, 14, "#f4ecdc", { lw: 6 }); text("FLOHMARKT · ALLES MUSS RAUS", 0, -1190, 54, { fill: "#3b1d16" }); }
function bgStreetFar(t) { for (let i = -6; i <= 6; i++) { const x = i * 420, h = 900 + hash(i, 3, 3) * 400; rect(x - 200, -h, 400, h, ["#e8c8a0", "#d8b8c8", "#c8d8b8", "#e8dcc0"][(i + 9) % 4], { lw: 5 }); for (let r = 0; r < 3; r++) windowBox(x - 140, -h + 100 + r * 220, 100, 130); } }

// ---------- HUD ----------
function hud(t) {
  if (t < T.s1 + 0.3 || t > T.s13 - 0.1) return;
  if (t < T.s4) hudBox("WIEN", t > T.zweimal && t < T.urteil ? (t < T.acht ? "1907" : "1908") : "1907", "#ffe14a");
  else if (t < T.a3) { const y = Math.floor(lerp(1907, 1913.99, ramp(t, T.s4 + 0.3, T.a3 - 0.3))); hudBox("JAHR", String(y), "#ffe14a");
    if (t < T.s5) { screen(); ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 14); text("⏩ ZEITRAFFER ⏩", 540, 368, 38, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#000", sw: 8 }); ctx.restore(); } }
  else if (t > T.s6 && t < T.s7) hudBox("JAHR", "1914", "#ff5a4a");
  else if (t > T.s7 && t < T.s8) hudBox("JAHR", String(t < T.nieder ? 1915 + Math.floor(3 * ramp(t, T.s7, T.nieder)) : t < T.hyper ? 1918 : 1923), "#ff5a4a");
  else if (t > T.s12 + 0.2) hudBox("HEUTE", "2026", "#ffffff");
  factCard(t);
}
const FACTS = () => [[T.atelier, T.s5 - 0.1, "🏛️", "Laut eigener Aussage riet ihm der Rektor", "zur Architektur – doch ihm fehlte das Abitur."], [T.s5 + 0.1, T.s6 - 0.1, "🖼️", "In Wien verkaufte er gemalte Ansichten", "an Touristen und Rahmenhändler."]];
const OLD = Array.from({ length: 8 }, (_, i) => ({ ...EXTRA[i], top: ["#5a4a3a", "#3a3a42", "#6a5a4a", "#4a4a3a", "#7a6a5a", "#3a3430", "#5a5048", "#6a6258"][i], topStyle: "coat", style: i % 3 === 2 ? "bun" : "cap", cap: ["#3a3430", "#4a4038", "#2a2a2a"][i % 3], pants: "#3a3430" }));
