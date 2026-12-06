// ===== Video 22: 2D-Nachbearbeitung (Tilt-Shift, Bloom, Grading) + HUD =====
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
const bloomC = document.createElement("canvas"); bloomC.width = W / 4; bloomC.height = H / 4; const blctx = bloomC.getContext("2d");
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (o.gray) ctx.filter = "grayscale(0.85) contrast(1.2) brightness(1.05)"; ctx.drawImage(src, 0, 0, W, H); ctx.filter = "none";
  if ((o.speed ?? 0) > 0.01) { ctx.save(); for (const [k, a] of [[1.022, 0.28], [1.05, 0.17], [1.085, 0.09]]) { ctx.globalAlpha = a * Math.min(1, o.speed); ctx.drawImage(src, W / 2 - W * k / 2, H * 0.46 - H * k * 0.46, W * k, H * k); } ctx.restore(); }
  if ((o.bloom ?? 0) > 0) { blctx.filter = "brightness(0.9) contrast(2.2) blur(10px)"; blctx.clearRect(0, 0, W / 4, H / 4); blctx.drawImage(src, 0, 0, W / 4, H / 4); blctx.filter = "none"; ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = o.bloom; ctx.drawImage(bloomC, 0, 0, W, H); ctx.restore(); }
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(buf, 0, 0, W, H); bctx.filter = "none";
  if ((o.soft ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.soft; ctx.drawImage(blurC, 0, 0); ctx.restore(); }
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.3, a1 = o.mid1 ?? 0.74; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 480, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(10,8,12,0)"); v.addColorStop(1, `rgba(10,8,12,${o.vig ?? 0.3})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Überwachungskamera-Overlay
function cctvHud(t) { screen(); ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.12)"; for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 2);
  ctx.strokeStyle = "#ffffffc0"; ctx.lineWidth = 4; const m = 70, l = 70; for (const [x, y, sx, sy] of [[m, 300, 1, 1], [W - m, 300, -1, 1], [m, H - 380, 1, -1], [W - m, H - 380, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke(); }
  ctx.textAlign = "left"; ctx.font = "900 34px Nunito"; ctx.fillStyle = "#ffffffe0"; ctx.fillText("KAMERA 14 · ALEXANDERPLATZ", 100, 365); const sec = 12 + Math.floor(t - T.j1); ctx.fillText("06.12.2026  18:43:" + String(sec).padStart(2, "0"), 100, 410);
  if (Math.floor(t * 2.5) % 2 === 0) { ctx.fillStyle = "#ff3030"; ctx.beginPath(); ctx.arc(W - 250, 352, 13, 0, 6.3); ctx.fill(); ctx.fillText("REC", W - 225, 365); }
  const v = MEFULL.head.getWorldPosition(V3()).project(CAM), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H + 70, r = 85; if (v.z < 1) { ctx.strokeStyle = "#ff3a3a"; ctx.lineWidth = 6; ctx.strokeRect(x - r * 0.75, y - r * 1.4, r * 1.5, r * 2.8); ctx.font = "900 30px Nunito"; ctx.fillStyle = "#ff3a3a"; ctx.textAlign = "center"; ctx.fillText("ZIELPERSON 98 %", x, y - r * 1.4 - 18); }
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
  if (t < T.s1 - 0.1) { if (t > T.eil + 0.1 && t < T.s1 && s.n === "drone" || (t > T.eil + 0.1 && t < T.s1)) { const u = back(clamp((t - T.eil - 0.1) / 0.25)); hudBox("EILMELDUNG", "1.000.000.000 €", "#ffd21a", u * pop(t, T.eil + 0.1)); } return; }
  if (s.n === "cctv" || t > T.s14 + 0.25) return;
  let amt = "1.000.000.000 €", col = "#ffd21a";
  if (t > T.ueber && t < T.a2) { amt = "ÜBERLEBT ✓"; col = "#5dff8a"; }
  if (t > T.verd) { amt = "2.000.000.000 €"; col = "#ff4a4a"; }
  sideHud(t, "BERLIN", t > T.ueber ? "1 / 30 ✓" : "1 / 30", amt, col, T.s1);
  if (t > T.dreh && t < T.j1) { screen(); ctx.save(); ctx.globalAlpha = ramp(t, T.dreh, T.dreh + 0.3); ctx.textAlign = "left"; ctx.font = "900 30px Nunito"; ctx.fillStyle = "#ff4a4a"; ctx.shadowColor = "#000"; ctx.shadowBlur = 10; ctx.fillText((Math.floor(t * 2) % 2 ? "● " : "○ ") + Math.min(214, Math.floor(120 + (t - T.dreh) * 40)) + " JÄGER", 70, 860); ctx.restore(); }
  if (t > T.verd - 0.1 && t < T.s14) { const u = back(clamp((t - T.verd + 0.1) / 0.25)); hudBox("NEUES KOPFGELD", "2.000.000.000 €", "#ff4a4a", u * pop(t, T.verd)); }
}
