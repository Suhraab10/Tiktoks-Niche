// ===== Video 21: 2D-Nachbearbeitung (Tilt-Shift, Grading, Augenlider) + HUD =====
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
const lidC = document.createElement("canvas"); lidC.width = W; lidC.height = H; const lctx = lidC.getContext("2d");
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(src, 0, 0, W, H);
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(src, 0, 0, W, H); bctx.filter = "none";
  if ((o.soft ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.soft; ctx.drawImage(blurC, 0, 0); ctx.restore(); }
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.3, a1 = o.mid1 ?? 0.74; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 480, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(10,8,12,0)"); v.addColorStop(1, `rgba(10,8,12,${o.vig ?? 0.3})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Frost am Bildrand (Kälte)
const FRC = document.createElement("canvas"); FRC.width = W; FRC.height = H; { const g = FRC.getContext("2d"); g.lineCap = "round";
  for (let i = 0; i < 150; i++) { const side = i % 4, u = hash(i, 1), d = Math.pow(hash(i, 2), 3) * 110; let x = side === 0 ? d : side === 1 ? W - d : u * W, y = side === 2 ? d : side === 3 ? H - d : u * H, a = Math.atan2(H / 2 - y, W / 2 - x) + (hash(i, 3) - 0.5) * 1.6;
    g.strokeStyle = `rgba(235,248,255,${0.12 + hash(i, 4) * 0.25})`; g.lineWidth = 1 + hash(i, 5) * 2.5; g.beginPath(); g.moveTo(x, y); const n = 3 + Math.floor(hash(i, 6) * 6);
    for (let k = 0; k < n; k++) { a += (hash(i, 10 + k) - 0.5) * 0.8; const l = 12 + hash(i, 20 + k) * 30; const bx = x, by = y; x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); if (hash(i, 30 + k) < 0.5) { g.moveTo(bx + Math.cos(a) * l * 0.5, by + Math.sin(a) * l * 0.5); g.lineTo(bx + Math.cos(a + 0.8) * l, by + Math.sin(a + 0.8) * l); g.moveTo(x, y); } } g.stroke(); }
  const v = g.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1150); v.addColorStop(0, "rgba(220,240,255,0)"); v.addColorStop(1, "rgba(220,240,255,0.45)"); g.fillStyle = v; g.fillRect(0, 0, W, H); }
function frost(a, t) { screen(); ctx.save(); ctx.globalAlpha = a * (0.85 + 0.15 * Math.sin(t * 2)); ctx.drawImage(FRC, 0, 0); ctx.restore(); }
// HUD
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 48 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function pill(str, y, col, a = 1, w = 520) { screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(540, y); rrect(-w / 2, -36, w, 72, 30, "#0c1420D8", { lw: 5 }); text(str, 0, 3, 34, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function hud(t) {
  if (t < T.k1 + 1.0 || t > T.s12 - 0.1) return;
  if (t < T.ist - 0.4) return;
  if (t < T.spaet + 0.4) { const u = back(clamp((t - T.ist + 0.4) / 0.25)); hudBox("EISDICKE", "4 cm", "#ff5a4a", u * pop(t, T.ist - 0.15)); pill("SICHER ERST AB 15 cm", 385, "#9fe8ff", clamp((t - T.ist - 0.3) / 0.25)); return; }
  if (t < T.s4 + 0.6) return;
  const sec = Math.floor(t - T.spaet), mm = Math.floor(sec / 60), ss = String(sec % 60).padStart(2, "0");
  if (t < T.s11 && !(t > T.s9 + 0.3 && t < T.k3)) { hudBox("IM EISWASSER", `${mm}:${ss}`, "#ffffff", back(clamp((t - T.s4 - 0.6) / 0.25)) * pop(t, Math.floor(t - T.spaet) + T.spaet) ** 0.3); pill("WASSER: 2 °C", 385, "#9fe8ff", clamp((t - T.s4 - 0.9) / 0.25), 380); }
  // 1-10-1-Regel
  if (t > T.s9 + 0.3 && t < T.k3) { const rows = [[T.r1, "1 MIN", "Atmung beruhigt sich", "#9fe8ff"], [T.r10, "10 MIN", "Muskeln versagen", "#ffd24a"], [T.r60, "1 STD", "Bewusstlos", "#ff5a4a"]];
    const u = back(clamp((t - T.s9 - 0.3) / 0.3)); screen(); ctx.save(); ctx.translate(540, 250); ctx.scale(u, u); rrect(-420, -60, 840, 400, 36, "#0c1420E0", { lw: 6 }); text("DIE 1-10-1-REGEL", 0, -8, 40, { font: "Nunito", weight: "900", fill: "#ffffff" });
    rows.forEach(([a, n, d, c], k) => { if (t < a - 0.1) return; const v = back(clamp((t - a + 0.1) / 0.22)); ctx.save(); ctx.translate(0, 85 + k * 92); ctx.scale(v, v); text(n, -250, 4, 56, { font: "Nunito", weight: "900", fill: c }); text(d, 90, 4, 40, { font: "Nunito", weight: "900", fill: "#ffffffe0" }); ctx.restore(); });
    ctx.restore(); }
  // Rettungs-Schritte
  if (t > T.s11 && t < T.k4 + 0.3) { const L = [[T.s11, "ARME FLACH AUFS EIS"], [T.beine, "BEINE STRAMPELN"], [T.roll, "RAUSROLLEN"], [T.nicht, "NICHT AUFSTEHEN"]]; screen(); ctx.save(); ctx.translate(540, 300);
    const u = back(clamp((t - T.s11) / 0.25)); ctx.scale(u, u); rrect(-360, -120, 720, 340, 34, "#0c1420E0", { lw: 6 });
    L.forEach(([a, str], k) => { const on = t > a, y = -62 + k * 74; ctx.save(); ctx.globalAlpha = on ? 1 : 0.35; rrect(-320, y - 26, 52, 52, 12, on ? "#3ad66a" : "#ffffff22", { lw: 4 }); if (on) text("✓", -294, y + 2, 40, { font: "Nunito", weight: "900", fill: "#fff" }); text(str, 40, y + 2, 40, { font: "Nunito", weight: "900", fill: on ? "#fff" : "#ffffffaa" }); ctx.restore(); }); ctx.restore(); }
}
