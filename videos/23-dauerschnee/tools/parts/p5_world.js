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
// Schnee im Gesicht (Treffer) – wird mit der Hand weggewischt
function splatHud(t) { const t0 = T.mitten; if (t < t0 || t > T.okay + 0.45) return; screen(); ctx.save(); const wipe = ramp(t, T.okay, T.okay + 0.34), a = Math.min(1, (t - t0) / 0.05);
  ctx.beginPath(); ctx.rect(0, 0, W * (1 - wipe), H); ctx.clip(); ctx.globalAlpha = a;
  for (let k = 0; k < 26; k++) { const x = W * (0.2 + rnd(k, 1) * 0.6), y = H * (0.25 + rnd(k, 2) * 0.45), r = 90 + rnd(k, 3) * 210, dr = (t - t0) * (30 + rnd(k, 4) * 60);
    const g = ctx.createRadialGradient(x, y + dr, r * 0.2, x, y + dr, r); g.addColorStop(0, "rgba(250,252,255,0.97)"); g.addColorStop(0.7, "rgba(236,242,250,0.9)"); g.addColorStop(1, "rgba(220,230,245,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y + dr, r, r * (0.8 + rnd(k, 5) * 0.4), rnd(k, 6) * 3, 0, 6.283); ctx.fill(); }
  ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// HUD
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 52 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function sideHud(t, place, day, amount, acol, t0) { screen(); ctx.save(); const a = clamp((t - t0) / 0.3); ctx.globalAlpha = a; ctx.translate(70 - (1 - a) * 40, 640); ctx.textAlign = "left"; ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 12;
  const tx = (s, y, size, fill) => { ctx.font = `900 ${size}px Nunito`; ctx.fillStyle = fill; ctx.textBaseline = "middle"; ctx.fillText(s, 0, y); };
  tx(place, 0, 40, "#ffffff"); tx("TAG", 46, 22, "#ffffffb0"); tx(day, 84, 46, "#ffffff"); tx("SCHNEEHÖHE", 132, 22, "#ffffffb0"); tx(amount, 168, 40, acol); ctx.restore(); }
const snowTxt = (h) => (h < 1 ? Math.round(h * 100) + " cm" : h.toFixed(h < 10 ? 1 : 0).replace(".", ",") + " m");
function dayAt(t) { if (t < T.s5) return 1; if (t < T.s6) return 1 + Math.floor(6 * ramp(t, T.s5 + 0.2, T.n1 + 1.8)); if (t < T.s8) return 7; if (t < T.s11) return 20; if (t < T.s14) return 50; return 365; }
function hud(t, s) {
  if (t < T.s1 + 0.25 || t > T.s15 - 0.1) return;
  const d = dayAt(t), h = SN(t);
  sideHud(t, "BERLIN", String(d), snowTxt(h), h > 20 ? "#ff4a4a" : h > 3 ? "#ffd21a" : "#9fe8ff", T.s1 + 0.25);
  for (const [t0, lab, val] of [[T.s1 + 0.3, "TAG", "1"], [T.s6 + 0.05, "TAG", "7"], [T.s8 + 0.05, "TAG", "20"], [T.s11 + 0.05, "TAG", "50"], [T.s14 + 0.05, "1 JAHR SPÄTER", "TAG 365"]]) if (t > t0 && t < t0 + 1.5) { const u = back(clamp((t - t0) / 0.25)) * (1 - ramp(t, t0 + 1.25, t0 + 1.5)); hudBox(lab, val, "#ffffff", u * pop(t, t0)); }
  if (s.n === "lapse") hudBox("ZEITRAFFER", "TAG " + d, "#9fe8ff", pop(t, T.s5 + 0.2 + (d - 1) / 6 * (T.n1 + 1.6 - T.s5)));
}
