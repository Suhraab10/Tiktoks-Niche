// ===== Video 37: Treibsand – Helfer =====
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
// ===== Video 37: Treibsand – Welt, Figuren, Effekte =====
const SK = "#f0c8a6", JACKET = { sleeve: "#f2c21a", skin: SK };
CAST.ich = { skin: SK, hair: "#6b3b22", style: "short", top: "#f2c21a", topStyle: "jacket", pants: "#3a4a6a", shoes: "#e8e8e8", bw: 1.05, hw: 70 };
const SOCK = { ...CAST.ich, shoes: "#d8d4cc" };
const KUMPEL = { ...CAST.tim, top: "#3a8a6a" };
const MUD = "#7a6a58", MUD2 = "#6a5a4a", MUDWET = "#5a4e44";
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
const GY = 220;
// Seitenansicht Watt (Welt). flood: Wasser von links bis x
function wattSide(t, o = {}) { const ev = o.evening || 0; sky(mixc("#7ab0dc", "#e8906a", ev), mixc("#dceaf2", "#f6d0a0", ev), -2600, -150);
  for (let k = 0; k < 7; k++) cloud(-2600 + k * 800 + ((t * 20) % 800), -1500 + (k % 3) * 220, 2.6, mixc("#f6f3ea", "#f8d8c0", ev));
  for (let k = 0; k < 5; k++) { const x = ((k * 700 + t * 160) % 5000) - 2500, y = -900 - (k % 2) * 200 + Math.sin(t * 3 + k) * 30, f = Math.sin(t * 8 + k) * 18; line([[x - 40, y + f], [x, y], [x + 40, y + f]], { lw: 6, stroke: "#3a3a3a" }); }
  rect(-6000, -170, 12000, 30, "#5a8ab0", { lw: 0 }); for (let k = 0; k < 40; k++) if (Math.sin(t * 6 + k * 1.7) > 0.6) flatEll(-3000 + k * 150, -158, 20, 4, "#ffffff", 0.9);
  ctx.fillStyle = MUD; ctx.fillRect(-6000, -150, 12000, 6000); for (let k = 0; k < 14; k++) { const y = -140 + Math.pow(k / 14, 1.6) * 1400; line([[-6000, y], [6000, y + 4]], { lw: 3 + k * 0.6, stroke: MUD2 }); }
  for (let k = 0; k < 10; k++) flatEll(-2400 + k * 520 + (k % 2) * 160, -60 + (k % 4) * 90, 160 + (k % 3) * 60, 18 + (k % 2) * 10, "#9ab8cc", 0.7);
  if (o.flood !== undefined) floodSide(t, o.flood); }
function floodSide(t, x) { ctx.save(); ctx.globalAlpha = 0.88; shape([[-6000, -150], [x + 60 * Math.sin(t * 2), -150], [x + 30 + 50 * Math.sin(t * 2.4), 200], [x + 60 * Math.sin(t * 1.8), 2000], [-6000, 2000]], "#5a8ab0", { lw: 0 }); ctx.restore();
  for (let k = 0; k < 8; k++) flatEll(x - 40 + Math.sin(t * 3 + k) * 20, -100 + k * 200, 70, 14, "#ffffff", 0.7); for (let k = 0; k < 20; k++) if (Math.sin(t * 5 + k * 2.1) > 0.5) flatEll(x - 200 - k * 180, -120 + (k % 5) * 260, 24, 5, "#ffffff", 0.8); }
// Vordergrund-Matsch über eingesunkener Figur (Welt)
function mudFront(t, x, w = 260, wob = 0) { ctx.fillStyle = MUD; ctx.fillRect(-6000, GY, 12000, 6000); for (let k = 0; k < 6; k++) line([[-6000, GY + 120 + k * 160], [6000, GY + 124 + k * 160]], { lw: 5, stroke: MUD2 });
  ell(x, GY + 4, w * (1 + 0.06 * Math.sin(t * 10) * wob), 32, MUDWET, { lw: 5 }); for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; ell(x, GY + 4, w * (1 + u * 0.8 * wob), 32 * (1 + u * 0.8 * wob), null, { lw: 3 * (1 - u) * wob + 0.01, stroke: "#4a3e34" }); } }
function ich(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0, blinkSeed: 5, look: o.look || [0, 0], smile: o.smile ?? 0.2, brow: o.brow || 0, browUp: o.browUp || 0, mo: o.mo || 0, open: o.open ?? 1, sweat: o.sweat || 0, teeth: o.teeth || 0 }); if (o.walk) walkPose(c, t, o.walk); else idle(c, t, 5); if (o.pose) o.pose(c); drawChar(c, o.sp || CAST.ich); return c; }
function kumpel(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? -0.4, blinkSeed: 12, look: o.look || [-0.4, 0], mo: talk("K", t), smile: o.smile ?? 0.5, brow: o.brow ?? 0, teeth: o.teeth || 0 }); if (o.walk) walkPose(c, t, o.walk); else idle(c, t, 12); if (o.pose) o.pose(c); drawChar(c, KUMPEL); return c; }
const panicArms = (t) => (c) => { c.armL = { a: -1.6 - 0.5 * Math.sin(t * 9), b: -0.6, h: "open" }; c.armR = { a: 1.6 + 0.5 * Math.sin(t * 9 + 1), b: 0.6, h: "open" }; };
// POV aufs Watt (Bildschirmraum). hz: Horizont, flood 0..1 (Wasser kommt näher), legs: Einsinktiefe 0..1 (-1 = keine Beine)
function wattPOV(t, o = {}) { screen(); const hz = o.hz ?? 700, g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, "#6aa6d8"); g.addColorStop(1, "#dceaf2"); ctx.fillStyle = g; ctx.fillRect(-200, -400, W + 400, hz + 400);
  for (let k = 0; k < 5; k++) cloud(((k * 280 + t * 15) % 1500) - 200, hz - 420 + (k % 2) * 120, 1.8, "#f6f3ea"); ctx.fillStyle = MUD; ctx.fillRect(-200, hz, W + 400, H + 400);
  for (let k = 0; k < 16; k++) { const y = hz + Math.pow(k / 16, 2) * 1500; line([[-200, y], [W + 200, y + 2]], { lw: 2 + k * 0.8, stroke: MUD2 }); } for (let k = 0; k < 7; k++) { const d = (k + 1) / 8, y = hz + d * d * 1300; flatEll(100 + hash(k, 1, 4) * 900, y, 140 * d + 30, 14 * d + 4, "#a8c4d8", 0.7); }
  const fl = o.flood ?? 0, fy = hz + Math.pow(fl, 1.5) * 1100; ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = "#5a8ab0"; ctx.fillRect(-200, hz - 6, W + 400, fy - hz + 6); ctx.restore(); for (let k = 0; k < 30; k++) if (Math.sin(t * 6 + k * 1.9) > 0.5) flatEll(hash(k, 1, 8) * W, hz + hash(k, 2, 8) * (fy - hz), 18, 4, "#ffffff", 0.9); line([[-200, fy], [W + 200, fy]], { lw: 6, stroke: "#eef4f8" });
  const L = o.legs ?? -1; if (L >= 0) { const sy = lerp(1560, 1250, L); ctx.fillStyle = MUD; ctx.fillRect(-200, sy - 60, W + 400, H); for (let k = 0; k < 5; k++) line([[-200, sy + 80 + k * 90], [W + 200, sy + 82 + k * 90]], { lw: 4, stroke: MUD2 });
    ell(540, sy, 420, 70, MUDWET, { lw: 6 }); for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; ell(540, sy, 420 * (1 + u * 0.5), 70 * (1 + u * 0.5), null, { lw: 4 * (1 - u) + 0.01, stroke: "#4a3e34" }); }
    for (const d of [-1, 1]) { tube([[540 + d * 260, H + 300], [540 + d * 160, sy + 10]], 220, 180, "#3a4a6a", { lw: 7 }); flatEll(540 + d * 160, sy + 14, 100, 26, MUDWET, 1); flatEll(540 + d * 160 + 30, sy - 40, 30, 14, "#6a5a4a", 0.9); } } }
function povFeet(t, step, sink) { screen(); for (const d of [-1, 1]) { const ph = d * Math.sin(t * 6 * step); const fy = 1480 - 140 * Math.max(0, ph) + (d > 0 ? sink * 260 : 0); tube([[540 + d * 230, H + 300], [540 + d * 150, fy]], 210, 170, "#3a4a6a", { lw: 7 }); if (!(d > 0 && sink > 0.5)) ell(540 + d * 150, fy + 40, 120, 70, "#e8e8e8", { lw: 7 }); } }
// Querschnitt: Sandkörner + Wasser
function grains(t, liquid, pack) { screen(); ctx.fillStyle = "#3a2e24"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#5a8ab0"; ctx.fillRect(0, 300, W, 1500);
  rect(440, 200, 200, 900 + 0, "#3a4a6a", { lw: 7 }); ell(540, 1120, 110, 50, "#e8e8e8", { lw: 6 });
  for (let k = 0; k < 140; k++) { let x = 40 + (k % 14) * 72 + ((Math.floor(k / 14)) % 2) * 36, y = 340 + Math.floor(k / 14) * 140; if (x > 410 && x < 670 && y < 1180) continue;
    x += liquid * Math.sin(t * 9 + k) * 20; y += liquid * Math.cos(t * 7 + k * 1.3) * 20; if (pack > 0) { const dx = 540 - x; x += Math.sign(dx) * pack * Math.min(60, Math.abs(dx) * 0.12); }
    ell(x, y, 30, 26, ["#d8b878", "#c8a868", "#e0c088"][k % 3], { lw: 4, rot: k }); }
  text(liquid > 0.5 ? "SAND WIRD FLÜSSIG" : pack > 0.5 ? "SAND SACKT ZUSAMMEN" : "SAND + WASSER", 540, 1480, 62, { font: "Nunito", weight: "900", fill: "#fff", stroke: "#000", sw: 12 }); }
function beakers(t, u) { screen(); ctx.fillStyle = "#14202a"; ctx.fillRect(0, 0, W, H);
  for (const [x, lab, col, lvl] of [[290, "WASSER", "#5a8ab0", 1], [790, "TREIBSAND", "#a8865a", 0]]) { rrect(x - 200, 420, 400, 900, 40, "#e8f2ff30", { lw: 7 }); rect(x - 190, 640, 380, 670, col, { lw: 0 });
    const py = lvl ? lerp(560, 1160, u) : lerp(560, 760, u); const c = pose({ x, y: py + 300 * 0.62, s: 0.62, smile: lvl ? -0.4 : 0.4, brow: lvl ? 0.8 : 0, blinkSeed: 3 }); idle(c, t, 3); c.armL = { a: -2.2, b: -0.3, h: "open" }; c.armR = { a: 2.2, b: 0.3, h: "open" }; drawChar(c, CAST.ich);
    ctx.save(); ctx.globalAlpha = 0.8; rect(x - 190, 640, 380, 670, col, { lw: 0 }); ctx.restore(); line([[x - 190, 640], [x + 190, 640]], { lw: 6, stroke: "#ffffff" }); text(lab, x, 1400, 58, { font: "Nunito", weight: "900", fill: "#fff", stroke: "#000", sw: 10 }); }
  if (u > 0.95) { text("1 g/cm³", 290, 380, 42, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); text("≈ 2 g/cm³", 790, 380, 42, { font: "Nunito", weight: "900", fill: "#ffd08a" }); } }
function carLift(t, u) { screen(); ctx.fillStyle = "#1a1e26"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, lerp(1100, 900, u) + Math.sin(t * 30) * 4 * u); shape([[-330, 0], [-300, -110], [-170, -120], [-90, -220], [150, -220], [240, -120], [330, -100], [340, 0]], "#c8323a", { lw: 8 });
  shape([[-70, -200], [130, -200], [200, -125], [-150, -125]], "#9ac8e8", { lw: 5 }); for (const x of [-190, 200]) { ell(x, 10, 70, 70, "#2a2a2a", { lw: 6 }); ell(x, 10, 30, 30, "#9aa0aa", { lw: 4 }); } ctx.restore();
  for (let k = 0; k < 3; k++) { const x = 300 + k * 240, y = 1400 - u * 60; shape([[x - 30, y], [x - 30, y - 140], [x - 70, y - 140], [x, y - 230], [x + 70, y - 140], [x + 30, y - 140], [x + 30, y]], "#3effa0", { lw: 6 }); }
  text("≈ AUTO HOCHHEBEN", 540, 1600, 78, { font: "Nunito", weight: "900", fill: "#ffe14a", stroke: "#000", sw: 12 }); }
function shoeInMud(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.4); shape([[-60, -10], [40, -30], [70, 10], [-60, 20]], "#e8e8e8", { lw: 6 }); line([[-20, -16], [20, -26]], { lw: 4, stroke: "#c8323a" }); ctx.restore(); }
function signPost(x, y) { rect(x - 10, y - 420, 20, 420, "#6a4a3a", { lw: 4 }); rrect(x - 230, y - 560, 460, 170, 14, "#f4f2ee", { lw: 6 }); text("⚠ WATTWANDERN", x, y - 510, 40, { font: "Nunito", weight: "900", fill: "#c8323a" }); text("NUR MIT FÜHRUNG", x, y - 450, 40, { font: "Nunito", weight: "900", fill: "#1a1a1a" }); }
function hud(t) { if (t < T.s1 + 0.2 || t > T.s16) return;
  if (t < T.s2) hudBox("WATT · ABSTAND ZUM UFER", fmt(lerp(1800, 2400, ramp(t, T.s1, T.s2))) + " m", "#ffffff");
  else if (t > T.zack - 0.1 && t < T.s5) hudBox("EINGESUNKEN", Math.round(lerp(0, 55, eout(ramp(t, T.zack - 0.1, T.zack + 0.5))) + lerp(0, 15, ramp(t, T.zack + 0.5, T.s5))) + " cm", "#ffb03a");
  else if (t > T.s7 && t < T.s8) hudBox("EINGESUNKEN", Math.round(lerp(70, 90, ramp(t, T.s7, T.huefte))) + " cm", t > T.huefte ? "#3effa0" : "#ffb03a");
  else if (t > T.flut - 0.3 && t < T.genau + 0.3) { const d = lerp(600, 0, ramp(t, T.flut - 0.3, T.wasser12)); hudBox("FLUT ENTFERNT", fmt(Math.round(d / 5) * 5) + " m", d < 150 ? "#ff4a4a" : "#9fd8ff"); }
  factCard(t); }
const FACTS = () => [[T.s9 + 0.2, T.s10 - 0.1, "🌊", "Die Flut kommt im Watt etwa alle 12 Stunden –", "und oft schneller, als man denkt."], [T.s12 + 0.3, T.s13 - 0.15, "🚨", "Notruf an der Küste: 112.", "Die Seenotretter sind rund um die Uhr im Einsatz."]];
