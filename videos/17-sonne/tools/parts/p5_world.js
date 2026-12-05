// ===== Video 17: Strand-Welt (Ich-Perspektive), Sonne explodiert =====
CAST.boss = { skin: "#eab896", hair: "#4a4440", style: "short", top: "#3a3f4a", topStyle: "jacket", pants: "#2a2a30", shoes: "#2a2a2a", bw: 1.3, stache: true, hw: 76 };
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const HZ = -400, SHORE = -150, SUN = [150, -1000];
// Zustand der Katastrophe zur Zeit t
function fx(t) {
  return { bright: eio(ramp(t, T.null, T.s8 + 0.5)), fire: ramp(t, T.schirm - 0.2, T.schirm + 1.8), boil: ramp(t, T.s10, T.s11 + 1.5),
    ball: eio(ramp(t, T.s11 - 0.2, T.s12 + 1.5)), panic: ramp(t, T.s6 + 0.8, T.s6 + 2.0), smoke: ramp(t, T.schirm, T.s11) };
}
const mix = (a, b, u) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const c = [16, 8, 0].map((s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, u))); return "#" + c.map((x) => x.toString(16).padStart(2, "0")).join(""); };
// ---------- Figuren klein ----------
function bather(x, y, s, k, t, F) {
  const skin = ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33"][k % 5], sw = ["#e8323e", "#3a6ab0", "#f0c23a", "#3ec97a", "#b06ab3", "#ff7a59"][k % 6];
  const mode = F.panic > hash(k, 4, 2) * 0.8 ? "run" : ["lie", "sit", "stand", "sit", "lie"][k % 5];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (mode === "lie") { rect(-70, -14, 140, 28, ["#5b8def", "#ff7a59", "#3ec97a", "#f4f2ee"][k % 4], { lw: 3 }); tube([[-50, -18], [40, -18]], 22, 20, skin, { lw: 3 }); rect(-10, -30, 34, 22, sw, { lw: 3 }); ell(-58, -24, 16, 16, skin, { lw: 3 }); }
  else if (mode === "sit") { tube([[0, -10], [0, -60]], 26, 22, k % 3 ? ["#f4f2ee", "#5b8def", "#ffd166", "#3ec97a", "#ff7a59"][k % 5] : skin, { lw: 3 }); rect(-14, -30, 28, 20, sw, { lw: 3 }); tube([[0, -10], [30, -6], [40, 0]], 12, 10, skin, { lw: 3 }); ell(0, -78, 17, 17, skin, { lw: 3 }); }
  else { const r = mode === "run", ph = Math.sin(t * 16 + k), dx = r ? ph * 6 : 0;
    tube([[-6, 0], [-6 - (r ? ph * 10 : 0), -40]], 11, 10, skin, { lw: 3 }); tube([[6, 0], [6 + (r ? ph * 10 : 0), -40]], 11, 10, skin, { lw: 3 });
    rect(-15, -55, 30, 20, sw, { lw: 3 }); tube([[0, -50], [0, -95]], 28, 24, k % 3 ? ["#f4f2ee", "#5b8def", "#ffd166", "#3ec97a", "#ff7a59"][k % 5] : skin, { lw: 3 }); ell(dx, -112, 16, 16, skin, { lw: 3 });
    if (r) { tube([[0, -88], [-18, -118]], 9, 8, skin, { lw: 3 }); tube([[0, -88], [18, -122]], 9, 8, skin, { lw: 3 }); } }
  ctx.restore();
}
function umbrella(x, y, s, k, F) {
  const c = ["#e8323e", "#3a6ab0", "#f0c23a", "#3ec97a", "#ff7a59"][k % 5], burn = F.fire > hash(k, 9, 3) * 0.7 ? clamp((F.fire - hash(k, 9, 3) * 0.7) * 3) : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -150]], { lw: 6, stroke: "#5a4a3a" });
  if (burn < 0.9) { const P = [[-110, -130], [-80, -168], [0, -185], [80, -168], [110, -130]]; shape([...P, [0, -140]], burn > 0.3 ? shade(c, 0.6) : c, { lw: 4 }); for (let q = 0; q < 2; q++) shape([[-66 + q * 88, -170], [-22 + q * 88, -182], [-12 + q * 88, -136], [-56 + q * 88, -134]], "#f4f2ee", { lw: 0, alpha: 1 - burn }); }
  if (burn > 0) flame(0, -170, 0.9 * burn, k);
  ctx.restore();
}
function flame(x, y, s, k) {
  const t = TNOW; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [col, w, h] of [["#ff5a1f", 70, 150], ["#ffb020", 46, 105], ["#fff2a0", 24, 60]]) { const f = 1 + 0.18 * Math.sin(t * 17 + k * 3); shape([[-w, 0], [-w * 0.6, -h * 0.5 * f], [0, -h * f], [w * 0.6, -h * 0.55 * f], [w, 0], [0, 30]], col, { lw: col === "#ff5a1f" ? 4 : 0 }); }
  ctx.restore();
}
function smokeCol(x, y, s, k, a) { if (a <= 0) return; const t = TNOW; for (let q = 0; q < 7; q++) { const u = ((t * 0.35 + q / 7 + hash(k, q, 5)) % 1); flatEll(x + Math.sin(u * 4 + k) * 60 * s, y - u * 900 * s, (60 + u * 160) * s, (50 + u * 120) * s, "#2a2624", a * 0.75 * (1 - u * 0.6)); } }
function boat(x, y, s, F) { ctx.save(); ctx.translate(x + Math.sin(TNOW * 0.6 + x) * 8, y); ctx.scale(s, s); shape([[-80, 0], [80, 0], [55, 30], [-55, 30]], "#f4f2ee", { lw: 4 }); line([[0, 0], [0, -170]], { lw: 5 }); shape([[4, -165], [4, -10], [90, -10]], F.boil > 0.5 ? "#c8b8a0" : "#fff", { lw: 4 }); ctx.restore(); }
function iceTruck(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-220, -230, 440, 200, 24, "#f4f2ee", { lw: 6 }); rect(-220, -110, 440, 30, "#ff7aa8", { lw: 0 }); rrect(-120, -210, 200, 90, 12, "#8ec9e6", { lw: 5 }); text("EIS", 140, -180, 54, { font: "Nunito", weight: "900", fill: "#e8323e" });
  shape([[-60, -290], [-30, -230], [0, -290]], "#d9a35a", { lw: 4 }); ell(-30, -305, 34, 30, "#ffb3c7", { lw: 4 }); ell(-150, -20, 40, 40, "#2a2a30", { lw: 5 }); ell(150, -20, 40, 40, "#2a2a30", { lw: 5 }); ctx.restore(); }
function tower(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const d of [-60, 60]) line([[d, 0], [d * 0.6, -260]], { lw: 8, stroke: "#c8a070" }); rect(-90, -330, 180, 80, "#e8323e", { lw: 5 }); shape([[-110, -330], [110, -330], [0, -400]], "#f4f2ee", { lw: 5 }); rect(-40, -310, 80, 40, "#8ec9e6", { lw: 4 }); line([[95, -330], [95, -470]], { lw: 4 }); shape([[95, -470], [170, -450], [95, -430]], "#f0c23a", { lw: 3 }); ctx.restore(); }
function lighthouse(x, y, s, glow) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); flatEll(0, 10, 200, 40, "#6a6058", 1); shape([[-60, 0], [60, 0], [36, -420], [-36, -420]], "#f4f2ee", { lw: 5 }); for (let q = 0; q < 3; q++) shape([[-55 + q * 8, -60 - q * 130], [55 - q * 8, -60 - q * 130], [52 - q * 8, -110 - q * 130], [-52 + q * 8, -110 - q * 130]], "#e8323e", { lw: 0 });
  rect(-46, -480, 92, 60, "#f0d890", { lw: 5 }); shape([[-56, -480], [56, -480], [0, -540]], "#3a3a40", { lw: 5 }); if (glow > 0) flat([[-62, -540], [62, -540], [62, 0], [-62, 0]], "#ff6a20", glow * 0.5); ctx.restore(); }
function gull(x, y, s, t, fly) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const f = fly ? Math.sin(t * 18) : 0.2;
  ell(0, 0, 46, 24, "#f4f2ee", { lw: 4 }); ell(40, -22, 20, 18, "#f4f2ee", { lw: 4 }); shape([[56, -22], [82, -16], [56, -14]], "#f0b030", { lw: 3 }); ell(44, -26, 3, 3, OUT, { lw: 0 });
  shape([[-10, -8], [-60, -40 - f * 40], [20, -12]], "#c8ccd0", { lw: 4 }); if (!fly) { line([[-6, 20], [-6, 44]], { lw: 4, stroke: "#f0b030" }); line([[10, 20], [10, 44]], { lw: 4, stroke: "#f0b030" }); } ctx.restore(); }
function fries(x, y, s, n) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let q = 0; q < n; q++) rect(-34 + q * 12, -70 - (q % 2) * 12, 9, 50, "#f6d04a", { lw: 2.5 }); shape([[-44, -30], [44, -30], [34, 30], [-34, 30]], "#e8323e", { lw: 4 }); ctx.restore(); }
// ---------- ganze Strand-Welt ----------
function beach(t, o = {}) {
  const F = fx(t), b = F.bright;
  // Himmel
  const top = mix(mix("#7fb4e0", "#fff3c8", b), "#ff8a30", F.ball * 0.8), bot = mix(mix("#f6e2c4", "#fffbe8", b), "#ffd060", F.ball * 0.8);
  sky(top, bot, -3400, HZ);
  if (b < 0.6) for (const [x, y, s] of [[-1500, -1700, 1.6], [-300, -2100, 1.2], [1300, -1900, 1.5], [2600, -1600, 1.2]]) ctx.save(), (ctx.globalAlpha = 1 - b / 0.6), cloud(x, y, s), ctx.restore();
  // Sonne + Glühen
  const R = 70 * (1 + b * 1.5);
  for (let q = 5; q >= 1; q--) flatEll(SUN[0], SUN[1], R * (1 + q * (0.6 + b * 2.5)), R * (1 + q * (0.6 + b * 2.5)), b > 0.2 ? "#fff8d0" : "#fff3b0", 0.13 + b * 0.05);
  flatEll(SUN[0], SUN[1], R, R, "#fffbe8", 1);
  // Feuerball (Explosion selbst)
  if (F.ball > 0) { const r = 120 + F.ball * 2300; for (let q = 0; q < 26; q++) { const a = hash(q, 1, 4) * 6.28, d = hash(q, 2, 4) * r * 0.75, wob = 1 + 0.08 * Math.sin(t * 3 + q); flatEll(SUN[0] + Math.cos(a) * d, SUN[1] + Math.sin(a) * d * 0.9, r * (0.25 + hash(q, 3, 4) * 0.3) * wob, r * (0.22 + hash(q, 5, 4) * 0.25) * wob, ["#ffe08a", "#ffb040", "#ff7a20", "#fff6d0"][q % 4], 0.8); } flatEll(SUN[0], SUN[1], r * 0.35, r * 0.35, "#fffbe8", 0.9); }
  // Vögel
  if (F.panic < 1) for (let k = 0; k < 7; k++) { const x = ((hash(k, 1, 6) * 4000 + t * 60) % 4000) - 2000, y = -1500 + hash(k, 2, 6) * 600; line([[x - 22, y], [x, y + 10 * Math.sin(t * 8 + k)], [x + 22, y]], { lw: 4 }); }
  // Landzunge links, Leuchtturm rechts
  shape([[-3600, HZ], [-3300, HZ - 380], [-2600, HZ - 520], [-1900, HZ - 300], [-1500, HZ]], mix("#8a9a62", "#5a4030", F.fire), { lw: 5 });
  lighthouse(2100, HZ + 20, 0.9, F.boil);
  // Meer (verdampft)
  const sea = mix(mix("#3f8fc0", "#bfe0ea", b * 0.5), "#8a7a6a", F.boil), lvl = F.boil * 160;
  rect(-5000, HZ, 10000, SHORE - HZ, mix("#c8a878", "#7a6450", F.boil), { lw: 0 });
  rect(-5000, HZ + lvl, 10000, SHORE - HZ - lvl, sea, { lw: 0 });
  for (let k = 0; k < 30; k++) { const x = ((hash(k, 1, 7) * 8000 + t * 40) % 8000) - 4000, y = HZ + lvl + 20 + hash(k, 2, 7) * (SHORE - HZ - lvl - 40); line([[x, y], [x + 50, y - 6], [x + 100, y]], { lw: 3, stroke: "#ffffff90" }); }
  boat(-700, HZ + 70, 0.6, F); boat(900, HZ + 50, 0.45, F);
  if (F.boil > 0) for (let k = 0; k < 40; k++) { const u = ((t * 0.5 + hash(k, 3, 8)) % 1), x = (hash(k, 1, 8) - 0.5) * 7000; flatEll(x + Math.sin(u * 5 + k) * 40, SHORE - 60 - u * 700 * F.boil, 80 + u * 220, 60 + u * 140, "#f4f2ee", F.boil * 0.7 * (1 - u)); }
  // Schwimmer
  if (F.boil < 0.3 && F.panic < 0.5) for (let k = 0; k < 8; k++) { const x = (hash(k, 1, 9) - 0.5) * 3600, y = HZ + 120 + hash(k, 2, 9) * 90; ell(x, y + Math.sin(t * 2 + k) * 4, 12, 12, "#e3b08a", { lw: 3 }); }
  // Sand
  rect(-5000, SHORE, 10000, 4000, mix(mix("#efd9a8", "#fff0c8", b * 0.5), "#c8945a", F.fire * 0.6), { lw: 0 });
  line([[-5000, SHORE], [5000, SHORE]], { lw: 5, stroke: "#ffffffb0" });
  // Objekte, nach Tiefe sortiert
  const items = [];
  for (let k = 0; k < 34; k++) { const x = (hash(k, 1, 1) - 0.5) * 6400, y = SHORE + 60 + hash(k, 2, 1) * 820; if (Math.abs(x - 1250) < 260 && y > 300) continue; items.push([y, () => umbrella(x, y, 0.45 + (y - SHORE) / 900, k, F)]); }
  for (let k = 0; k < 95; k++) { let x = (hash(k, 3, 1) - 0.5) * 6400, y = SHORE + 40 + hash(k, 4, 1) * 860; if (F.panic > hash(k, 4, 2) * 0.8) x += (hash(k, 6, 1) > 0.5 ? 1 : -1) * (t - T.s6 - 0.8) * 260; items.push([y, () => bather(x, y, 0.75 + (y - SHORE) / 650, k, t, F)]); }
  items.push([60, () => iceTruck(-2300, 60, 0.75)]); items.push([120, () => tower(1500, 120, 0.8)]);
  // Volleyball
  items.push([160, () => { line([[-1700, 160], [-1700, -40]], { lw: 5 }); line([[-1300, 160], [-1300, -40]], { lw: 5 }); for (let q = 0; q < 4; q++) line([[-1700, -40 + q * 14], [-1300, -40 + q * 14]], { lw: 2.5 }); }]);
  if (F.panic < 0.5) { const u = (t * 0.7) % 1, bx = lerp(-1850, -1150, u < 0.5 ? u * 2 : 2 - u * 2), by = -120 - Math.sin((u < 0.5 ? u * 2 : 2 - u * 2) * Math.PI) * 260; items.push([170, () => ell(bx, by, 22, 22, "#f4f2ee", { lw: 4 })]); }
  items.sort((a, c) => a[0] - c[0]); for (const [, f] of items) f();
  // Möwe klaut Pommes
  if (o.gull) { const g = o.gull; fries(1250, 520, 1.3, g < 0.5 ? 6 : 5); if (g < 0.5) gull(1180, 500, 1.4, t, false); else { const u = (g - 0.5) * 2; gull(1180 + u * 600, 500 - u * 700, 1.4, t, true); rect(1240 + u * 600, 470 - u * 700, 9, 50, "#f6d04a", { lw: 2.5, rot: 0.5 }); } }
  // Rauch
  if (F.smoke > 0) for (let k = 0; k < 9; k++) smokeCol((hash(k, 1, 3) - 0.5) * 5200, SHORE + 200 + hash(k, 2, 3) * 400, 1, k, F.smoke);
}
// Eigene Beine (Ich liege auf dem Handtuch) – Bildschirmraum, gegen die Kopfdrehung versetzt
function myLegs(t, F) {
  screen(); const ox = -(cam.x) * 0.18, oy = Math.max(0, -(cam.y + 150)) * 0.8; if (oy > 700) return;
  ctx.save(); ctx.translate(ox, oy);
  shape([[60, 1920], [260, 1560], [820, 1560], [1020, 1920]], "#5b8def", { lw: 6 }); for (let q = 0; q < 4; q++) line([[150 + q * 40, 1920], [300 + q * 40, 1560]], { lw: 10, stroke: "#f4f2ee" });
  const sk = CAST.boss ? "#f0c8a6" : SKIN;
  for (const sd of [-1, 1]) { tube([[540 + sd * 150, 2050], [540 + sd * 95, 1620]], 120, 80, sk, { lw: 6 }); ell(540 + sd * 92, 1585, 52, 60, sk, { lw: 6 }); }
  shape([[300, 1920], [380, 1780], [700, 1780], [780, 1920]], "#e8323e", { lw: 6 });
  ctx.restore();
}
// ---------- HUD ----------
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
function hud(t) {
  if (t < T.s1 + 0.2 || t > T.s14) return;
  let lab, val, red = false;
  if (t < T.null) { let s; if (t < T.drei) s = lerp(500, 3, Math.pow(ramp(t, T.s1 + 0.2, T.drei), 0.75)); else s = t < T.zwei ? 3 : t < T.eins ? 2 : t < T.null - 0.3 ? 1 : 0; lab = "LICHT KOMMT AN IN"; val = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; red = s <= 3; }
  else if (t < T.s8) { lab = "SONNENLICHT"; val = fmt(Math.pow(600, ramp(t, T.null, T.s8 - 0.2))) + "×"; }
  else if (t < T.s11) { lab = "BODENTEMPERATUR"; val = fmt(lerp(60, 1500, Math.pow(ramp(t, T.s8, T.s11), 1.6))) + " °C"; red = true; }
  else if (t < T.blast) { lab = "DRUCKWELLE"; val = fmt(150000000 * Math.pow(1 - ramp(t, T.s11, T.blast - 0.1), 3)) + " km"; red = true; }
  else { lab = "DRUCKWELLE"; val = "HIER"; red = true; }
  screen(); ctx.save(); ctx.translate(540, 230);
  const w = Math.max(420, val.length * 50 + 100); rrect(-w / 2, -95, w, 190, 30, "#14080aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 92, { font: "Nunito", weight: "900", fill: red ? "#ff5a4a" : "#ffe14a" });
  ctx.restore();
}
// ---------- Videoanruf vom Chef ----------
function callPhone(t, up, o = {}) {
  if (up <= 0) return; screen();
  const cx = 600 + Math.sin(t * 1.3) * 8 + (o.shake || 0) * Math.sin(t * 40) * 6, cy = 1000 + (1 - eout(up)) * 1400 + Math.sin(t * 1.7) * 6, z = 0.82;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.04); ctx.scale(z, z);
  rrect(-300, -560, 600, 1120, 64, "#15151b", { lw: 8 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-272, -532, 544, 1064, 46); ctx.clip();
  // Büro
  const st = o.state || "angry";
  ctx.fillStyle = st === "fired" ? "#4a3a34" : "#cfd8dc"; ctx.fillRect(-272, -532, 544, 1064);
  const glare = st === "bright" ? 1 : st === "fire" || st === "fired" ? 0.6 : 0;
  rect(-230, -420, 260, 300, glare ? mix("#9fd0f0", "#fffbe8", glare) : "#9fd0f0", { lw: 6 }); line([[-100, -420], [-100, -120]], { lw: 5 });
  if (glare) flatEll(-100, -270, 260, 230, "#fffbe8", 0.5 * glare);
  rrect(80, -460, 170, 70, 10, "#e9edf0", { lw: 5 }); for (let q = 0; q < 4; q++) line([[100, -440 + q * 12], [230, -440 + q * 12]], { lw: 2 });
  if (st === "fire" || st === "fired") { flame(165, -390, 0.9, 1); flame(-40, -120, 1.2, 2); flame(220, 0, 1.0, 3); }
  const c = pose({ x: 0, y: 1150, s: 2.0, look: [0.1, 0.1], mo: talk("C", t), brow: st === "fired" ? 0 : 0.9, blush: st === "angry" ? 0.7 : 0, sweat: st === "fire" ? 1 : 0, open: st === "bright" ? 0.15 : st === "fired" ? 0.6 : 1, eyeS: st === "fire" ? 1.25 : 1, smile: st === "fired" ? -0.1 : -0.3, hairWind: st === "fire" ? 1 : 0, noShadow: true });
  drawChar(c, CAST.boss);
  if (o.coffee) { const mx = -150, my = 330; rrect(mx - 60, my - 90, 120, 120, 16, "#f4f2ee", { lw: 5 }); ell(mx + 72, my - 30, 26, 32, null, { lw: 8, closed: true }); flatEll(mx, my - 88, 56, 12, "#5a3a22", 1);
    for (let q = 0; q < 5; q++) { const u = ((t * 2.2 + q / 5) % 1); ell(mx - 30 + q * 15, my - 100 - u * 60, 8 + u * 6, 8 + u * 6, "#8a5a3a", { lw: 3, alpha: 1 - u }); flatEll(mx - 20 + q * 10 + Math.sin(t * 3 + q) * 10, my - 140 - u * 200, 20 + u * 30, 20 + u * 30, "#ffffff", 0.6 * (1 - u)); } }
  if (st === "fired") { for (let q = 0; q < 6; q++) flatEll(-60 + hash(q, 1, 2) * 120, -10 - hash(q, 2, 2) * 160, 26, 18, "#1a1414", 0.55); }
  // UI
  rect(-272, -532, 544, 80, "#000000a0", { lw: 0 }); ell(-225, -492, 12, 12, "#ff3b30", { lw: 0 });
  text("CHEF · Videoanruf", -200, -492, 30, { font: "Nunito", weight: "900", fill: "#fff", align: "left" });
  text(st === "fired" ? "🔋1%" : "", 210, -492, 28, { font: "Nunito", weight: "900", fill: "#ff5a4a" });
  ell(0, 450, 50, 50, "#ff3b30", { lw: 0 }); rrect(-28, 440, 56, 18, 9, "#fff", { lw: 0 });
  ctx.restore(); ctx.restore();
  const op = { sleeve: "#f0c8a6", skin: "#f0c8a6" };
  povArm(1, cx + 250 * z, cy + 520 * z, "open", op);
}
// ---------- Druckwelle ----------
function sandstorm(t, a) {
  if (a <= 0) return; screen();
  ctx.fillStyle = `rgba(214,128,58,${0.92 * a})`; ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 18; k++) { const u = ((t * 0.8 + hash(k, 1, 3)) % 1); flatEll(-300 + u * 1700, hash(k, 2, 3) * 1920, 260, 140, k % 2 ? "#b8682e" : "#e8a060", 0.5 * a); }
  for (let k = 0; k < 60; k++) { const sp = 1400 + hash(k, 3, 3) * 1600, x = ((hash(k, 1, 3) * 1600 + t * sp) % 1600) - 260, y = hash(k, 2, 3) * 1920 + Math.sin(t * 3 + k) * 40;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(t * 6 + k); ctx.fillStyle = k % 5 === 0 ? "#3a2a20" : "#5a3a28"; const s = 6 + hash(k, 4, 3) * 26; ctx.fillRect(-s, -s * 0.3, s * 2, s * 0.6); ctx.restore(); }
  if (a > 0.5) { ctx.save(); ctx.globalAlpha = a; ctx.translate(800 + ((t * 900) % 1400) - 700, 900); ctx.rotate(t * 4); rect(-30, -220, 60, 440, "#c8784a", { lw: 6 }); ctx.restore(); }
}
function embers(t) { screen(); ctx.fillStyle = "#0c0606"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 50; k++) { const u = ((t * 0.08 + hash(k, 1, 5)) % 1); flatEll(hash(k, 2, 5) * 1080 + Math.sin(t + k) * 30, 1920 - u * 2000, 4 + hash(k, 3, 5) * 5, 4 + hash(k, 3, 5) * 5, k % 3 ? "#ff7a30" : "#ffd060", 0.8 * (1 - u)); } }
