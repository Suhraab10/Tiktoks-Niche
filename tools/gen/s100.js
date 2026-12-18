// --- s0 Hook: Piç fordert Kumpel heraus ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const tafK = (t, draw) => tafel(t, kueche, draw, (t) => { insel(t); zwiebel(380, 1170, 0.8, { halb: 1 }); zwiebel(560, 1160, 0.7); messer(760, 1215, 0.7, 0); screen(); for (let k = 0; k < 3; k++) emoji(["🥕", "🧄", "🍅"][k], 200 + k * 330, 1600, 90, 1); }, { fill: "#fff8fc" });
S(0, T.s1, (t) => { kueche(t); view(0, -560, 1); P(t, 230, PIC, { seed: 4, turn: -0.5, look: [-0.8, 0], smile: 0.8, teeth: 1, pose: (c) => { c.open = 0.5 + 0.5 * Math.sin(t * 9); c.armL = { a: -1.8, b: -0.4, h: "point" }; } }); P(t, -230, KUMPEL, { seed: 7, turn: 0.5, look: [0.8, 0], smile: 0.2 }); insel(t); zwiebel(380, 1150, 0.8); messer(640, 1215, 0.7, 0);
  ebub(700, 560, 400, 220, pop(t, T.eier - 0.3), -60, 260, () => { emoji("🥚", -110, 0, 90, 1); emoji("🥚", -20, 0, 90, 1); if (t > T.weinen0) { emoji("😭", 100, 0, 100, 1); emoji("🚫", 100, 0, 140, pop(t, T.weinen0)); } }); });
// --- s1: Kumpel schneidet, Tränen ---
S(T.s1, T.s2, (t) => { kueche(t); view(0, -560, 1); const cr = t > T.traenen - 0.3; P(t, -120, KUMPEL, { seed: 7, turn: 0.1, look: [0.2, 0.6], smile: cr ? -0.9 : 0.3, pose: (c) => { c.armR = { a: 0.5, b: 1.3, h: "open" }; if (cr) { c.browUp = 1; c.eyeS = 0.5; } } }); P(t, 300, PIC, { seed: 4, turn: -0.5, look: [-0.8, 0], smile: 1, teeth: 1 }); insel(t);
  const cut = Math.floor((t - T.s1) * 3) % 2; zwiebel(430, 1170, 0.8, { halb: t > T.s1 + 0.6 }); messer(560, 1120 + cut * 50, 0.8, -0.2); screen(); traenen(t, 420, 975, ramp(t, T.traenen - 0.3, T.traenen + 0.3)); if (t > T.traenen) emoji("😂", 860, 600, 100, pop(t, T.traenen + 0.3)); });
// --- s2: Frage – Nahaufnahme weinender Kumpel ---
S(T.s2, T.s3, fq("Warum weint man beim Zwiebelschneiden?", (t) => { kueche(t); view(0, -560, 1.35); P(t, 0, KUMPEL, { seed: 7, smile: -1, look: [0, 0.2], pose: (c) => { c.browUp = 1; c.eyeS = 0.4; c.open = 0.6; } }); screen(); traenen(t, 540, 860, 1); insel(t); zwiebel(540, 1160, 0.9, { halb: 1 }); }, 2));
// --- s3: Zwiebel wehrt sich ---
S(T.s3, T.s4, (t) => { kueche(t); insel(t); screen(); zwiebel(540, 1050 + Math.sin(t * 6) * 6, 2.2, { face: t > T.wehrt - 0.3 }); if (t > T.traurig) { emoji("😢", 860, 560, 100, 1); emoji("❌", 860, 560, 130, pop(t, T.traurig + 0.4)); } if (t > T.wehrt) emoji("🛡️", 220, 620, 120, pop(t, T.wehrt)); });
// --- s4: Zellen mit zwei getrennten Stoffen ---
S(T.s4, T.s5, (t) => tafK(t, () => { zellen(t); if (t > T.stoffe) { emoji("🔵", 330, 1250, 70, pop(t, T.stoffe)); emoji("🟠", 750, 1250, 70, pop(t, T.stoffe + 0.2)); emoji("🔒", 540, 1250, 80, pop(t, T.stoffe + 0.4)); } }));
// --- s5: Messer schneidet Zellen kaputt ---
S(T.s5, T.s6, (t) => tafK(t, () => { const cx = lerp(-100, 540, ramp(t, T.messer5 - 0.4, T.messer5 + 0.6)); zellen(t, ramp(t, T.treffen - 0.3, T.treffen + 0.5), 0, cx); messer(cx, lerp(200, 900, ramp(t, T.messer5 - 0.4, T.messer5 + 0.6)), 1.3, 1.3); }));
// --- s6: Teaser chemische Waffe ---
S(T.s6, T.s7, (t) => { kueche(t); insel(t); screen(); zwiebel(540, 1050, 2.0, { face: 1 }); if (t > T.waffe) emoji("☣️", 540, 700, 150, pop(t, T.waffe)); emoji("👀", 860, 560, 110, pop(t, T.gleich)); });
// --- s7: Stoffe werden zu Gas ---
S(T.s7, T.s8, (t) => tafK(t, () => { zellen(t, 1, ramp(t, T.gas7 - 0.4, T.gas7 + 0.4), 540); if (t > T.gas7) text("GAS!", 540, 280, 110, { font: "Lilita One", fill: "#8a9a1a" }); }));
// --- s8: Gas steigt in die Augen ---
S(T.s8, T.s9, (t) => { kueche(t); view(0, -560, 1); P(t, 0, KUMPEL, { seed: 7, look: [0, 0.6], smile: t > T.augen8 ? -0.8 : 0, pose: (c) => { c.armR = { a: 0.5, b: 1.3, h: "open" }; if (t > T.augen8) { c.eyeS = 0.4; c.browUp = 1; } } }); insel(t); zwiebel(540, 1170, 0.8, { halb: 1 }); screen(); gasW(t, 540, 1140, 540, 960, ramp(t, T.s8, T.steigt)); if (t > T.augen8) emoji("🎯", 860, 600, 100, pop(t, T.augen8)); });
// --- s9: Gas reizt Nerven im Auge ---
S(T.s9, T.s10, (t) => tafK(t, () => { auge(t, { nerv: ramp(t, T.nerven9 - 0.4, T.nerven9 + 0.3) }); gasW(t, 540, 1500, 540, 900, 1); }));
// --- s10: Alarm ---
S(T.s10, T.s11, (t) => tafK(t, () => { auge(t, { nerv: 1, alarm: t > T.alarm - 0.2, rot: ramp(t, T.alarm - 0.3, T.alarm + 0.5) }); gasW(t, 540, 1500, 540, 900, 1); if (t > T.alarm) emoji("🚨", 540, 340, 160, pop(t, T.alarm)); }));
// --- s11: Tränen spülen raus ---
S(T.s11, T.s12, (t) => tafK(t, () => { auge(t, { nerv: 1, rot: 1 - ramp(t, T.traenen11, T.traenen11 + 1.5), trnn: t > T.traenen11 - 0.3 }); gasW(t, 540, 1500, 540, 900, 1 - ramp(t, T.traenen11, T.traenen11 + 1)); if (t > T.traenen11) emoji("🚿", 860, 400, 120, pop(t, T.traenen11)); }));
// --- s12: Schutz vor Tieren in der Erde ---
S(T.s12, T.s13, (t) => { erdreich(t); zwiebel(540, 1100, 1.6); maus(t, lerp(-100, 220, ramp(t, T.s12, T.tiere)), 1320, 1.0); if (t > T.tiere) emoji("🍽️", 260, 1150, 80, pop(t, T.tiere)); });
// --- s13: Gas ins Gesicht ---
S(T.s13, T.s14, (t) => { erdreich(t); zwiebel(540, 1100, 1.6); const b = t > T.beisst; const mx = b ? lerp(320, -200, ramp(t, T.beisst + 0.8, T.beisst + 2)) : lerp(240, 330, ramp(t, T.s13, T.beisst)); maus(t, mx, 1320, 1.0, b && t > T.beisst + 0.8 ? -1 : 1, b); if (b) { gasW(t, 470, 1120, 380, 1250, 1); emoji("💨", 400, 1150, 110, pop(t, T.beisst)); } if (t > T.gesicht13) emoji("😭", 860, 700, 110, pop(t, T.gesicht13)); });
// --- s14: stumpfes Messer = mehr Gas ---
S(T.s14, T.s15, (t) => tafK(t, () => { zellen(t, 1, ramp(t, T.zerquetschst - 0.3, T.zerquetschst + 0.4) * 1.5, 540); zellen; messer(540, lerp(250, 600, 0.5 + 0.5 * Math.sin(t * 6)), 1.3, 1.4, 1); if (t > T.stumpfes) text("STUMPF = SCHLIMM", 540, 1380, 80, { font: "Lilita One", fill: "#e8303a" }); }));
// --- s15: scharfes Messer ---
S(T.s15, T.s16, (t) => tafK(t, () => { zellen(t, 0.15, 0.2, 540); messer(540, lerp(200, 900, (t * 0.7) % 1), 1.3, 1.5); if (t > T.scharfes) { emoji("✨", 760, 300, 110, pop(t, T.scharfes)); text("SCHARF = BESSER", 540, 1380, 80, { font: "Lilita One", fill: "#2ac85a" }); } }));
// --- s16: Kühlschrank ---
S(T.s16, T.s17, (t) => { kueche(t); screen(); kuehlschrank(t, ramp(t, T.kuehlschrank - 0.3, T.kuehlschrank + 0.3)); view(0, -560, 1); P(t, -340, KUMPEL, { seed: 7, turn: 0.4, look: [0.6, 0], smile: 0.5, pose: (c) => { c.armR = { a: 1.4, b: 0.6, h: "open" }; } }); screen(); if (t > T.kuehlschrank) emoji("⏰", 860, 560, 100, pop(t, T.kuehlschrank + 0.3)); if (t > T.kaltes) emoji("❄️", 860, 760, 100, pop(t, T.kaltes)); });
// --- s17: Schwimmbrille ---
S(T.s17, T.s18, (t) => { kueche(t); view(0, -560, 1.35); P(t, 0, KUMPEL, { seed: 7, smile: 0.9, teeth: 1, look: [0, 0.2] }); screen(); if (t > T.schwimmbrille - 0.3) brille(540, lerp(600, 1000, ramp(t, T.schwimmbrille - 0.3, T.schwimmbrille)), 1.4); insel(t); zwiebel(540, 1160, 0.9, { halb: 1 }); if (t > T.schwimmbrille) emoji("😎", 860, 560, 100, pop(t, T.schwimmbrille + 0.3)); });
// --- s18: Piç mit Taucherbrille lacht ---
S(T.s18, T.s19, (t) => { kueche(t); view(0, -560, 1); P(t, -230, KUMPEL, { seed: 7, turn: 0.4, look: [0.8, 0], smile: -0.9, pose: (c) => { c.browUp = 1; c.eyeS = 0.4; } }); P(t, 230, PIC, { seed: 4, turn: -0.3, look: [-0.5, 0], smile: 1, teeth: 1, pose: (c) => { c.open = t > T.gelacht ? 0.6 + 0.4 * Math.sin(t * 14) : 0.2; } }); screen(); traenen(t, 310, 975, 1); brille(770, 990, 0.9); insel(t); zwiebel(380, 1170, 0.8, { halb: 1 }); if (t > T.gelacht) emoji("🤣", 860, 560, 110, pop(t, T.gelacht)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { kueche(t); view(0, -560, 1); P(t, 0, PIC, { seed: 4, smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); brille(540, 990, 0.9); insel(t, 0); });
