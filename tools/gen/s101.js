// --- s0 Hook: Piç vor den Flamingos ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const splash = (t, t0, x, y) => { if (t < t0 || t > t0 + 1.2) return; const f = ramp(t, t0, t0 + 1.2); ctx.save(); ctx.globalAlpha = 1 - f; for (let k = 0; k < 16; k++) ell(x + Math.cos(k * 2.4) * f * 260, y - Math.sin(k * 1.3 + 1) * 300 * f + f * f * 300, 22, 22, "#e0f6ff", { lw: 4, stroke: "#3ab8e8" }); ctx.restore(); };
S(0, T.s1, (t) => { zoo(t); view(0, -560, 1); P(t, -150, PIC, { seed: 4, turn: 0.2, look: [0.3, 0], smile: 0.9, teeth: 1, pose: (c) => { c.open = 0.4 + 0.4 * Math.sin(t * 9); c.armR = { a: 2.4, b: 0.6, h: "point" }; } }); screen(); ebub(760, 560, 340, 220, pop(t, T.auch - 0.3), -80, 300, () => { emoji("🦩", -70, 0, 100, 1); emoji("💪", 70, 0, 100, 1); }); });
// --- s1: Bein hoch, wackeln, fällt in den Teich ---
S(T.s1, T.s2, (t) => { zoo(t, { noZaun: 1 }); view(0, -560, 1); const fa = ramp(t, T.faellt - 0.2, T.faellt + 0.5); ctx.save(); ctx.translate(-50, 0); ctx.rotate(t < T.faellt - 0.2 ? 0.08 * Math.sin(t * 9) : -fa * 1.4); ctx.translate(50, 0); if (fa < 1) P(t, -50, PIC, { seed: 4, turn: -0.2, smile: t > T.hebt ? -0.3 : 0.6, pose: (c) => { if (t > T.hebt) { c.legR = { a: 1.1, b: -1.6 }; c.armL = { a: -1.6, b: 0, h: "open" }; c.armR = { a: 1.6, b: 0, h: "open" }; c.browUp = 1; } } }); ctx.restore(); screen(); splash(t, T.faellt + 0.45, 380, 1110); if (t > T.teich) emoji("💦", 380, 900, 130, pop(t, T.teich)); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Warum stehen Flamingos auf einem Bein?", (t) => { zoo(t, { noFl: 1, noZaun: 1 }); flamingo(t, 560, 1780, 1.9); screen(); emoji("🤔", 220, 1500, 110, pop(t, T.s2 + 0.5)); }, 2));
// --- s3: das ist kein Knie ---
S(T.s3, T.s4, (t) => { zoo(t, { noFl: 1, noZaun: 1 }); flamingo(t, 540, 1800, 2.0, { ring: t > T.knie3 }); screen(); if (t > T.knie3) { ell(540, 1500, 80, 80, "rgba(0,0,0,0)", { lw: 10, stroke: "#ffe14a" }); text("KNIE?", 760, 1520, 90, { font: "Lilita One", fill: "#e8303a" }); } });
// --- s4: Knöchel vs echtes Knie ---
S(T.s4, T.s5, (t) => zooTaf(t, () => { flamingo(t, 540, 1550, 1.9, { ring: 1 }); if (t > T.knoechel) { text("KNÖCHEL", 800, 1250, 100, { font: "Lilita One", fill: "#2a6ad8" }); line([[700, 1270], [560, 1270]], { lw: 6, stroke: "#2a6ad8" }); } if (t > T.echte) { ell(530, 980, 40, 40, "rgba(0,0,0,0)", { lw: 8, stroke: "#e8303a" }); text("KNIE", 280, 990, 100, { font: "Lilita One", fill: "#e8303a" }); } }));
// --- s5: stundenlang im kalten Wasser ---
S(T.s5, T.s6, (t) => { zoo(t, { noZaun: 1 }); screen(); flamingo(t, 540, 1250, 1.2); ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = "#4ab0d8"; ctx.fillRect(0, 1180, W, 80); ctx.restore(); if (t > T.stundenlang) emoji("⏰", 220, 600, 110, pop(t, T.stundenlang)); if (t > T.kalten) emoji("🥶", 860, 600, 110, pop(t, T.kalten)); });
// --- s6: Teaser Spartrick ---
S(T.s6, T.s7, (t) => { zoo(t, { noFl: 1, noZaun: 1 }); flamingo(t, 540, 1780, 1.9, { wink: t > T.spartrick }); screen(); if (t > T.spartrick) emoji("💰", 220, 700, 110, pop(t, T.spartrick)); emoji("👀", 860, 600, 110, pop(t, T.gleich)); });
// --- s7: Wärmeverlust über die Beine ---
S(T.s7, T.s8, (t) => zooTaf(t, () => { flamingo(t, 540, 1550, 1.9, { zwei: 1, heat: ramp(t, T.waerme7 - 0.5, T.waerme7) }); if (t > T.waerme7) emoji("🔥", 820, 1300, 90, pop(t, T.waerme7)); }));
// --- s8: ein Bein hochziehen = weniger Verlust ---
S(T.s8, T.s9, (t) => zooTaf(t, () => { const z = t < T.ziehen; flamingo(t, 540, 1550, 1.9, { zwei: z, heat: z ? 1 : 0.4 }); if (t > T.weniger) { text("WENIGER", 820, 700, 100, { font: "Lilita One", fill: "#2ac85a" }); emoji("⬇️", 820, 820, 80, pop(t, T.weniger)); } }));
// --- s9: je kälter, desto öfter auf einem Bein ---
S(T.s9, T.s10, (t) => zooTaf(t, () => { const f = ramp(t, T.kaelter - 0.6, T.kaelter + 1); rrect(140, 400, 60, 900, 30, "#ffffff", { lw: 6 }); rect(152, lerp(700, 1200, f), 36, lerp(590, 90, f), lerp(0, 1, f) > 0.5 ? "#3a8ae8" : "#e8303a", { lw: 0 }); ell(170, 1320, 60, 60, f > 0.5 ? "#3a8ae8" : "#e8303a", { lw: 6 });
  for (let k = 0; k < 5; k++) flamingo(t, 320 + k * 140, 1400, 0.8, { zwei: k / 5 >= f }); if (t > T.forscher) emoji("🔬", 820, 400, 100, pop(t, T.forscher)); }));
// --- s10: Forscher untersuchen einen toten Flamingo ---
S(T.s10, T.s11, (t) => { zoo(t, { noFl: 1, noZaun: 1 }); view(0, -560, 1); P(t, -230, FORSCHER, { seed: 5, turn: 0.4, look: [0.6, 0.5], smile: -0.2, pose: (c) => { c.armR = { a: 1.0, b: 1.4, h: "open" }; } }); screen(); rrect(480, 1360, 520, 60, 10, "#c8c8d0", { lw: 6 }); flamingo(t, 980, 1340, 0.75, { dead: 1, rot: -Math.PI / 2, zwei: 1 }); emoji("🔍", 560, 1180, 90, 1); if (t > T.toten) emoji("💀", 860, 600, 100, pop(t, T.toten)); });
// --- s11: toter Flamingo bleibt auf einem Bein stehen ---
S(T.s11, T.s12, (t) => { zoo(t, { noFl: 1, noZaun: 1 }); view(0, -560, 1); P(t, -260, FORSCHER, { seed: 5, turn: 0.4, look: [0.6, 0.2], smile: -0.6, pose: (c) => { c.browUp = 1; c.open = t > T.stehen11 ? 1.2 : 0.2; } }); screen(); flamingo(t, 700, 1520, 1.15, { dead: 1 }); if (t > T.stehen11) emoji("😳", 300, 600, 110, pop(t, T.stehen11)); if (t > T.muskeln) { emoji("💪", 860, 600, 100, 1); emoji("❌", 860, 600, 130, pop(t, T.muskeln)); } });
// --- s12: auf zwei Beinen umgekippt ---
S(T.s12, T.s13, (t) => { zoo(t, { noFl: 1, noZaun: 1 }); view(0, -560, 1); P(t, -350, FORSCHER, { seed: 5, turn: 0.4, look: [0.6, 0.4], smile: -0.4 }); screen(); flamingo(t, 460, 1520, 1.0, { dead: 1, zwei: 1, rot: ramp(t, T.umgekippt - 0.4, T.umgekippt + 0.2) * 1.4 }); if (t > T.zwei) emoji("2️⃣", 860, 600, 100, pop(t, T.zwei)); if (t > T.umgekippt) emoji("💥", 900, 1450, 100, pop(t, T.umgekippt)); });
// --- s13: rastet ein wie ein Klappstuhl ---
S(T.s13, T.s14, (t) => zooTaf(t, () => { flamingo(t, 420, 1550, 1.9, { ring: 1 }); if (t > T.rastet) emoji("🔒", 640, 1250, 90, pop(t, T.rastet)); if (t > T.klappstuhl) emoji("🪑", 800, 900, 200, pop(t, T.klappstuhl)); }));
// --- s14: ein Bein bequemer ---
S(T.s14, T.s15, (t) => { zoo(t, { noFl: 1, noZaun: 1 }); flamingo(t, 540, 1780, 1.9, { wink: 1 }); screen(); if (t > T.bequemer) emoji("😌", 860, 600, 110, pop(t, T.bequemer)); });
// --- s15: schlafen auf einem Bein ---
S(T.s15, T.s16, (t) => { zoo(t, { sleep: 1, noZaun: 1 }); flamingo(t, 540, 1700, 1.6, { sleep: 1 }); screen(); if (t > T.schlafen) for (let k = 0; k < 3; k++) text("Z", 700 + k * 60, 900 - k * 70 - ((t * 30) % 40), 60 + k * 15, { font: "Lilita One", fill: "#ffffff" }); });
// --- s16: pink wegen Krebsen und Algen ---
S(T.s16, T.s17, (t) => zooTaf(t, () => { flamingo(t, 640, 1550, 1.8, { col: t > T.krebse ? undefined : "#f4f0f0" }); if (t > T.krebse) { for (let k = 0; k < 4; k++) emoji(k % 2 ? "🦐" : "🌿", 220, 600 + k * 200, 140, pop(t, T.krebse + k * 0.15)); } }));
// --- s17: ohne Futter fast weiß ---
S(T.s17, T.s18, (t) => zooTaf(t, () => { flamingo(t, 540, 1550, 1.8, { col: "#f4f0f0" }); if (t > T.weiss) text("FAST WEISS", 540, 400, 90, { font: "Lilita One", fill: "#8a8a8a" }); }));
// --- s18: Piç isst Garnelen, nicht pink ---
S(T.s18, T.s19, (t) => { zoo(t); view(0, -560, 1); P(t, 0, PIC, { seed: 4, turn: 0, look: [0, 0.2], smile: 0.6, pose: (c) => { c.armR = { a: 1.4, b: 1.6, h: "open" }; c.mo = 0.5 + 0.3 * Math.sin(t * 10); } }); screen(); rrect(380, 1230, 320, 90, 40, "#ffffff", { lw: 6 }); for (let k = 0; k < 4; k++) emoji("🦐", 430 + k * 70, 1230, 60, 1); if (t > T.garnelen) { emoji("❓", 860, 560, 120, pop(t, T.garnelen + 0.6)); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { zoo(t); view(0, -560, 1); P(t, 0, PIC, { seed: 4, smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
