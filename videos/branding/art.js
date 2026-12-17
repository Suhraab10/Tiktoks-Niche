const MODE = new URLSearchParams(location.search).get("m") || "pb";
function glowB(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, a); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
function hills(y, amp, col, seed, step) { const pts = [[-6000, 3000]]; for (let x = -6000; x <= 6000; x += step) pts.push([x, y - amp * (0.5 + 0.5 * Math.sin(x / 700 + seed) * Math.cos(x / 1300 + seed * 2))]); pts.push([6000, 3000]); shape(pts, col, { lw: 5 }); }
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const pb = MODE === "pb";
  if (pb) view(0, -500, 1.55); else view(0, -515, 1.6);
  const g = ctx.createLinearGradient(0, -3000, 0, -200); g.addColorStop(0, "#2e2a6e"); g.addColorStop(0.45, "#8a4fa0"); g.addColorStop(0.75, "#ff8a6a"); g.addColorStop(1, "#ffd38a"); ctx.fillStyle = g; ctx.fillRect(-8000, -6000, 16000, 9000);
  for (let i = 0; i < 70; i++) { const x = (hash(i, 1) - 0.5) * 5000, y = -1200 - hash(i, 2) * 1800; ctx.globalAlpha = 0.5 + 0.5 * hash(i, 3); ell(x, y, 4 + 5 * hash(i, 4), 4 + 5 * hash(i, 4), "#fff7d8", { lw: 0 }); } ctx.globalAlpha = 1;
  glowB(0, -560, 1100, "rgba(255,230,160,0.85)", "rgba(255,150,110,0)");
  ctx.save(); ctx.translate(0, -560); ctx.globalAlpha = 0.13; ctx.fillStyle = "#fff3c8"; for (let i = 0; i < 18; i++) { ctx.rotate(Math.PI / 9); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(3000, -180); ctx.lineTo(3000, 180); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
  ell(0, -560, 250, 250, "#ffe08a", { lw: 0 });
  for (const [x, y, s] of [[-900, -1150, 1.4], [850, -1050, 1.2], [-1700, -900, 1.1], [1700, -1250, 1.5], [-300, -1500, 0.9], [2400, -900, 1]]) cloud(x, y, s, "#ffb3a8");
  hills(-330, 220, "#7a5a9a", 1.0, 120); hills(-200, 160, "#4f8a66", 2.5, 100);
  for (const x of [-1500, -1050, -650, 650, 1100, 1550, -2100, 2100]) tree(x * (pb ? 1 : 1.4), -150 + hash(x, 9) * 60, 0.9 + hash(x, 8) * 0.4, "#5d9a5a");
  ground("#6aa75a", -80);
  kid(1.0, 0, 0, 1, { turn: 0, smile: 1, teeth: 1, look: [0, 0], blush: 0.6, pose: (c) => { c.armR = { a: 1.25, b: 2.5 }; } });
  sparkles(-380, -880, 140, 1.0, 1); sparkles(400, -780, 120, 2.3, 1);
  if (!pb) { sparkles(-1200, -700, 160, 3.1, 1); sparkles(1250, -760, 160, 4.2, 1); }
  if (!pb) { screen();
    for (const [x, e, str, col, rot] of [[815, "🔔", "ABONNIEREN", "#ff4a5a", -0.05], [1745, "👍", "LIKEN", "#4ac8ff", 0.05]]) {
      emoji(e, x, 625, 120, 1, rot); comic(str, x, 790, str.length > 6 ? 82 : 120, rot, 1, col); }
  }
  main.drawImage(buf, 0, 0);
}
export const ready$ = (async () => { await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.load("900 40px Nunito"); draw(); })();
