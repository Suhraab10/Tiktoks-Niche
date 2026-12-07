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
// HUD
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 52 + 110, lab.length * 20 + 80); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function sideHud(t, place, l1, v1, c1, l2, v2, t0) { screen(); ctx.save(); const a = clamp((t - t0) / 0.3); ctx.globalAlpha = a; ctx.translate(70 - (1 - a) * 40, 640); ctx.textAlign = "left"; ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 12;
  const tx = (s, y, size, fill) => { ctx.font = `900 ${size}px Nunito`; ctx.fillStyle = fill; ctx.textBaseline = "middle"; ctx.fillText(s, 0, y); };
  tx(place, 0, 36, "#ffffff"); tx(l1, 46, 22, "#ffffffb0"); tx(v1, 84, 46, c1); tx(l2, 132, 22, "#ffffffb0"); tx(v2, 168, 40, "#ffb36a"); ctx.restore(); }
function tempAt(t) { if (t < T.ruck) return 21; if (t < TF()) return Math.round(lerp(21, 1200, eout(ramp(t, T.ruck, T.hebt + 0.4))) / 10) * 10; return Math.round(lerp(1200, 90, eout(ramp(t, TF(), TF() + 3))) / 10) * 10; }
const fmtT = (x) => x.toLocaleString("de-DE") + " °C";
function hud(t, s) {
  if (t < T.s1 + 0.25 || t > T.s16 - 0.1) return;
  if (s && s.n === "news") { newsLT(t); return; }
  const g = tempAt(t);
  if (t < T.ruck + 0.5) { const t0 = T.s1 + 0.25, u = clamp((t - t0) / (T.ruck - t0)), rem = Math.round(6 * 3600 * Math.pow(1 - u, 1.7)), hh = Math.floor(rem / 3600), mm = Math.floor(rem / 60) % 60, ss = rem % 60, p2 = (x) => String(x).padStart(2, "0");
    const a = back(clamp((t - t0) / 0.25)) * (1 - ramp(t, T.ruck + 0.3, T.ruck + 0.5)); hudBox("BODEN WIRD LAVA IN", rem > 0 ? `${p2(hh)}:${p2(mm)}:${p2(ss)}` : "JETZT!", rem > 0 ? (rem < 600 ? "#ff4a4a" : "#ffd21a") : "#ff4a4a", a * (rem > 0 ? 1 : pop(t, T.ruck)));
    if (rem > 0) { screen(); ctx.save(); ctx.globalAlpha = a * (0.85 + 0.15 * Math.sin(t * 14)); ctx.shadowColor = "#000"; ctx.shadowBlur = 10; text("⏩ ZEITRAFFER ⏩", 540, 368, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); ctx.restore(); } }
  sideHud(t, "ALEXANDERPLATZ", "BODEN", fmtT(g), g < 60 ? "#7dff8a" : g < 400 ? "#ffd21a" : "#ff4a4a", "LAVA", Math.round(lavaOn(t) * lavaY(t) * 100) + " cm", T.s1 + 0.25);
  if (t > T.hebt - 0.2 && t < T.hebt + 1.3) { const t0 = T.hebt - 0.2, u = back(clamp((t - t0) / 0.25)) * (1 - ramp(t, t0 + 1.25, t0 + 1.5)); hudBox("BODEN", "1.200 °C", "#ff4a4a", u * pop(t, t0)); }
  if (t > T.piept && t < TF() + 0.6) { const n = cdAt(t); let t0 = T.piept; for (let x = T.piept; x < t; x += 0.02) if (cdAt(x) !== cdAt(x - 0.02)) t0 = x; const u = back(clamp((t - T.piept) / 0.25)) * (1 - ramp(t, TF() + 0.35, TF() + 0.6)); hudBox("LAVA WIRD STEIN IN", n === 0 ? "JETZT!" : String(n), n <= 3 ? "#ff4a4a" : "#ffd21a", u * pop(t, t0)); }
}

// Nachrichten-Bauchbinde (generisch, kein echtes Sender-Logo)
function newsLT(t) { screen(); const t0 = T.n1, a = clamp((t - t0) / 0.3), y = 860;
  ctx.save(); ctx.globalAlpha = a; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  const x0 = 60 - (1 - a) * 300;
  ctx.fillStyle = "#0b2a66"; ctx.fillRect(x0, y - 150, 300, 64); ctx.fillStyle = "#fff"; ctx.font = "900 36px Nunito"; ctx.fillText("NEWS 24 · LIVE", x0 + 22, y - 117);
  ctx.fillStyle = Math.floor(t * 2.5) % 2 ? "#e3262b" : "#ff3b3b"; ctx.fillRect(x0, y - 80, 420, 80); ctx.fillStyle = "#fff"; ctx.font = "900 50px Nunito"; ctx.fillText("EILMELDUNG", x0 + 26, y - 38);
  ctx.fillStyle = "#f4f6fa"; ctx.fillRect(x0, y, 960, 104); ctx.fillStyle = "#0b2a66"; ctx.fillRect(x0, y + 104, 960, 14);
  ctx.fillStyle = "#14213d"; ctx.font = "900 50px Nunito"; ctx.fillText("Boden in Berlin ist Lava", x0 + 26, y + 54);
  ctx.restore(); }
