// ===== Video 36: Flugzeugtür – Helfer =====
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
// ===== Video 36: Flugzeugtür – Welt, Figuren, Effekte =====
const SK = "#f0c8a6", SHIRT = { sleeve: "#3a7ad8", skin: SK };
CAST.ich = { skin: SK, hair: "#6b3b22", style: "short", top: "#3a7ad8", topStyle: "tee", pants: "#c8b48a", shoes: "#f2f2f2", bw: 1.05, hw: 70 };
CAST.nachbar = { skin: "#e9b48e", hair: "#3a2418", style: "short", top: "#e8723a", topStyle: "tee", pants: "#3a4a6a", shoes: "#2a2a2a", bw: 1.25, stache: true, hw: 74 };
CAST.stew = { skin: "#f4d0b4", hair: "#2a1d18", style: "bun", top: "#1e2a5a", topStyle: "jacket", pants: "#1e2a5a", shoes: "#1a1a1a", bw: 0.9, lips: true, lash: true, hw: 66 };
CAST.pilot = { skin: "#d9a57e", hair: "#8a8580", style: "short", top: "#f4f4f4", topStyle: "tee", pants: "#1e1e2a", shoes: "#1a1a1a", bw: 1.15, stache: true, hw: 72 };
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
function heartIcon(x, y, s, col = "#ff3a4a", a = 1) { screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-90, -30, -40, -100, 0, -50); ctx.bezierCurveTo(40, -100, 90, -30, 0, 30); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#1a0a0a"; ctx.stroke(); ctx.restore(); }
const PAX = Array.from({ length: 24 }, (_, i) => ({ skin: ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"][Math.floor(hash(i, 1, 66) * 6)], hair: ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580", "#3a2418", "#1a1a1a"][Math.floor(hash(i, 2, 66) * 7)], empty: hash(i, 3, 66) < 0.12, big: hash(i, 4, 66) }));
// Kabine aus Ich-Perspektive (Bildschirmraum). o: fog, masks (0..1 gefallen), maskOn (Passagiere tragen Masken), panic, red, light
function cabinPOV(t, o = {}) { screen(); const vx = 600, vy = 640, lt = o.light ?? 1;
  ctx.fillStyle = mixc("#3a3c44", "#e6e4de", lt); ctx.fillRect(0, 0, W, H);
  shape([[0, 0], [W, 0], [vx + 120, vy - 140], [vx - 120, vy - 140]], mixc("#2e3038", "#f2f1ec", lt), { lw: 0 }); for (let k = 0; k < 7; k++) { const s = 1 / (1 + k * 0.5); rect(vx - 60 * s - 30, vy - 140 - 420 * s, 120 * s + 60, 18 * s, o.red ? "#ff5a5a" : "#fffbe6", { lw: 0 }); }
  shape([[0, 0], [vx - 120, vy - 140], [vx - 160, vy + 20], [0, 520]], mixc("#34363e", "#dcdad2", lt), { lw: 5 }); shape([[W, 0], [vx + 120, vy - 140], [vx + 160, vy + 20], [W, 520]], mixc("#34363e", "#dcdad2", lt), { lw: 5 });
  for (let k = 0; k < 6; k++) { const s = 1 / (1 + k * 0.45), x = lerp(vx - 160, -40, s), y = lerp(vy + 60, 640, s); rrect(x - 30 * s, y, 60 * s, 90 * s, 30 * s, o.out ? "#bcd4ec" : "#8ec0ea", { lw: 4 * s + 1 }); }
  ctx.fillStyle = mixc("#2a2c34", "#8a8e9a", lt); ctx.fillRect(0, vy + 20, W, H); shape([[vx - 70, vy + 20], [vx + 70, vy + 20], [vx + 330, H], [vx - 330, H]], mixc("#3a2a40", "#6a4a7a", lt), { lw: 0 });
  for (let k = 6; k >= 0; k--) { const s = 1.5 / (1 + k * 0.62), y = vy + 30 + 900 * s * 0.42, jit = (o.panic || 0) * 10 * noise(t * 9 + k, 3);
    for (const side of [-1, 1]) { const cx = vx + side * (90 + 260 * s) + jit; rrect(cx - 250 * s, y, 500 * s, 560 * s, 50 * s, mixc("#1e2a4a", "#2a4a8a", lt), { lw: 5 * s + 1 });
      for (let j = 0; j < 3; j++) { const p = PAX[(k * 6 + (side > 0 ? 3 : 0) + j) % 24]; if (p.empty || k === 0) continue; const hx = cx + (j - 1) * 160 * s + (o.panic ? Math.sin(t * 7 + j + k) * 14 * s : 0), hy = y - 20 * s + (o.brace ? 120 * s : 0) + (o.panic ? Math.abs(Math.sin(t * 5 + j)) * 10 * s : 0);
        ell(hx, hy, 62 * s, 70 * s, p.skin, { lw: 4 * s + 1 }); shape([[hx - 64 * s, hy - 10 * s], [hx - 60 * s, hy - 60 * s], [hx, hy - 82 * s], [hx + 60 * s, hy - 60 * s], [hx + 64 * s, hy - 10 * s]], p.hair, { lw: 4 * s + 1 });
        if (o.maskOn) { ell(hx + 0, hy + 70 * s, 34 * s, 28 * s, "#f0d23a", { lw: 3 * s + 1 }); line([[hx, hy + 50 * s], [hx + 10 * s, y - 500 * s]], { lw: 2 * s + 1, stroke: "#e8e4d8" }); } }
      if (o.masks && !o.maskOn) for (let j = 0; j < 3; j++) { const mx = cx + (j - 1) * 160 * s, drop = (o.masks) * 300 * s, sw = Math.sin(t * 6 + j + k) * 20 * s * (o.masks < 1.5 ? 1 : 0.3); line([[mx, y - 470 * s], [mx + sw, y - 470 * s + drop]], { lw: 2 * s + 1, stroke: "#e8e4d8" }); ell(mx + sw, y - 470 * s + drop + 22 * s, 30 * s, 24 * s, "#f0d23a", { lw: 3 * s + 1 }); } } }
  if (o.fog) fog(t, o.fog); if (o.red) { ctx.save(); ctx.globalAlpha = 0.18 * o.red * (0.7 + 0.3 * Math.sin(t * 8)); ctx.fillStyle = "#ff2a2a"; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
function fog(t, a) { screen(); for (let k = 0; k < 26; k++) { const x = ((hash(k, 1, 7) * 1500 - t * (120 + 200 * hash(k, 2, 7))) % 1500 + 1500) % 1500 - 200, y = hash(k, 3, 7) * 1920; flatEll(x, y, 260 + 120 * hash(k, 4, 7), 140, "#eef2f6", 0.22 * a); } ctx.save(); ctx.globalAlpha = 0.35 * a; ctx.fillStyle = "#eef2f6"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// Blick nach links auf die Tür (Bildschirmraum). open 0..1: Tür weg
function doorView(t, o = {}) { screen(); const op = o.open || 0; ctx.fillStyle = "#d8d6ce"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 9; k++) rect(0, k * 230, W, 6, "#c6c4bc", { lw: 0 });
  rrect(150, 180, 780, 1500, 120, "#bcbab2", { lw: 8 });
  if (op > 0) rrect(190, 220, 700, 1420, 100, "#000", { lw: 0, inner: () => { const g = ctx.createLinearGradient(0, 220, 0, 1640); g.addColorStop(0, "#0e3a8a"); g.addColorStop(1, "#8ec8f0"); ctx.fillStyle = g; ctx.fillRect(150, 200, 800, 1500);
    for (let k = 0; k < 10; k++) flatEll(((k * 170 - t * 1400) % 1200 + 1200) % 1200 - 100, 1300 + (k % 3) * 90, 220, 70, "#f4f6fa", 0.95); } });
  if (op < 1) { ctx.save(); const dx = op * 1400, rot = op * 0.9; ctx.translate(540 - dx, 930 - op * 300); ctx.rotate(-rot); ctx.translate(-540, -930);
    rrect(190, 220, 700, 1420, 100, "#ecebe6", { lw: 7 }); rrect(380, 380, 320, 380, 140, "#8ec0ea", { lw: 7, inner: () => { flatEll(540, 620, 200, 60, "#f4f6fa", 0.9); } });
    const hy = 1050 + (o.pull || 0) * 60; rrect(330, hy - 40, 420, 80, 30, "#d8323a", { lw: 7 }); text("ZIEHEN", 540, hy + 2, 40, { font: "Nunito", weight: "900", fill: "#fff" }); rrect(300, 1300, 480, 90, 16, "#2a9a5a", { lw: 6 }); text("NOTAUSGANG", 540, 1346, 48, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore(); }
  if (op > 0) streaks(t, op); }
function streaks(t, a) { screen(); ctx.save(); ctx.globalAlpha = 0.6 * a; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round"; for (let k = 0; k < 60; k++) { const y = hash(k, 1, 9) * 1920, x = ((hash(k, 2, 9) * 1600 - t * 2600) % 1600 + 1600) % 1600 - 200; ctx.lineWidth = 4 + hash(k, 3, 9) * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 160 + hash(k, 4, 9) * 200, y + (540 - x) * 0.02); ctx.stroke(); } ctx.restore(); }
// Fliegende Gegenstände Richtung Tür (links)
function debris(t, t0, a = 1) { if (t < t0) return; screen(); const u = t - t0; const items = ["📱", "📄", "🧢", "🥤", "📖", "🧸", "🕶️", "🧦", "📄", "🍫"];
  for (let k = 0; k < 18; k++) { const st = hash(k, 1, 5) * 1.4, v = u - st; if (v < 0) continue; const x = 1150 - v * (900 + 700 * hash(k, 2, 5)), y = 300 + hash(k, 3, 5) * 1300 + Math.sin(v * 6 + k) * 60; if (x < -150) continue;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(v * (4 + k)); ctx.font = `${70 + hash(k, 4, 5) * 60}px "Noto Color Emoji"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(items[k % items.length], 0, 0); ctx.restore(); } }
// Flugzeug außen (Welt). pitch: Nase runter (rad), y-Verschiebung
function skyOut(t, o = {}) { const g = ctx.createLinearGradient(0, -2600, 0, 1600); g.addColorStop(0, o.deep ? "#0a2a6a" : "#2a6ad0"); g.addColorStop(1, "#cfe8f8"); ctx.fillStyle = g; ctx.fillRect(-6000, -6000, 12000, 12000);
  for (let k = 0; k < 14; k++) { const x = ((k * 520 - t * (o.speed ?? 900)) % 7000 + 7000) % 7000 - 3500, y = 600 + (k % 4) * 140 + (o.cy || 0); cloud(x, y, 4 + (k % 3), "#f6f8fc"); } }
function plane(x, y, s, pitch = 0, hole = 0, t = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(pitch); ctx.scale(s, s);
  shape([[-60, -30], [180, 160], [260, 160], [120, -30]], "#c8ccd4", { lw: 6 }); shape([[-700, -60], [-860, -300], [-760, -300], [-620, -60]], "#d8323a", { lw: 6 });
  rrect(-760, -90, 1500, 180, 90, "#f4f6fa", { lw: 7 }); shape([[700, -90], [820, -40], [840, 10], [700, 90]], "#f4f6fa", { lw: 7 }); shape([[740, -60], [800, -40], [800, -10], [740, -10]], "#2a3a5a", { lw: 4 });
  rect(-760, 10, 1560, 18, "#d8323a", { lw: 0 }); for (let k = 0; k < 18; k++) ell(-560 + k * 66, -28, 12, 16, "#3a5a8a", { lw: 3 });
  if (hole) { rrect(-130, -70, 70, 110, 14, "#111", { lw: 5 }); ctx.save(); ctx.globalAlpha = 0.8 * hole; for (let k = 0; k < 8; k++) { const u = ((t * 2 + k / 8) % 1); flatEll(-95 - u * 500, -20 + Math.sin(k) * 30 + u * 60, 40 + u * 120, 24 + u * 60, "#eef2f6", 1 - u); } ctx.restore(); }
  shape([[-100, 20], [-40, 20], [200, 300], [120, 300]], "#b8bcc6", { lw: 6 }); rrect(40, 120, 140, 60, 30, "#9aa0aa", { lw: 5 }); ctx.restore(); }
// Figuren im Bildschirmraum
function person(t, sp, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0, blinkSeed: o.seed || 1, look: o.look || [0, 0], smile: o.smile ?? 0, brow: o.brow || 0, mo: o.mo || 0, open: o.open ?? 1, teeth: o.teeth || 0, sweat: o.sweat || 0, browUp: o.browUp || 0 }); idle(c, t, o.seed || 1); if (o.pose) o.pose(c); c.noShadow = true; drawChar(c, sp);
  if (o.mask) { const hx = x + (o.turn || 0) * 10 * s, hy = y - 470 * s; ell(hx, hy, 40 * s, 32 * s, "#f0d23a", { lw: 4 }); line([[hx, hy - 30 * s], [hx + 20 * s, hy - 700 * s]], { lw: 3, stroke: "#e8e4d8" }); } return c; }
function zzz(t, x, y) { for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; text("z", x + u * 80 + k * 10, y - u * 160, 50 + u * 40, { font: "Nunito", weight: "900", fill: `rgba(255,255,255,${1 - u})`, stroke: "#000", sw: 6 }); } }
function pressureDiagram(t, u) { screen(); ctx.fillStyle = "#14161f"; ctx.fillRect(0, 0, W, H); rect(470, 250, 140, 1100, "#ecebe6", { lw: 7 }); rect(430, 250, 40, 1100, "#9aa0aa", { lw: 6 }); rect(610, 250, 40, 1100, "#9aa0aa", { lw: 6 });
  text("KABINE", 230, 400, 46, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); text("DRAUSSEN", 850, 400, 46, { font: "Nunito", weight: "900", fill: "#ffb03a" }); text("viel Luft", 230, 455, 38, { font: "Nunito", weight: "900", fill: "#ffffffb0" }); text("dünne Luft", 850, 455, 38, { font: "Nunito", weight: "900", fill: "#ffffffb0" });
  for (let k = 0; k < 26; k++) ell(80 + hash(k, 1, 3) * 300 + Math.sin(t * 3 + k) * 10, 450 + hash(k, 2, 3) * 850, 18, 18, "#3a9aff", { lw: 3 }); for (let k = 0; k < 7; k++) ell(700 + hash(k, 3, 3) * 300 + Math.sin(t * 3 + k) * 10, 450 + hash(k, 4, 3) * 850, 18, 18, "#ff8a3a", { lw: 3 });
  for (let k = 0; k < 5; k++) { const y = 480 + k * 190, x = 300 + 60 * u + Math.sin(t * 6 + k) * 8; shape([[x, y - 26], [x + 110, y - 26], [x + 110, y - 52], [x + 170, y], [x + 110, y + 52], [x + 110, y + 26], [x, y + 26]], "#ff4a4a", { lw: 5 }); } }
function newsPhone(t, u) { screen(); ctx.save(); ctx.translate(540, lerp(2200, 980, eout(u))); ctx.rotate(-0.04); rrect(-300, -560, 600, 1120, 70, "#14161c", { lw: 8 }); rrect(-270, -520, 540, 1040, 50, "#f4f4f0", { lw: 0 });
  rect(-270, -440, 540, 80, "#c8323a", { lw: 0 }); text("EILMELDUNG", 0, -400, 44, { font: "Nunito", weight: "900", fill: "#fff" }); text("Januar 2024 · USA", 0, -310, 34, { font: "Nunito", weight: "900", fill: "#7a7a7a" });
  text("Teil der Wand", 0, -220, 52, { font: "Nunito", weight: "900", fill: "#1a1a1a" }); text("fliegt im Steigflug", 0, -160, 52, { font: "Nunito", weight: "900", fill: "#1a1a1a" }); text("aus Flugzeug", 0, -100, 52, { font: "Nunito", weight: "900", fill: "#1a1a1a" });
  rrect(-230, -40, 460, 300, 20, "#8ec0ea", { lw: 5, inner: () => { flatEll(0, 200, 300, 80, "#f4f6fa", 1); rrect(-150, 40, 300, 140, 50, "#f4f6fa", { lw: 5 }); rrect(-20, 70, 40, 70, 8, "#111", { lw: 3 }); } });
  text("Alle Passagiere überleben", 0, 320, 40, { font: "Nunito", weight: "900", fill: "#2a8a4a" }); ctx.restore(); }
function hud(t) { if (t < T.s1 + 0.2 || t > T.s16) return;
  if (t < T.s3) hudBox("FLUGHÖHE", "11.000 m", "#ffffff");
  else if (t > T.s4 && t < T.y1) hudBox("DRUCK AUF DIE TÜR", Math.round(lerp(0, 8, eout(ramp(t, T.kabine4, T.tonnen)))) + " Tonnen", "#ffb03a");
  else if (t > T.s7 && t < T.s8) hudBox("AUSSENTEMPERATUR", t > T.minus - 0.1 ? "−55 °C" : "…", "#9fd8ff");
  else if (t > T.sek - 0.1 && t < T.s10) hudBox("SEKUNDEN BIS BEWUSSTLOS", String(Math.max(0, Math.ceil(30 - (t - T.sek) * 1.6))), "#ff4a4a");
  else if (t > T.s10 && t < T.s13) { const h = lerp(11000, 3000, eio(ramp(t, T.nase, T.ruhe))); hudBox("FLUGHÖHE", fmt(Math.round(h / 10) * 10) + " m", h < 3100 ? "#3effa0" : "#ff8a3a"); }
  if (t > T.s6 && t < T.s14) { screen(); ctx.save(); ctx.globalAlpha = 0.85; text("💭 GEDANKENSPIEL", 540, 368, 34, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#000", sw: 8 }); ctx.restore(); }
  factCard(t); }
const FACTS = () => [[T.y1 - 0.2 - 2.6, T.y1 - 0.15, "🇰🇷", "2023, Südkorea: Ein Passagier öffnet die Tür –", "kurz vor der Landung, in rund 200 m Höhe."], [T.s12 + 0.3, T.s13 - 0.15, "🪟", "Flugzeugfenster haben ein winziges Loch –", "für den Druckausgleich."]];
