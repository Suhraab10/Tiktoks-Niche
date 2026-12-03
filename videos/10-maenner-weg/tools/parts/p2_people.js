
// ---------- Klötzchen-Menschen (Roblox-Look) mit Neon-Konturen ----------
const blocks = [];
const eyeW = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3 });
const pupM = new THREE.MeshStandardMaterial({ color: "#0b0b0e", roughness: 0.2 });
const mouthM = new THREE.MeshStandardMaterial({ color: "#2a0c10", roughness: 0.6 });
const toothM = M("#f4f1ea", { roughness: 0.4 });
const RB = (w, h, d, m, r = 0.06) => box(w, h, d, m, r);
const edgeCache = new Map();
function outline(parent, w, h, d, color, y = 0, z = 0) { const k = [w, h, d].join(","); if (!edgeCache.has(k)) edgeCache.set(k, new THREE.EdgesGeometry(new THREE.BoxGeometry(w * 1.02, h * 1.02, d * 1.02)));
  const l = new THREE.LineSegments(edgeCache.get(k), lineMat(color)); l.position.set(0, y, z); parent.add(l); return l; }
const lineMats = new Map();
function lineMat(color) { if (!lineMats.has(color)) lineMats.set(color, new THREE.LineBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.4), toneMapped: false, transparent: true, opacity: 0.9 })); return lineMats.get(color); }
function makeBlock(o, scene) {
  const sc = o.scale || 0.62, root = new THREE.Group(); root.scale.setScalar(sc); scene.add(root);
  const skin = M(o.skin || "#f2c9a0", { roughness: 0.6 }), top = M(o.top || "#3a6ea5", { roughness: 0.75 }), pants = M(o.pants || "#2c3446", { roughness: 0.85 }), shoeM = M(o.shoe || "#1c1c20");
  const neon = o.neon || "#00e5ff";
  const legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.26, 1.0, 0); const l = RB(0.47, 0.84, 0.5, pants, 0.05); l.position.y = -0.42 + 0.08; g.add(l); const sh = RB(0.5, 0.2, 0.6, shoeM, 0.05); sh.position.set(0, -0.92, 0.04); g.add(sh); if (o.lines !== false) outline(g, 0.47, 0.84, 0.5, neon, -0.34); root.add(g); return g; });
  const torso = RB(1.04, 1.1, 0.56, top, 0.08); torso.position.y = 1.56; root.add(torso); if (o.lines !== false) outline(root, 1.04, 1.1, 0.56, neon, 1.56);
  if (o.coatLen) { const c = RB(1.1, o.coatLen, 0.62, top, 0.08); c.position.y = 1.1 - o.coatLen / 2 + 0.6; root.add(c); }
  if (o.bag) { const b = RB(0.5, 0.55, 0.25, M(o.bag), 0.05); b.position.set(0.62, 1.25, 0.1); root.add(b); const st = RB(0.08, 1.0, 0.6, M(o.bag), 0.02); st.position.set(0.1, 1.78, 0); st.rotation.z = 0.75; root.add(st); }
  const arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.77, 2.02, 0); const a = RB(0.44, 0.98, 0.46, o.sleeve === false ? skin : top, 0.05); a.position.y = -0.42; g.add(a); const hd = RB(0.4, 0.22, 0.42, skin, 0.05); hd.position.y = -0.98; g.add(hd); if (o.lines !== false) outline(g, 0.44, 0.98, 0.46, neon, -0.42); root.add(g); return g; });
  addOutfit(o, root, legs, top);
  const neck = new THREE.Group(); neck.position.y = 2.12; neck.rotation.order = "YXZ"; root.add(neck);
  const head = RB(0.86, 0.86, 0.86, skin, 0.1); head.position.y = 0.44; neck.add(head);
  const face = new THREE.Group(); face.position.set(0, 0.44, 0.43); neck.add(face);
  const eyes = [-1, 1].map((s) => { const e = RB(0.2, 0.24, 0.04, eyeW, 0.02); e.position.set(s * 0.18, 0.06, 0.01); face.add(e); const p = RB(0.1, 0.13, 0.03, pupM, 0.015); p.position.set(s * 0.18, 0.05, 0.035); face.add(p); return { e, p, s }; });
  const brows = [-1, 1].map((s) => { const b = RB(0.24, 0.06, 0.04, M(o.brow || o.hair || "#3a2a1a"), 0.01); b.position.set(s * 0.18, 0.24, 0.02); face.add(b); return b; });
  const mouth = RB(0.3, 0.06, 0.03, mouthM, 0.01); mouth.position.set(0, -0.2, 0.012); face.add(mouth);
  const teeth = RB(0.26, 0.04, 0.02, toothM, 0.005); teeth.position.set(0, -0.18, 0.03); face.add(teeth);
  const corners = [-1, 1].map((s) => { const c = RB(0.07, 0.06, 0.03, mouthM, 0.01); c.position.set(s * 0.17, -0.17, 0.012); face.add(c); return c; });
  const hairM = M(o.hair || "#3a2a1a", { roughness: 0.85 });
  const add = (w, h, d, m, x, y, z, r = 0.04) => { const b = RB(w, h, d, m, r); b.position.set(x, y, z); neck.add(b); return b; };
  const hs = o.hairStyle || "short";
  if (hs === "short") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.5, 0.2, hairM, 0, 0.66, -0.37); }
  if (hs === "pigtails") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.6, 0.2, hairM, 0, 0.62, -0.37); for (const s of [-1, 1]) add(0.22, 0.5, 0.22, hairM, s * 0.55, 0.5, -0.1); }
  if (hs === "bald") { for (const s of [-1, 1]) add(0.08, 0.3, 0.6, hairM, s * 0.45, 0.5, -0.12); add(0.9, 0.3, 0.1, hairM, 0, 0.5, -0.44); }
  if (hs === "bun") { add(0.92, 0.2, 0.92, hairM, 0, 0.92, -0.01); add(0.42, 0.32, 0.42, hairM, 0, 1.12, -0.12); }
  if (hs === "long") { add(0.94, 0.22, 0.94, hairM, 0, 0.92, -0.01); add(0.96, 1.15, 0.24, hairM, 0, 0.35, -0.38); for (const s of [-1, 1]) add(0.1, 0.95, 0.5, hairM, s * 0.48, 0.42, -0.14); }
  if (hs === "afro") { add(1.24, 0.62, 1.16, hairM, 0, 0.98, -0.08, 0.2); for (const s of [-1, 1]) add(0.2, 0.55, 0.8, hairM, s * 0.55, 0.62, -0.12, 0.08); }
  if (hs === "mohawk") { for (const s of [-1, 1]) add(0.06, 0.3, 0.7, M("#2a2a2a"), s * 0.45, 0.6, -0.08); add(0.22, 0.38, 0.95, hairM, 0, 1.04, -0.02, 0.05); }
  if (hs === "curls") { add(0.94, 0.2, 0.94, hairM, 0, 0.92, 0); const r = mulberry32(o.seed + 7); for (let i = 0; i < 14; i++) { const a = r() * 6.28, rr = 0.25 + r() * 0.22; add(0.2, 0.2, 0.2, hairM, Math.cos(a) * rr, 1.02 + r() * 0.08, Math.sin(a) * rr - 0.05, 0.06); } }
  if (hs === "beanie") { add(0.96, 0.34, 0.96, M(o.hatCol || "#c0392b"), 0, 0.96, 0, 0.08); add(0.98, 0.12, 0.98, M(o.hatCol2 || "#f4f2ee"), 0, 0.8, 0, 0.04); add(0.2, 0.2, 0.2, M(o.hatCol2 || "#f4f2ee"), 0, 1.2, 0, 0.08); }
  if (o.hat === "cap") { add(0.94, 0.24, 0.94, M(o.hatCol || "#f2c400"), 0, 0.96, 0); add(0.7, 0.06, 0.4, M(o.hatCol || "#f2c400"), 0, 0.87, 0.55); }
  if (o.glasses) { const gm = M(o.glasses === true ? "#141414" : o.glasses, { roughness: 0.3 }); for (const s of [-1, 1]) { add(0.3, 0.035, 0.03, gm, s * 0.18, 0.66, 0.46, 0.005); add(0.3, 0.035, 0.03, gm, s * 0.18, 0.34, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.33, 0.5, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.03, 0.5, 0.46, 0.005); } }
  if (o.beard) add(0.8, 0.3, 0.12, M(o.hair || "#3a2a1a"), 0, 0.18, 0.43, 0.05);
  if (o.mustache) add(0.42, 0.09, 0.05, M(o.hair || "#3a2a1a"), 0, 0.3, 0.45, 0.02);
  if (o.cheeks) for (const s of [-1, 1]) add(0.13, 0.07, 0.02, M("#f08a8a"), s * 0.28, 0.32, 0.435, 0.01);
  addHeadGear(o, add);
  // Handy (in der rechten Hand), Kaffeebecher (linke Hand)
  const phone = RB(0.24, 0.42, 0.05, M("#111"), 0.03); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.36), NEON("#9fd8ff", 0.9)); scr.position.z = 0.03; phone.add(scr); phone.position.set(0, -1.12, 0.18); phone.rotation.x = -1.2; arms[1].add(phone); phone.visible = false;
  const cup = RB(0.18, 0.28, 0.18, M("#f4f2ee"), 0.03); cup.position.set(0, -1.15, 0.12); arms[0].add(cup); cup.visible = !!o.cup;
  const c = { o, root, legs, arms, neck, head, eyes, brows, mouth, teeth, corners, phone, cup, expr: "neutral", talk: 0, sc, props: [] };
  blocks.push(c); return c;
}
function resetPose(c) { c.legs.forEach((l) => l.rotation.set(0, 0, 0)); c.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.06 : 0.06)); c.neck.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.expr = "neutral"; c.talk = 0; c.phone.visible = false; }
function walkPose(c, ph, amt = 1, armAmt = 1) { const a = Math.sin(ph) * 0.65 * amt; c.legs[0].rotation.x = a; c.legs[1].rotation.x = -a; c.arms[0].rotation.x = -a * 0.8 * armAmt; c.arms[1].rotation.x = a * 0.8 * armAmt; c.root.position.y += Math.abs(Math.cos(ph)) * 0.05 * amt * c.sc; }
function faceUpdate(c, t) {
  const blink = ((t * 0.9 + c.o.seed * 0.37) % 4) < 0.12 ? 0.15 : 1; const wide = c.expr === "shock" || c.expr === "fear" ? 1.25 : 1;
  c.eyes.forEach(({ e, p }) => { e.scale.set(1, wide * blink, 1); p.scale.set(c.expr === "shock" ? 0.7 : 1, blink, 1); });
  const ex = c.expr; const ta = c.talk; const sm = ex === "smile" || ex === "laugh";
  c.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = ex === "shock" || ex === "fear" ? 0.29 : sm ? 0.27 : 0.24; b.rotation.z = ex === "fear" || ex === "sad" ? -s * 0.3 : ex === "squint" ? s * 0.25 : 0; });
  const open = ex === "shock" ? 2.6 : ex === "laugh" ? 2.0 + Math.abs(Math.sin(t * 14)) * 1.2 : ex === "fear" ? 1.8 : 1;
  c.mouth.scale.set(sm ? 1.3 : ex === "shock" ? 0.8 : 1, open + ta * 3.2, 1); c.mouth.position.y = -0.2 - ta * 0.05 - (open - 1) * 0.02;
  c.teeth.visible = sm || ta > 0.25; c.teeth.position.y = -0.18;
  c.corners.forEach((k, i) => { const s = i ? 1 : -1; k.visible = sm || ex === "sad" || ex === "smug"; k.position.set(s * 0.2, ex === "sad" ? -0.23 : -0.17, 0.012); k.rotation.z = ex === "sad" ? -s * 0.5 : ex === "smug" ? (s > 0 ? 0.6 : 0) : s * 0.5; if (ex === "smug" && s < 0) k.visible = false; });
}
// Gesten (Arme lokal: x negativ = nach vorne/oben)
const POSE = {
  phoneEar(c, t) { c.arms[1].rotation.set(-2.5, 0, -0.65); c.phone.visible = true; c.phone.rotation.set(0, 0, 0); c.phone.position.set(-0.05, -1.12, 0.12); c.talk = 0.15 + Math.abs(Math.sin(t * 11 + c.o.seed)) * 0.35; c.arms[0].rotation.x += Math.sin(t * 2.2 + c.o.seed) * 0.25 - 0.2; },
  phoneLook(c, t) { c.arms[1].rotation.set(-1.2, 0, -0.35); c.arms[0].rotation.set(-1.1, 0, 0.35); c.phone.visible = true; c.phone.position.set(-0.1, -1.12, 0.12); c.phone.rotation.set(-0.35, 0, 0); c.neck.rotation.x = 0.35; },
  selfie(c, t) { c.arms[1].rotation.set(-2.2, 0.0, -0.35 + Math.sin(t * 1.5) * 0.1); c.phone.visible = true; c.phone.position.set(0, -1.14, 0.1); c.phone.rotation.set(-1.8, Math.PI, 0); c.expr = "smile"; c.arms[0].rotation.set(-0.3, 0, 0.9 + Math.sin(t * 3) * 0.2); c.neck.rotation.z = 0.15; },
  talk(c, t) { const s = c.o.seed; c.talk = 0.12 + Math.abs(Math.sin(t * 12 + s)) * 0.35; c.arms[0].rotation.set(-0.6 - Math.abs(Math.sin(t * 2.6 + s)) * 0.7, 0, 0.3 + Math.sin(t * 3.1 + s) * 0.25); c.arms[1].rotation.set(-0.3 - Math.abs(Math.sin(t * 1.9 + s * 2)) * 0.5, 0, -0.25); c.neck.rotation.y = Math.sin(t * 1.3 + s) * 0.25; },
  laugh(c, t) { c.expr = "laugh"; c.arms[0].rotation.set(-0.5, 0, 0.5); c.arms[1].rotation.set(-1.6, 0, -0.2); c.neck.rotation.x = -0.25 + Math.sin(t * 14) * 0.05; c.root.position.y += Math.abs(Math.sin(t * 14)) * 0.02; },
  wave(c, t) { c.arms[1].rotation.set(-2.9, 0, -0.3 + Math.sin(t * 9) * 0.35); c.expr = "smile"; },
  point(c, t) { c.arms[1].rotation.set(-2.6, 0, -0.15); c.expr = "shock"; c.neck.rotation.x = -0.55; },
  guitar(c, t) { c.arms[0].rotation.set(-1.0, 0, 0.6); c.arms[1].rotation.set(-0.7 + Math.sin(t * 16) * 0.25, 0, -0.5); c.neck.rotation.x = 0.2 + Math.sin(t * 4) * 0.08; c.legs[1].rotation.x = Math.max(0, Math.sin(t * 8)) * -0.2; },
  pockets(c) { c.arms.forEach((a, i) => a.rotation.set(0.25, 0, i ? 0.12 : -0.12)); },
  coffee(c, t) { c.arms[0].rotation.set(-1.4 - Math.max(0, Math.sin(t * 0.9 + c.o.seed)) * 0.6, 0, 0.3); c.cup.visible = true; },
  shield(c, t, u = 1) { for (const [i, a] of c.arms.entries()) { const s = i ? -1 : 1; a.rotation.x = lerp(a.rotation.x, -2.55, u); a.rotation.z = lerp(a.rotation.z, s * 0.55, u); } c.neck.rotation.x = lerp(c.neck.rotation.x, 0.45, u); c.expr = "fear"; c.legs[0].rotation.x = lerp(0, 0.25, u); c.root.rotation.x = lerp(0, 0.12, u); },
};
// Zufälliges, individuelles Aussehen
const SKINS = ["#f6d2b0", "#efc2a0", "#e8b896", "#d9a07a", "#c99772", "#b07a55", "#8d5a3c", "#6e4430", "#4f3022", "#f2c9a0"];
const HAIRS = ["#1a1410", "#3a2214", "#6a3e1e", "#a8642e", "#d8b060", "#e8e0d0", "#9a9a9a", "#c0392b", "#ff6fa8", "#3d8bff", "#7a5cff", "#20201f"];
const STYLES = ["short", "short", "long", "bun", "afro", "curls", "mohawk", "beanie", "pigtails", "bald", "short", "long"];
const TOPC = ["#c0392b", "#2e86c1", "#27ae60", "#8e44ad", "#e67e22", "#16a085", "#f1c40f", "#e84393", "#00a8cc", "#30336b", "#111114", "#f4f2ee", "#ff6b81", "#1e272e", "#6ab04c", "#4b4b6b"];
const PANTC = ["#1f2a44", "#2c3446", "#3a3228", "#111114", "#5a6a7a", "#7a6a4a", "#8a8f98", "#2e4a3a", "#4a2a3a", "#d8d4cc"];
const PRINTS = ["smile", "flame", "bolt", "star", "heart", "ghost", "stripes", "check", "txt:BERLIN", "txt:B", "num:030", "txt:KIEZ", "txt:SPREE", "num:23", "txt:ICH", "txt:LOVE", "floral", null, null];
function randomLook(seed, extra = {}) {
  const r = mulberry32(seed * 131 + 7); const pick = (a) => a[Math.floor(r() * a.length)];
  const top = pick(TOPC), hs = pick(STYLES);
  const o = { seed, skin: pick(SKINS), hair: pick(HAIRS), hairStyle: hs, top, pants: pick(PANTC), shoe: pick(["#1c1c20", "#f4f2ee", "#c0392b", "#2e86c1", "#e8e0d0"]),
    neon: pick(NEONC), print: pick(PRINTS), printCol: pick(["#ffffff", "#ffe14a", "#00e5ff", "#ff2bd6", "#39ff88", "#111111"]), scale: 0.58 + r() * 0.08,
    hatCol: pick(["#c0392b", "#f1c40f", "#2e86c1", "#111", "#f4f2ee", "#8e44ad"]), hatCol2: pick(["#f4f2ee", "#111", "#ffe14a"]) };
  if (o.printCol === top) o.printCol = "#ffffff";
  if (r() > 0.75) o.chain = pick(["#d8c070", "#d0d4da"]);
  if (r() > 0.8) o.glasses = pick([true, "#c0392b", "#d8c070"]);
  if (r() > 0.75) o.headphones = pick(["#111", "#f4f2ee", "#ff2bd6", "#00e5ff"]);
  if (r() > 0.8) o.backpack = pick(["#ff6fa8", "#2e86c1", "#27ae60", "#111", "#f1c40f"]);
  if (r() > 0.85) o.stripes = pick(["#ffffff", "#ffe14a", "#00e5ff"]);
  if (r() > 0.85) o.rips = true;
  if (r() > 0.55) { o.sole = pick(NEONC); o.soleGlow = true; }
  if (r() > 0.85 && hs !== "beanie") o.hat = "cap";
  if (r() > 0.88) o.scarf = pick(["#c0392b", "#f4f2ee", "#8e44ad"]);
  if (r() > 0.85) o.beard = true; else if (r() > 0.9) o.mustache = true;
  if (r() > 0.8) o.coatLen = 0.4 + r() * 0.4;
  if (r() > 0.85) o.bag = pick(["#3a2a1e", "#111", "#7a1f24"]);
  return { ...o, ...extra };
}
// Hund (Klötzchen)
function makeDog(scene, col = "#c8873e") { const g = new THREE.Group(); const m = M(col); const b = RB(0.3, 0.26, 0.62, m, 0.05); b.position.y = 0.36; g.add(b); const h = RB(0.26, 0.24, 0.26, m, 0.05); h.position.set(0, 0.56, 0.36); g.add(h); const sn = RB(0.12, 0.1, 0.12, M("#2a1a10"), 0.02); sn.position.set(0, 0.52, 0.52); g.add(sn);
  const legs = []; for (const [x, z] of [[-0.1, 0.22], [0.1, 0.22], [-0.1, -0.22], [0.1, -0.22]]) { const l = RB(0.08, 0.26, 0.08, m, 0.02); l.geometry.translate(0, -0.13, 0); l.position.set(x, 0.26, z); g.add(l); legs.push(l); }
  const tail = RB(0.06, 0.06, 0.24, m, 0.02); tail.position.set(0, 0.48, -0.38); tail.rotation.x = 0.6; g.add(tail); scene.add(g); return { g, legs, tail }; }
// Fahrrad (Klötzchen)
function makeBike(scene, col) { const g = new THREE.Group(); const fm = M(col, { metalness: 0.5, roughness: 0.4 }); const tm = M("#111");
  const wheels = [-0.55, 0.55].map((z) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 8, 24), tm); w.rotation.y = Math.PI / 2; w.position.set(0, 0.34, z); g.add(w); return w; });
  const f1 = box(0.05, 0.05, 1.0, fm); f1.position.set(0, 0.62, 0); g.add(f1); const f2 = box(0.05, 0.5, 0.05, fm); f2.position.set(0, 0.55, -0.2); g.add(f2); const f3 = box(0.05, 0.6, 0.05, fm); f3.position.set(0, 0.7, 0.48); f3.rotation.x = -0.3; g.add(f3);
  const hb = box(0.6, 0.05, 0.05, fm); hb.position.set(0, 0.98, 0.56); g.add(hb); const seat = box(0.14, 0.05, 0.26, tm); seat.position.set(0, 0.82, -0.22); g.add(seat);
  const lamp = glow("#fff2c0", 0.5); lamp.position.set(0, 0.85, 0.62); g.add(lamp); scene.add(g); return { g, wheels }; }
