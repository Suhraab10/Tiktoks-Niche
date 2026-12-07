// ===== Video 29: 2D-Nachbearbeitung (Tilt-Shift, Bloom, Grading) + HUD =====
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
function clockStr(h) { const d = Math.floor(h / 24) + 1, hh = Math.floor(h % 24), mm = Math.floor((h * 60) % 60), p2 = (x) => String(x).padStart(2, "0"); return `TAG ${d} · ${p2(hh)}:${p2(inZR(TNOW) ? Math.floor(mm / 10) * 10 : mm)}`; }
function hud(t, s) {
  if (t < T.s1 + 0.25 || t > T.s11 - 0.1) return;
  const h = HRS(t), t0 = T.s1 + 0.25, a = back(clamp((t - t0) / 0.25)), zr = inZR(t), glob = isGlobe(s), reef = isReef(s), nord = isNord(s);
  let tj = 0; for (const [x] of ZR()) if (t > x) tj = x;
  const clk = !glob && !reef && !sceneIn(s, "split", "sunmoon");
  if (clk) hudBox(nord ? "UHRZEIT AN DER NORDSEE" : "UHRZEIT IN BERLIN", clockStr(h), zr ? "#ffd21a" : "#ffffff", a * (zr ? 1.06 : 1) * pop(t, tj));
  if (s.n === "gtilt") { const yrs = Math.round(lerp(0, 9, ramp(t, s.a, s.b))); hudBox("ZEIT OHNE MOND", "+" + yrs + " MIO. JAHRE", "#ffd21a", pop(t, s.a), 230); }
  if (zr) { screen(); ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 14); ctx.shadowColor = "#000"; ctx.shadowBlur = 10; text("⏩ ZEITRAFFER ⏩", 540, clk || s.n === "gtilt" ? 368 : 240, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); ctx.restore(); }
  factCard(t);
  if (glob || sceneIn(s, "split", "sunmoon")) return;
  const mo = moonOn(t), mv = mo ? "VOLLMOND 🌕" : t > T.g1 ? "BEI GÜNTHER 😅" : "WEG ❌", mc = mo ? "#fff2c0" : "#ff6a5a";
  if (nord) sideHud(t, "NORDSEE", "MOND", s.n === "nord0" ? "VOLLMOND 🌕" : "WEG ❌", s.n === "nord0" ? "#fff2c0" : "#ff6a5a", "TIDENHUB", s.n === "nord0" ? "3 m" : "1 m", s.a);
  else if (reef) sideHud(t, "AUSTRALIEN", "MOND", s.n !== "chaos" ? "VOLLMOND 🌕" : "WEG ❌", s.n !== "chaos" ? "#fff2c0" : "#ff6a5a", "KORALLEN", s.n === "chaos" ? "DURCHEINANDER" : s.n === "spawn" ? "LAICHEN 🥚" : "WARTEN", s.a);
  else if (s.n === "eclipse") sideHud(t, "BERLIN", "MOND", "WEG ❌", "#ff6a5a", "SONNENFINSTERNIS", "NIE WIEDER", s.a);
  else sideHud(t, "BERLIN", "MOND", mv, t > T.g1 ? "#ffd21a" : mc, "NACHTHIMMEL", mo ? "HELL" : "STOCKDUNKEL", t0);
}
// Fakten-Karten („Wusstest du?“)
const FACTS = () => [[T.fturm - 0.05, T.pl - 0.2, "🌕", "Der Mond ist 384.400 km entfernt", "und rund 4,5 Mrd. Jahre alt."], [T.dk - 0.2, T.flut - 0.1, "💡", "Selbst Vollmond ist rund 400.000-mal", "dunkler als die Sonne."], [T.sonne + 0.2, T.nordsee - 0.2, "☀️", "Die Sonne macht nur", "ein Drittel der Gezeiten."], [T.reef + 0.1, T.nacht - 0.4, "🪸", "Über 130 Korallenarten laichen", "dort in derselben Nacht."], [T.denn + 0.1, T.achse - 0.1, "☀️", "Die Sonne ist 400-mal größer als der Mond –", "aber auch 400-mal weiter weg."], [T.erdachse + 0.6, T.mio - 0.2, "🌍", "Heute schwankt die Erdachse nur", "zwischen 22,1° und 24,5°."], [T.lampe, T.s11 - 0.15, "📅", "Übrigens: Das Wort „Monat“", "kommt von „Mond“."]];
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#0c1420E6", { lw: 6, stroke: "#ffd21a" }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5, stroke: "#1a0f10" }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 40, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 40, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
