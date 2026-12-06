// ===== Video 22: 2D-Nachbearbeitung (Tilt-Shift, Bloom, Grading) + HUD =====
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
const bloomC = document.createElement("canvas"); bloomC.width = W / 4; bloomC.height = H / 4; const blctx = bloomC.getContext("2d");
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(src, 0, 0, W, H);
  if ((o.bloom ?? 0) > 0) { blctx.filter = "brightness(0.9) contrast(2.2) blur(10px)"; blctx.clearRect(0, 0, W / 4, H / 4); blctx.drawImage(src, 0, 0, W / 4, H / 4); blctx.filter = "none"; ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = o.bloom; ctx.drawImage(bloomC, 0, 0, W, H); ctx.restore(); }
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(buf, 0, 0, W, H); bctx.filter = "none";
  if ((o.soft ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.soft; ctx.drawImage(blurC, 0, 0); ctx.restore(); }
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.3, a1 = o.mid1 ?? 0.74; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 480, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(10,8,12,0)"); v.addColorStop(1, `rgba(10,8,12,${o.vig ?? 0.3})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Wärmebild-Overlay (Drohne)
function thermalHud(t, lost) { screen(); ctx.save(); ctx.strokeStyle = "#ffffffd0"; ctx.lineWidth = 5; const m = 90, l = 80;
  for (const [x, y, sx, sy] of [[m, 330, 1, 1], [W - m, 330, -1, 1], [m, H - 420, 1, -1], [W - m, H - 420, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(W / 2 - 40, H / 2 - 120); ctx.lineTo(W / 2 + 40, H / 2 - 120); ctx.moveTo(W / 2, H / 2 - 160); ctx.lineTo(W / 2, H / 2 - 80); ctx.stroke();
  text("WÄRMEBILD  x40", 300, 380, 34, { font: "Nunito", weight: "900", fill: "#ffffffd8" }); if (Math.floor(t * 2) % 2 === 0) text("● LIVE", W - 220, 380, 34, { font: "Nunito", weight: "900", fill: "#ff4a4a" });
  if (lost) { const u = ramp(t, T.sieht + 0.3, T.sieht + 0.6); ctx.globalAlpha = u; rrect(W / 2 - 280, 820, 560, 110, 26, "#1a0606D8", { lw: 5 }); text("KEIN SIGNAL", W / 2, 878, 64, { font: "Nunito", weight: "900", fill: "#ff4a4a" }); }
  ctx.restore(); }
// HUD links (Ort · Tag · Kopfgeld) wie im Referenzstil, aber eigene Schrift
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 48 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function sideHud(t, place, day, amount, acol, t0) { screen(); ctx.save(); const a = clamp((t - t0) / 0.3); ctx.globalAlpha = a; ctx.translate(70 - (1 - a) * 40, 640); ctx.textAlign = "left"; ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 12;
  const tx = (s, y, size, fill) => { ctx.font = `900 ${size}px Nunito`; ctx.fillStyle = fill; ctx.textBaseline = "middle"; ctx.fillText(s, 0, y); };
  tx(place, 0, 40, "#ffffff"); tx("TAG", 46, 22, "#ffffffb0"); tx(day, 84, 46, "#ffffff"); tx("KOPFGELD", 132, 22, "#ffffffb0"); tx(amount, 168, 40, acol); ctx.restore(); }
function hud(t, s) {
  if (t < T.s1 - 0.1 || t > T.s12 + 0.25) { if (t > T.a1 + 0.2 && t < T.s1) { const u = back(clamp((t - T.eil - 0.1) / 0.25)); if (t > T.eil + 0.1) hudBox("EILMELDUNG", "1.000.000.000 €", "#ffd21a", u * pop(t, T.eil + 0.1)); } return; }
  const n = SETOF[s.n]; if (s.n === "thermal" || s.n === "thermal2") return;
  const P = { CITY: ["BERLIN", "1 / 30"], UB: ["BERLIN", "1 / 30"], HWY: ["A10 · BRANDENBURG", "2 / 30"], BOOTH: ["LEIPZIG", "7 / 30"], FOR: ["HARZ", "18 / 30"], GAR: ["HAMBURG", s.n === "murat" ? "7 / 30" : "30 / 30"] }[n];
  let amt = "1.000.000.000 €", col = "#ffd21a";
  if (t > T.ueber && t < T.a2) { amt = "ÜBERLEBT ✓"; col = "#5dff8a"; }
  if (t > T.zwei2) { amt = "2.000.000.000 €"; col = "#ff4a4a"; P[1] = "1 / 30"; }
  const t0 = { CITY: T.s1, UB: T.tueren, HWY: T.s3, BOOTH: T.s5, FOR: T.decke, GAR: s.n === "murat" ? T.k1 : T.s9 }[n];
  sideHud(t, P[0], P[1], amt, col, s.n === "twist" && t > T.zwei2 ? T.zwei2 : t0);
  // Countdown
  if (t > T.noch - 0.2 && t < T.ueber) { const L = countLeft(t), v = L <= 0 ? "00:00" : "00:" + String(Math.ceil(L)).padStart(2, "0"); hudBox("NOCH", v, L <= 3 ? "#ff4a4a" : "#ffffff", back(clamp((t - T.noch + 0.2) / 0.25)) * (L <= 3 ? pop(t, [T.drei, T.zwei, T.eins].filter((x) => x <= t).pop() || 0) : 1)); }
  if (t > T.zwei2 - 0.1 && t < T.auf + 0.3) { const u = back(clamp((t - T.zwei2 + 0.1) / 0.25)); hudBox("NEUES KOPFGELD", "2.000.000.000 €", "#ff4a4a", u * pop(t, T.zwei2)); }
}
