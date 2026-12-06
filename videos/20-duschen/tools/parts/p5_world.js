// ===== Video 19: 2D-Nachbearbeitung (Tilt-Shift, Grading, Augenlider) + HUD =====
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
// Augenlider: open 0 = zu (schwarz), 1 = ganz offen
function lids(open) { if (open >= 0.999) return; screen(); lctx.globalCompositeOperation = "source-over"; lctx.clearRect(0, 0, W, H); lctx.fillStyle = "#000"; lctx.fillRect(0, 0, W, H);
  if (open > 0.005) { lctx.globalCompositeOperation = "destination-out"; lctx.save(); lctx.translate(W / 2, H * 0.48); const ry = Math.max(0.02, open) * 1.25; lctx.scale(1, ry);
    const g = lctx.createRadialGradient(0, 0, 0, 0, 0, 1000); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.72, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); lctx.fillStyle = g; lctx.beginPath(); lctx.arc(0, 0, 1000, 0, 7); lctx.fill(); lctx.restore(); }
  ctx.drawImage(lidC, 0, 0); }
// HUD (oben mittig, wie Video 18)
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 48 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c0a12D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function hud(t) {
  if (t < T.k1 + 1.0 || t > T.s13 + 0.6) return;
  if (t < T.s1) return hudBox("DIE WETTE", "30 TAGE", "#ffe14a");
  const P = [[T.s1, "TAG 1", 0.04], [T.s4, "TAG 3", 0.22], [T.s5, "WOCHE 1", 0.48], [T.s6, "WOCHE 2", 0.78], [T.s9, "TAG 30", 1.0]];
  let v = P[0][1], t0 = P[0][0], st = 0, i0 = 0; P.forEach(([a, b, c], i) => { if (t >= a) { v = b; t0 = a; st = c; i0 = i; } });
  const prev = i0 ? P[i0 - 1][2] : 0, sv = lerp(prev, st, eout(clamp((t - t0) / 0.8)));
  const pp = 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
  hudBox("OHNE DUSCHE", v, "#ffffff", pp);
  // Gestank-Meter
  screen(); ctx.save(); ctx.translate(540, 370); rrect(-240, -34, 520, 68, 30, "#0c0a12D8", { lw: 5 }); text("GESTANK", -150, 2, 26, { font: "Nunito", weight: "900", fill: "#ffffffc0" });
  const bw = 250, col = sv < 0.4 ? "#7ad84a" : sv < 0.75 ? "#e6c23a" : "#ff5a3a"; ctx.fillStyle = "#ffffff22"; ctx.fillRect(-70, -12, bw, 24); ctx.fillStyle = col; ctx.fillRect(-70, -12, bw * sv, 24);
  text(Math.round(sv * 100) + "%", 222, 2, 24, { font: "Nunito", weight: "900", fill: col }); ctx.restore();
  if (t > T.s7 + 1.0 && t < T.s8) { const u = back(clamp((t - T.s7 - 1.0) / 0.25)); screen(); ctx.save(); ctx.translate(540, 720); ctx.scale(u, u); rrect(-330, -95, 660, 190, 34, "#1a0e06E0", { lw: 6 }); text("DIAGNOSE", 0, -42, 32, { font: "Nunito", weight: "900", fill: "#ffffffb0" }); text("Dermatitis neglecta", 0, 26, 64, { font: "Nunito", weight: "900", fill: "#e6a23a" }); ctx.restore(); }
}
