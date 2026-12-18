// --- s0 Hook: POV Rom 1656, Pest in der Straße ---
S(0, T.s1, (t) => { gasse(t); screen(); rrect(760, 820, 190, 80, 6, "#7a7266", { lw: 5 }); text("ROMA 1656", 855, 862, 40, { font: "Lilita One", fill: "#2a2018" }); for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(560 + i * 34, 1160); ctx.scale(0.35, 0.35); person(t, 0, LEUTE[i], { seed: i + 3, smile: -0.6, turn: 0.3, pose: (c) => walkPose(c, t + i, 0.5, 0.6) }); ctx.restore(); }
  pestGrade(t); screen(); rect(0, 0, 90, H, "#1a120a", { lw: 0 }); rect(990, 0, 90, H, "#1a120a", { lw: 0 }); rect(0, 0, W, 60, "#1a120a", { lw: 0 }); });
// --- s1: Dreck, Ratten, rote Kreuze ---
S(T.s1, T.s2, (t) => { screen(); ctx.save(); const z = 1.6; ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-300, -1250); gasse(t, { rats: 6 }); ctx.restore(); pestGrade(t); });
// --- s2: Gestalt kommt um die Ecke ---
function D2(t) { gasse(t, { rats: 2 }); const f = ramp(t, T.gestalt - 0.3, T.s3 + 0.2); doktor(t, lerp(600, 560, f), lerp(1040, 1720, f * f), lerp(0.22, 0.95, f * f), { walk: 1, flip: 1, glow: t > T.vogelmaske }); screen(); for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(250 + i * 560, 1500); ctx.scale(0.75, 0.75); person(t, 0, LEUTE[i], { seed: i + 5, smile: -0.9, turn: i ? -0.5 : 0.5, look: [i ? -0.5 : 0.5, -0.2], pose: (c) => { c.browUp = 1; c.armR = { a: 0.4, b: 2.2, h: "open" }; } }); ctx.restore(); } pestGrade(t); }
S(T.s2, T.s3, (t) => D2(t));
// --- s3: Stopp! – Standbild ---
S(T.s3, T.s4, (t) => { D2(T.s3 - 0.02); freeze(t, ramp(t, T.s3, T.s3 + 0.15)); });
// --- s4: Frage – Arzt groß im Profil ---
S(T.s4, T.s5, fq("Warum trugen Pestärzte Vogelmasken?", (t) => { gasse(t, { rats: 3 }); doktor(t, 430, 1850, 1.25, { glow: 1 }); pestGrade(t); }, 4));
// --- s5: niemand kannte Bakterien ---
S(T.s5, T.s6, (t) => { pergament(t, gasse, () => { ell(540, 900, 300, 300, "#e8e8d8", { lw: 12 }); for (let k = 0; k < 9; k++) { ctx.save(); ctx.translate(420 + (k % 3) * 120, 780 + Math.floor(k / 3) * 120); ctx.rotate(k + t * 0.4); rrect(-40, -14, 80, 28, 14, "#5a8a3a", { lw: 4 }); ctx.restore(); } if (t > T.bakterien) { emoji("❓", 820, 620, 160, pop(t, T.bakterien)); } }, (t) => { screen(); ctx.save(); ctx.translate(160, 1900); ctx.scale(0.75, 0.75); doktor(t, 0, 0, 1, {}); ctx.restore(); }); pestGrade(t); });
// --- s6: Miasma – stinkende Luft ---
S(T.s6, T.s7, (t) => { gasse(t, { rats: 2 }); screen(); for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(300 + i * 480, 1600); ctx.scale(0.8, 0.8); person(t, 0, LEUTE[i + 1], { seed: i + 7, smile: -0.9, turn: i ? -0.3 : 0.3, pose: (c) => { c.armR = { a: 0.3, b: 2.5, h: "open" }; c.browUp = 1; } }); ctx.restore(); } miasma(t, ramp(t, T.miasma - 0.5, T.luft6)); pestGrade(t, { tint: "#b8c098" }); screen(); if (t > T.luft6) emoji("🤢", 860, 560, 110, pop(t, T.luft6)); });
// --- s7: Teaser ---
S(T.s7, T.s8, (t) => { gasse(t, { rats: 2 }); doktor(t, 380, 1900, 1.3, { shine: 1, glow: 1 }); pestGrade(t); screen(); emoji("👀", 860, 600, 120, pop(t, T.gleich7)); });
// --- s8: Kräuter im Schnabel ---
S(T.s8, T.s9, (t) => { pergament(t, gasse, () => { shape([[200, 760], [900, 880], [910, 930], [200, 1060]], "#a88a5a", { lw: 10 }); const n = Math.floor(ramp(t, T.schnabel8, T.kampfer + 0.5) * 16); for (let i = 0; i < n; i++) { const x = 260 + (i % 8) * 70, y = 870 + (i > 7 ? 90 : 0); if (i >= 13) kalk(x, y, 1.2); else kraut(x, y, i % 3, 1.5); } }, (t) => { screen(); ctx.save(); ctx.translate(150, 1900); ctx.scale(0.75, 0.75); doktor(t, 0, 0, 1, {}); ctx.restore(); }); pestGrade(t); });
// --- s9: Luft filtern ---
S(T.s9, T.s10, (t) => { pergament(t, gasse, () => { shape([[200, 760], [900, 880], [910, 930], [200, 1060]], "#a88a5a", { lw: 10 }); for (let i = 0; i < 12; i++) kraut(380 + (i % 6) * 70, 870 + (i > 5 ? 80 : 0), i % 3, 1.2); for (let k = 0; k < 5; k++) { const f = (t * 0.6 + k / 5) % 1, x = lerp(980, 140, f); ell(x, 905 + Math.sin(f * 9 + k) * 30, 40, 26, x > 760 ? "#7ab83a" : x < 360 ? "#d8f0ff" : "#a8c88a", { lw: 3 }); } emoji("👃", 140, 905, 110, 1); }, null); pestGrade(t); });
// --- s10: Glasaugen ---
S(T.s10, T.s11, (t) => { gasse(t, { rats: 1 }); screen(); ctx.save(); ctx.translate(540, 960); ctx.scale(2.6, 2.6); ctx.translate(-420, -1080); doktor(t, 400, 1700, 0.9, { glow: t > T.glas }); ctx.restore(); if (t > T.blick) { ctx.save(); ctx.globalAlpha = 0.35 * ramp(t, T.blick, T.blick + 0.5); shape([[600, 790], [1080, 600], [1080, 1050]], "#ff5a3a", { lw: 0 }); ctx.restore(); } pestGrade(t); });
// --- s11: Mantel, Wachs, Handschuhe, Stiefel ---
S(T.s11, T.s12, (t) => { gasse(t, { rats: 2 }); doktor(t, 470, 1860, 1.2, { shine: t > T.wachs }); pestGrade(t); screen();
  const ring = (x, y, r, a) => { if (a > 0) ell(x, y, r * a, r * a, "rgba(0,0,0,0)", { lw: 9, stroke: "#ffe14a" }); }; ring(520, 1420, 230, pop(t, T.mantel) * (t < T.handschuhe ? 1 : 0)); ring(470, 1190, 90, pop(t, T.handschuhe) * (t < T.stiefel ? 1 : 0)); ring(470, 1810, 120, pop(t, T.stiefel)); });
// --- s12: Stock – untersuchen ohne anfassen ---
S(T.s12, T.s13, (t) => { gasse(t, { rats: 2 }); kranker(t, 780, 1820, 1.3); doktor(t, 330, 1820, 1.05, { poke: 1 }); pestGrade(t); screen(); if (t > T.abstand) { line([[420, 1880], [640, 1880]], { lw: 8, stroke: "#ffe14a" }); emoji("↔️", 530, 1820, 70, pop(t, T.abstand)); } });
// --- s13: Pest kam nicht aus der Luft ---
S(T.s13, T.s14, (t) => { gasse(t, { rats: 3 }); doktor(t, 400, 1820, 1.0, {}); miasma(t, 1 - ramp(t, T.luft13, T.luft13 + 0.8)); pestGrade(t); screen(); if (t > T.luft13) emoji("❌", 860, 560, 150, pop(t, T.luft13)); });
// --- s14: Flöhe auf Ratten beißen Menschen ---
S(T.s14, T.s15, (t) => { gasse(t, { rats: 0 }); screen(); ctx.save(); ctx.translate(760, 1500); ctx.scale(0.9, 0.9); person(t, 0, LEUTE[1], { seed: 5, smile: -0.6, turn: -0.3, pose: (c) => { if (t > T.gebissen) { c.browUp = 1; c.open = 1; c.armL = { a: -0.4, b: -2.0, h: "open" }; } } }); ctx.restore(); const rx = lerp(-150, 330, ramp(t, T.s14, T.ratten14)); ratte(t, rx, 1620, 1.2); pestGrade(t); screen();
  if (t > T.floehe) for (let k = 0; k < 7; k++) { const f = t > T.gebissen ? ramp(t, T.gebissen - 0.5 + k * 0.08, T.gebissen + k * 0.08) : 0; floh(lerp(rx - 60 + k * 18, 740 + k * 10, f), lerp(1575 - (k % 2) * 10, 1250 - k * 15, f) - Math.sin(f * Math.PI) * 200, 1.1); } if (t > T.gebissen) emoji("💥", 780, 1230, 90, pop(t, T.gebissen)); });
// --- s15: Kräuter nutzlos, Wachsmantel hält Flöhe ab ---
S(T.s15, T.s16, (t) => { gasse(t, { rats: 2 }); doktor(t, 480, 1860, 1.15, { shine: t > T.wachsmantel }); pestGrade(t); screen(); if (t > T.nutzlos && t < T.wachsmantel) { emoji("🌿", 860, 560, 110, 1); emoji("❌", 860, 560, 150, pop(t, T.nutzlos)); }
  if (t > T.wachsmantel) { for (let k = 0; k < 6; k++) { const f = ((t - T.wachsmantel) * 0.9 + k / 6) % 1, sd = k % 2 ? 1 : -1; floh(560 + sd * (lerp(420, 140, Math.min(f * 2, 1)) + Math.max(0, f - 0.5) * 600), 1500 - Math.sin(Math.min(f * 2, 1) * Math.PI * 0.5) * 300 - Math.max(0, f - 0.5) * 200, 2.4); } emoji("🛡️", 860, 560, 120, pop(t, T.wachsmantel)); } });
// --- s16: viele Pestärzte selbst krank – Kollege stützt ihn ---
S(T.s16, T.s17, (t) => { gasse(t, { rats: 3 }); const k = Math.max(0, Math.sin(t * 7)) * (t > T.krank16 ? 1 : 0.4);
  doktor(t, 300, 1820, 0.95, {}); ctx.save(); ctx.translate(680, 1860); ctx.rotate(0.22 + 0.05 * k); ctx.translate(-680, -1860); doktor(t, 680, 1860, 1.0, {}); ctx.restore();
  screen(); rrect(330, 1290, 300, 44, 20, "#1a1210", { lw: 5 }); ell(640, 1312, 30, 26, "#3a2a1a", { lw: 4 }); for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.6 * (1 - f) * k; ell(990 + f * 60, 1200 - f * 80, 20 + f * 40, 16 + f * 30, "#d8d0b8", { lw: 0 }); ctx.restore(); }
  for (let i = 0; i < 3; i++) { const f = (t * 0.7 + i / 3) % 1; ell(820 + i * 40, 1050 + f * 140, 9, 13, "#bfe6ff", { lw: 2 }); }
  pestGrade(t); screen(); if (t > T.krank16) emoji("🤒", 860, 560, 130, pop(t, T.krank16)); });
// --- s17: Angst, wenn er an die Tür klopft ---
S(T.s17, T.s18, (t) => { screen(); ctx.fillStyle = "#2a1e14"; ctx.fillRect(0, 0, W, H); const o = ramp(t, T.klopften, T.klopften + 0.7); ctx.save(); ctx.beginPath(); ctx.rect(240, 300, 600, 1400); ctx.clip(); gasse(t, { rats: 1 }); doktor(t, 470, 1800, 1.15, { glow: 1, flip: 0 }); pestGrade(t); ctx.restore(); ctx.save(); ctx.translate(240, 300); ctx.scale(1 - 0.85 * o, 1); rect(0, 0, 600, 1400, "#4a2e18", { lw: 8 }); for (let k = 0; k < 5; k++) rect(40, 40 + k * 270, 520, 230, "#3a2410", { lw: 4 }); ctx.restore();
  ctx.save(); ctx.translate(980, 1900); ctx.scale(1.0, 1.0); person(t, 0, LEUTE[0], { seed: 3, turn: -0.6, look: [-0.6, -0.2], smile: -1, pose: (c) => { c.browUp = 1; c.open = 1.3; c.armL = { a: -2.2, b: -0.6, h: "open" }; } }); ctx.restore(); if (t > T.klopften && t < T.klopften + 0.8) emoji("✊", 540 + Math.floor((t - T.klopften) * 4) % 2 * 20, 900, 90, 1); if (o > 0.8) emoji("😱", 860, 600, 120, pop(t, T.klopften + 0.7)); });
// --- s18: Piç mit Karotten-Schnabel ---
S(T.s18, T.s19, (t) => { gasse(t, { rats: 2 }); screen(); ctx.save(); ctx.translate(560, 1800); ctx.scale(1.15, 1.15); person(t, 0, PIC, { seed: 4, turn: 0.4, look: [0.6, 0], smile: 0.9, teeth: 1, pose: (c) => { c.armR = { a: 2.4, b: 0.6, h: "open" }; } }); if (t > T.karotte - 0.3) { shape([[40, -330], [210, -300], [40, -290]], "#ff8a1a", { lw: 5 }); for (let k = 0; k < 3; k++) line([[70 + k * 40, -318 + k * 4], [70 + k * 40, -298]], { lw: 3, stroke: "#c85a0a" }); line([[40, -312], [20, -350]], { lw: 6, stroke: "#3ac06a" }); } ctx.restore(); pestGrade(t); screen(); emoji("🥕", 860, 560, 110, pop(t, T.karotte)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { gasse(t, { rats: 2 }); screen(); ctx.save(); ctx.translate(540, 1800); ctx.scale(1.1, 1.1); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); ctx.restore(); doktor(t, 860, 1500, 0.55, { flip: 1, walk: 1 }); pestGrade(t); });
