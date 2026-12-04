// ---------- Klötzchen-Menschen (klassischer Roblox-Look wie Video 04/10) ----------
// Als Knochen-Hierarchie mit Mixamo-Namen (T-Pose) + starre Quader-Teile → Mixamo-X-Bot-Bewegungen werden retargetet.
import { GLTFLoader } from "./lib/addons/GLTFLoader.js";
import * as SkeletonUtils from "./lib/addons/SkeletonUtils.js";
const gltfL = new GLTFLoader(); const loadG = (f) => new Promise((ok, no) => gltfL.load("assets/models/" + f, ok, undefined, no));
const G_XBOT = await loadG("Xbot.glb");
const BSC = 0.6; // Klötzchen-Einheit → Meter (Figur ≈ 1,8 m)
const bmat = new Map(); function BM(c, o = {}) { const k = c + JSON.stringify(o); if (!bmat.has(k)) bmat.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o })); return bmat.get(k); }
const rbCache = new Map(); function RBG(w, h, d, r) { const k = [w, h, d, r].join(","); if (!rbCache.has(k)) rbCache.set(k, r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)) : new THREE.BoxGeometry(w, h, d)); return rbCache.get(k); }
// Quader an Elternteil: Größe (w,h,d), Mitte (x,y,z)
function blk(par, w, h, d, m, x, y, z, r = 0.05) { const o = new THREE.Mesh(RBG(w, h, d, r), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; }
function bone(name, par, x, y, z) { const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z); if (par) par.add(b); return b; }
// T-Shirt-Prints
const printCache = new Map();
function printTex(kind, base, acc) { const key = kind + base + acc; if (printCache.has(key)) return printCache.get(key);
  const t = canvasTex(256, 160, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); c.fillStyle = acc; c.textAlign = "center"; c.textBaseline = "middle"; const cy = 80;
    const txt = (s, size) => { c.font = `700 ${size}px "Lilita One"`; c.fillText(s, 128, cy + 4); };
    if (kind === "heart") { c.beginPath(); c.moveTo(128, 135); c.bezierCurveTo(60, 90, 85, 25, 128, 60); c.bezierCurveTo(171, 25, 196, 90, 128, 135); c.fill(); }
    else if (kind === "star") { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 54, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(128 + Math.cos(a) * r, cy + Math.sin(a) * r); } c.fill(); }
    else if (kind === "bolt") { c.beginPath(); c.moveTo(145, 18); c.lineTo(95, 88); c.lineTo(125, 88); c.lineTo(108, 145); c.lineTo(165, 70); c.lineTo(135, 70); c.closePath(); c.fill(); }
    else if (kind === "smile") { c.beginPath(); c.arc(128, cy, 50, 0, 7); c.fill(); c.fillStyle = base; c.fillRect(106, 56, 12, 18); c.fillRect(138, 56, 12, 18); c.strokeStyle = base; c.lineWidth = 8; c.beginPath(); c.arc(128, cy + 4, 26, 0.3, Math.PI - 0.3); c.stroke(); }
    else if (kind === "stripes") { for (let y = 0; y < h; y += 36) c.fillRect(0, y, w, 16); }
    else if (kind === "flower") { const r = mulberry32(3); for (let i = 0; i < 9; i++) { const x = 20 + r() * 216, y = 20 + r() * 120; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.26) * 9, y + Math.sin(k * 1.26) * 9, 7, 0, 7); c.fill(); } c.fillStyle = "#ffe26a"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.fillStyle = acc; } }
    else if (kind.startsWith("txt:")) { const s = kind.slice(4); txt(s, s.length > 6 ? 40 : s.length > 3 ? 62 : 90); } });
  printCache.set(key, t); return t; }
// ---------- Bauplan (T-Pose, Blick +Z, Füße auf y = 0) ----------
function buildBlock(o) {
  const skin = BM(o.skin, { roughness: 0.5 }), top = BM(o.top, { roughness: 0.7 }), pants = BM(o.pants, { roughness: 0.8 }), shoe = BM(o.shoe || "#1c1c20", { roughness: 0.45 }), hairM = BM(o.hair, { roughness: 0.75 });
  const sleeve = o.sleeve === false ? skin : top, W = o.w || 1, fem = !!o.fem; const LL = 1.22, TT = 1.1; // längere Beine + Rumpf (größere Figuren)
  const root = new THREE.Group(); root.name = "block"; root.scale.setScalar(BSC);
  const B = {}; B.Hips = bone("Hips", root, 0, 0.14 + 0.88 * LL, 0); B.Spine = bone("Spine", B.Hips, 0, 0.12, 0); B.Spine1 = bone("Spine1", B.Spine, 0, 0.2 * TT, 0); B.Spine2 = bone("Spine2", B.Spine1, 0, 0.2 * TT, 0);
  B.Neck = bone("Neck", B.Spine2, 0, 0.58 + 0.66 * (TT - 1), 0); B.Head = bone("Head", B.Neck, 0, 0.02, 0);
  for (const [S, s] of [["Left", 1], ["Right", -1]]) {
    B[S + "Shoulder"] = bone(S + "Shoulder", B.Spine2, s * 0.3, 0.46 + 0.66 * (TT - 1), 0); B[S + "Arm"] = bone(S + "Arm", B[S + "Shoulder"], s * 0.47 * W, 0, 0);
    B[S + "ForeArm"] = bone(S + "ForeArm", B[S + "Arm"], s * 0.47, 0, 0); B[S + "Hand"] = bone(S + "Hand", B[S + "ForeArm"], s * 0.4, 0, 0);
    B[S + "HandMiddle1"] = bone(S + "HandMiddle1", B[S + "Hand"], s * 0.2, 0, 0); B[S + "HandIndex1"] = bone(S + "HandIndex1", B[S + "Hand"], s * 0.19, 0, 0.12); B[S + "HandPinky1"] = bone(S + "HandPinky1", B[S + "Hand"], s * 0.18, 0, -0.12);
    B[S + "UpLeg"] = bone(S + "UpLeg", B.Hips, s * 0.26 * W, -0.02, 0); B[S + "Leg"] = bone(S + "Leg", B[S + "UpLeg"], 0, -0.46 * LL, 0);
    B[S + "Foot"] = bone(S + "Foot", B[S + "Leg"], 0, -0.42 * LL, 0); B[S + "ToeBase"] = bone(S + "ToeBase", B[S + "Foot"], 0, -0.08, 0.25);
  }
  const TW = 1.04 * W;
  // Rumpf
  blk(B.Hips, TW * 0.98, 0.26, 0.54, pants, 0, 0.04, 0, 0.05);
  blk(B.Spine, TW, 0.44 + 0.4 * (TT - 1), 0.56, top, 0, 0.17 + 0.2 * (TT - 1), 0, 0.06);
  const ut = blk(B.Spine2, TW, 0.66 * TT, 0.56, top, 0, 0.27 + 0.33 * (TT - 1), 0, 0.08);
  if (o.belly) blk(B.Spine, TW * 0.9, 0.36, 0.14, top, 0, 0.14, 0.3, 0.06);
  if (o.print) { const pt = printTex(o.print, o.top, o.printCol || "#ffffff"); const p = new THREE.Mesh(new THREE.PlaneGeometry(TW * 0.86, 0.54), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.7 })); p.position.set(0, 0.22, 0.282); B.Spine2.add(p); }
  if (o.hood) { blk(B.Spine2, TW * 0.82, 0.2, 0.36, BM(o.top2 || o.top, { roughness: 0.7 }), 0, 0.56, -0.2, 0.08); blk(B.Spine, TW * 0.6, 0.22, 0.08, BM(o.top2 || o.top, { roughness: 0.7 }), 0, 0.1, 0.3, 0.04);
    for (const s of [-1, 1]) blk(B.Spine2, 0.035, 0.3, 0.03, BM("#f4f2ee"), s * 0.12, 0.38, 0.29, 0.01); }
  if (o.jacket) for (const s of [-1, 1]) { blk(B.Spine2, TW * 0.3, 0.68, 0.06, BM(o.jacket, { roughness: 0.5 }), s * TW * 0.36, 0.27, 0.29, 0.02); blk(B.Spine, TW * 0.3, 0.46, 0.06, BM(o.jacket, { roughness: 0.5 }), s * TW * 0.36, 0.17, 0.29, 0.02); }
  if (o.chain) { const gm = BM(o.chain, { metalness: 1, roughness: 0.22 }); for (let i = 0; i <= 8; i++) { const u = i / 8; const l = blk(B.Spine2, 0.07, 0.045, 0.03, gm, (u - 0.5) * 0.46, 0.56 - Math.sin(u * Math.PI) * 0.3, 0.29, 0.01); l.rotation.z = (u - 0.5) * 1.6; } }
  if (o.skirt) blk(B.Hips, TW * 1.08, 0.46 * LL * (o.skirtLen || 1), 0.64, BM(o.skirt, { roughness: 0.75 }), 0, -0.12 * LL - 0.12 * ((o.skirtLen || 1) - 1), 0, 0.06);
  if (o.belt) { blk(B.Hips, TW + 0.02, 0.08, 0.57, BM("#1c1410"), 0, 0.13, 0, 0.02); blk(B.Hips, 0.12, 0.09, 0.02, BM("#d8c070", { metalness: 1, roughness: 0.3 }), 0, 0.13, 0.29, 0.01); }
  if (o.backpack) { blk(B.Spine2, 0.72, 0.74, 0.3, BM(o.backpack), 0, 0.2, -0.43, 0.08); }
  // Arme (T-Pose entlang ±x) + Hände
  for (const [S, s] of [["Left", 1], ["Right", -1]]) {
    blk(B[S + "Arm"], 0.53, 0.44, 0.46, sleeve, s * 0.2, 0, 0, 0.05);
    blk(B[S + "ForeArm"], 0.43, 0.42, 0.44, o.longSleeve ? top : sleeve === top && !o.short ? top : skin, s * 0.19, 0, 0, 0.05);
    if (o.short && o.sleeve !== false) blk(B[S + "Arm"], 0.3, 0.46, 0.48, top, s * 0.1, 0, 0, 0.05);
    blk(B[S + "Hand"], 0.24, 0.4, 0.42, skin, s * 0.1, 0, 0, 0.05);
    if (o.bracelet && S === "Right") blk(B[S + "ForeArm"], 0.08, 0.46, 0.48, BM("#e8c25a", { metalness: 0.9, roughness: 0.25 }), s * 0.36, 0, 0, 0.02);
    if (o.watch && S === "Left") blk(B[S + "ForeArm"], 0.1, 0.46, 0.48, BM("#1b1b1f", { roughness: 0.3 }), s * 0.34, 0, 0, 0.02);
    // Beine + Schuhe
    blk(B[S + "UpLeg"], 0.47, 0.54 * LL, 0.5, pants, 0, -0.2 * LL, 0, 0.05);
    blk(B[S + "Leg"], 0.45, 0.46 * LL, 0.48, o.shorts || o.bareLegs ? skin : pants, 0, -0.2 * LL, 0, 0.05);
    if (o.shorts) blk(B[S + "Leg"], 0.47, 0.12, 0.5, pants, 0, 0.02, 0, 0.03);
    if (o.boots) blk(B[S + "Leg"], 0.48, 0.3 * LL, 0.51, shoe, 0, -0.27 * LL, 0, 0.04);
    if (o.stripes) blk(B[S + "UpLeg"], 0.03, 0.54 * LL, 0.12, BM(o.stripes), s * 0.245, -0.2 * LL, 0, 0.01);
    blk(B[S + "Foot"], 0.5, 0.2, 0.62, shoe, 0, -0.03, 0.06, 0.06);
    if (o.sole) blk(B[S + "Foot"], 0.52, 0.06, 0.64, BM(o.sole), 0, -0.12, 0.06, 0.02);
  }
  // Kopf (Würfel) + Gesicht
  const HS = o.headS || 1; const hc = new THREE.Group(); hc.name = "headC"; hc.position.set(0, 0.42 * HS, 0); hc.scale.setScalar(HS); B.Head.add(hc);
  blk(hc, 0.86 * (o.faceW || 1), 0.86, 0.86, skin, 0, 0, 0, 0.1);
  const F = new THREE.Group(); F.name = "face"; F.position.set(0, 0, 0.43); hc.add(F);
  const eyeW = BM("#ffffff", { roughness: 0.3 }), pupM = BM(o.eyes || "#0b0b0e", { roughness: 0.2 }), mouthM = BM("#2a0c10", { roughness: 0.6 }), browM = BM(o.brow || o.hair, { roughness: 0.8 });
  for (const [k, s] of [["L", 1], ["R", -1]]) {
    const eg = new THREE.Group(); eg.name = "eye" + k; eg.position.set(s * 0.18, 0.06, 0.01); F.add(eg);
    blk(eg, 0.2, 0.24, 0.04, eyeW, 0, 0, 0, 0.02).name = "eyeW" + k;
    const pg = new THREE.Group(); pg.name = "iris" + k; pg.position.set(0, -0.01, 0.025); eg.add(pg); blk(pg, 0.1, 0.13, 0.03, pupM, 0, 0, 0, 0.015); blk(pg, 0.035, 0.035, 0.01, BM("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.5 }), 0.02, 0.03, 0.017, 0.004);
    const lid = blk(eg, 0.22, 0.02, 0.05, skin, 0, 0.13, 0.005, 0.005); lid.name = "lid" + k;
    const mk = new THREE.Object3D(); mk.name = "Bip01_" + k + "Eye"; mk.position.set(0, 0, 0.03); eg.add(mk);
    if (fem) for (let i = 0; i < 2; i++) { const l = blk(eg, 0.06, 0.03, 0.03, BM("#111"), s * (0.09 + i * 0.03), 0.12 - i * 0.03, 0.02, 0.005); l.name = "lash"; l.rotation.z = s * (0.6 + i * 0.3); }
    const br = new THREE.Group(); br.name = "brow" + k; br.position.set(s * 0.18, 0.24, 0.02); F.add(br); blk(br, 0.24, o.browH || 0.06, 0.04, browM, 0, 0, 0, 0.01);
  }
  const mg = new THREE.Group(); mg.name = "mouth"; mg.position.set(0, -0.2, 0.012); F.add(mg);
  blk(mg, 0.3, 0.06, 0.03, fem ? BM(o.lip || "#5a1022", { roughness: 0.5 }) : mouthM, 0, 0, 0, 0.01).name = "mIn";
  blk(mg, 0.2, 0.05, 0.02, BM("#d94a5a"), 0, -0.02, 0.008, 0.008).name = "mTongue";
  blk(mg, 0.26, 0.04, 0.02, BM("#f4f1ea", { roughness: 0.4 }), 0, 0.02, 0.018, 0.005).name = "mTeeth";
  for (const [k, s] of [["mCL", 1], ["mCR", -1]]) { const c = blk(mg, 0.07, 0.06, 0.03, fem ? BM(o.lip || "#5a1022") : mouthM, s * 0.17, 0.03, 0, 0.01); c.name = k; }
  const ul = new THREE.Object3D(); ul.name = "Bip01_MUpperLip"; ul.position.set(0, 0.05, 0.03); mg.add(ul);
  if (o.cheeks) for (const s of [-1, 1]) blk(F, 0.13, 0.07, 0.02, BM("#f08a8a"), s * 0.28, -0.12, 0.005, 0.01);
  if (o.freckles) for (let i = 0; i < 6; i++) blk(F, 0.025, 0.025, 0.01, BM("#a8643a"), (i % 3 - 1) * 0.06 + (i < 3 ? -0.22 : 0.22), -0.07 - Math.floor(i / 3) * 0.0, 0.005, 0.004);
  // Haare / Kopfbedeckung (Koordinaten relativ zur Kopfmitte, Kopf = 0.86)
  const hg = new THREE.Group(); hg.name = "hairG"; hc.add(hg);
  const add = (w, h, d, m, x, y, z, r = 0.04) => blk(hg, w, h, d, m, x, y - 0.44, z, r);
  const hs = o.hairStyle || "short";
  if (hs === "short") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.5, 0.2, hairM, 0, 0.66, -0.37); }
  if (hs === "quiff") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.5, 0.2, hairM, 0, 0.66, -0.37); add(0.7, 0.2, 0.36, hairM, 0.05, 1.08, 0.2, 0.06).name = "quiffTop"; for (const s of [-1, 1]) add(0.06, 0.3, 0.5, hairM, s * 0.45, 0.62, -0.1); }
  if (hs === "pigtails") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.6, 0.2, hairM, 0, 0.62, -0.37); for (const s of [-1, 1]) { add(0.12, 0.12, 0.12, BM(o.tie || "#ff4fa0"), s * 0.5, 0.72, -0.1); add(0.22, 0.55, 0.22, hairM, s * 0.58, 0.42, -0.1); } }
  if (hs === "bun") { add(0.92, 0.2, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.4, 0.2, hairM, 0, 0.7, -0.37); add(0.42, 0.32, 0.42, hairM, 0, 1.12, -0.12); }
  if (hs === "long") { add(0.94, 0.22, 0.94, hairM, 0, 0.92, -0.01); add(0.96, 1.15, 0.24, hairM, 0, 0.35, -0.38); for (const s of [-1, 1]) add(0.1, 0.95, 0.5, hairM, s * 0.48, 0.42, -0.14); add(0.9, 0.14, 0.12, hairM, 0, 0.82, 0.42, 0.03); }
  if (hs === "pony") { add(0.94, 0.22, 0.94, hairM, 0, 0.92, -0.01); add(0.92, 0.45, 0.2, hairM, 0, 0.68, -0.37); add(0.14, 0.14, 0.14, BM(o.tie || "#ff4fa0"), 0, 0.86, -0.5); add(0.26, 0.7, 0.24, hairM, 0, 0.45, -0.58); for (const s of [-1, 1]) add(0.1, 0.5, 0.3, hairM, s * 0.48, 0.66, -0.2); }
  if (hs === "bob") { add(0.96, 0.24, 0.96, hairM, 0, 0.92, -0.01); add(0.98, 0.62, 0.26, hairM, 0, 0.6, -0.38); for (const s of [-1, 1]) add(0.12, 0.62, 0.7, hairM, s * 0.49, 0.6, -0.06); add(0.6, 0.14, 0.1, hairM, -0.12, 0.84, 0.44, 0.03); }
  if (hs === "afro") { add(1.24, 0.62, 1.16, hairM, 0, 0.98, -0.08, 0.2); for (const s of [-1, 1]) add(0.2, 0.55, 0.8, hairM, s * 0.55, 0.62, -0.12, 0.08); }
  if (hs === "puffs") { add(0.92, 0.2, 0.92, hairM, 0, 0.92, -0.01); for (const s of [-1, 1]) add(0.46, 0.46, 0.46, hairM, s * 0.48, 1.05, -0.05, 0.16); }
  if (hs === "curls") { add(0.94, 0.2, 0.94, hairM, 0, 0.92, 0); add(0.94, 0.6, 0.2, hairM, 0, 0.62, -0.37); const r = mulberry32((o.seed || 1) + 7); for (let i = 0; i < 16; i++) { const a = r() * 6.28, rr = 0.25 + r() * 0.22; add(0.2, 0.2, 0.2, hairM, Math.cos(a) * rr, 1.02 + r() * 0.08, Math.sin(a) * rr - 0.05, 0.06); } }
  if (hs === "side") { add(0.94, 0.22, 0.94, hairM, 0, 0.92, -0.01); add(0.96, 0.85, 0.24, hairM, 0, 0.5, -0.38); add(0.14, 0.95, 0.5, hairM, 0.49, 0.42, -0.1); add(0.12, 0.45, 0.5, hairM, -0.48, 0.7, -0.14); add(0.7, 0.16, 0.12, hairM, 0.1, 0.84, 0.43, 0.03); }
  if (o.beanie) { add(0.96, 0.34, 0.96, BM(o.beanie), 0, 0.96, 0, 0.08); add(0.98, 0.12, 0.98, BM(o.beanie2 || "#f4f2ee"), 0, 0.8, 0, 0.04); }
  if (o.cap) { add(0.94, 0.24, 0.94, BM(o.cap), 0, 0.96, 0); add(0.7, 0.06, 0.4, BM(o.cap), 0, 0.87, 0.55); }
  if (o.headphones) { const hm = BM(o.headphones, { roughness: 0.4 }); add(1.0, 0.07, 0.14, hm, 0, 0.98, 0, 0.03); for (const s of [-1, 1]) add(0.12, 0.3, 0.3, hm, s * 0.5, 0.48, 0, 0.05); }
  if (o.bow) { for (const s of [-1, 1]) add(0.16, 0.14, 0.06, BM(o.bow), s * 0.1 + 0.25, 1.02, 0.25, 0.03); add(0.07, 0.08, 0.07, BM(o.bow), 0.25, 1.02, 0.25, 0.02); }
  if (o.glasses) { const gm = BM(o.glasses === true ? "#141414" : o.glasses, { roughness: 0.3 }); for (const s of [-1, 1]) { add(0.3, 0.035, 0.03, gm, s * 0.18, 0.66, 0.46, 0.005); add(0.3, 0.035, 0.03, gm, s * 0.18, 0.34, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.33, 0.5, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.03, 0.5, 0.46, 0.005); } }
  if (o.earrings) for (const s of [-1, 1]) add(0.06, 0.12, 0.06, BM(o.earrings, { metalness: 0.9, roughness: 0.2 }), s * 0.46, 0.3, 0.05, 0.02);
  root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { scene: root, animations: [], spec: o };
}
// ---------- Besetzung ----------
const HERO_SPEC = { seed: 1, skin: "#efc2a0", hair: "#3a2214", hairStyle: "quiff", top: "#2e86c1", top2: "#24689a", hood: true, longSleeve: true, print: "bolt", printCol: "#ffe14a", pants: "#1f2a44", shoe: "#f4f2ee", sole: "#c0392b", watch: true };
const WSPECS = [
  { skin: "#f6d2b0", hair: "#c0392b", hairStyle: "long", top: "#ff6b81", print: "heart", pants: "#2c3446", shoe: "#f4f2ee", cheeks: true, earrings: "#f0c75a", short: true },
  { skin: "#6e4430", hair: "#1a1410", hairStyle: "afro", top: "#f1c40f", print: "star", printCol: "#111111", pants: "#111114", shoe: "#f4f2ee", bracelet: true, short: true, lip: "#7a1838" },
  { skin: "#f6d2b0", hair: "#d8b060", hairStyle: "pony", tie: "#3d8bff", top: "#f4f2ee", print: "txt:LOVE", printCol: "#ff4fa0", pants: "#5a6a7a", shoe: "#ff6fa8", longSleeve: true, cheeks: true },
  { skin: "#d9a07a", hair: "#1a1410", hairStyle: "bob", top: "#8e44ad", pants: "#d8d4cc", shoe: "#1c1c20", glasses: true, longSleeve: true, lip: "#7a1040" },
  { skin: "#c99772", hair: "#20201f", hairStyle: "bun", top: "#16a085", pants: "#1f2a44", skirt: "#1f2a44", bareLegs: true, shoe: "#e8e0d0", earrings: "#f0c75a", short: true },
  { skin: "#efc2a0", hair: "#6a3e1e", hairStyle: "curls", top: "#e67e22", print: "smile", pants: "#2c3446", shoe: "#f4f2ee", w: 1.12, belly: true, freckles: true, short: true },
  { skin: "#4f3022", hair: "#0d0b0a", hairStyle: "puffs", top: "#e84393", top2: "#f4f2ee", hood: true, longSleeve: true, pants: "#f4f2ee", shoe: "#e84393", lip: "#6a1030" },
  { skin: "#f6d2b0", hair: "#e8e0d0", hairStyle: "bob", top: "#1e272e", jacket: "#111114", pants: "#111114", shoe: "#1c1c20", boots: true, longSleeve: true, cap: "#c0392b", lip: "#a01828" },
  { skin: "#e8b896", hair: "#3a2214", hairStyle: "pigtails", tie: "#f1c40f", top: "#6ab04c", print: "flower", printCol: "#ffffff", pants: "#3a3228", shorts: true, shoe: "#f4f2ee", cheeks: true, short: true },
  { skin: "#8d5a3c", hair: "#1a1410", hairStyle: "curls", top: "#c0392b", pants: "#22283a", skirt: "#f1c40f", bareLegs: true, shoe: "#f4f2ee", earrings: "#f0c75a", short: true, seed: 9 },
  { skin: "#f2c9a0", hair: "#ff6fa8", hairStyle: "side", top: "#00a8cc", print: "stripes", printCol: "#f4f2ee", pants: "#f4f2ee", shoe: "#00a8cc", glasses: "#c0392b", longSleeve: true, headphones: "#f4f2ee" },
  { skin: "#e8b896", hair: "#0d0b0a", hairStyle: "long", top: "#fde047", jacket: "#1e272e", pants: "#1e272e", shoe: "#1c1c20", boots: true, longSleeve: true, earrings: "#d0d4da", bow: "#c0392b" },
  { skin: "#6e4430", hair: "#3d8bff", hairStyle: "bun", top: "#3a7be0", print: "txt:QUEEN", printCol: "#ffe14a", pants: "#e9e4dc", shoe: "#f1c40f", bracelet: true, w: 1.1, belly: true, short: true, chain: "#d8c070" },
];
WSPECS.forEach((s, i) => { s.fem = true; s.seed ??= i + 2; });
const G_HERO = buildBlock(HERO_SPEC); const G_WOMEN = WSPECS.map(buildBlock);
// Tag 3: zwei „Männer“ – in Wahrheit verkleidete Frauen (lange Haare unter Perücke + Cap, Bart angeklebt)
const FSPECS = [
  { fem: true, seed: 31, skin: "#efc2a0", hair: "#d8b060", hairStyle: "long", lip: "#2a0c10", top: "#5a6470", print: "txt:GYM", printCol: "#f4f2ee", pants: "#2c3446", shoe: "#1c1c20", w: 1.1, brow: "#3a2214" },
  { fem: true, seed: 32, skin: "#c99772", hair: "#7a2a1a", hairStyle: "side", lip: "#2a0c10", top: "#3f7a3a", jacket: "#2f5a2c", longSleeve: true, pants: "#c8b89a", shoe: "#5b3a24", boots: true, w: 1.08, brow: "#1a1410" },
];
const G_FAKE = FSPECS.map(buildBlock);
// ---------- Retargeting X-Bot → Klötzchen (Welt-Rotations-Delta, beide in T-Pose) ----------
const bname = (n) => n.replace(/^mixamorig:?/, "");
function bonesOf(root) { const out = []; root.traverse((o) => { if (o.isBone) out.push(o); }); return out; }
const worldQ = (o) => o.getWorldQuaternion(new THREE.Quaternion());
function bake(src, clip, dstScene, fps = 30) {
  const sr = SkeletonUtils.clone(src.scene), dst = dstScene.clone(true); sr.updateMatrixWorld(true); dst.updateMatrixWorld(true);
  const sB = {}; for (const b of bonesOf(sr)) sB[bname(b.name)] = b; const dB = bonesOf(dst);
  const sT = {}, dT = new Map(), dLocalT = new Map(); for (const k in sB) sT[k] = worldQ(sB[k]); for (const b of dB) { dT.set(b, worldQ(b)); dLocalT.set(b, b.quaternion.clone()); }
  const rootParentQ = new Map(); for (const b of dB) if (!b.parent.isBone) rootParentQ.set(b, worldQ(b.parent));
  const n = Math.max(2, Math.round(clip.duration * fps) + 1); const times = new Float32Array(n); const vals = new Map(dB.map((b) => [b, new Float32Array(n * 4)]));
  const mixer = new THREE.AnimationMixer(sr); const act = mixer.clipAction(clip); act.play();
  const Wm = new Map(), inv = new THREE.Quaternion(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const t = Math.min(clip.duration, i / fps); times[i] = t; mixer.setTime(t); sr.updateMatrixWorld(true);
    for (const b of dB) { const k = bname(b.name), s = sB[k]; const pw = b.parent.isBone ? Wm.get(b.parent) : rootParentQ.get(b); let w;
      if (s) { w = worldQ(s).multiply(inv.copy(sT[k]).invert()).multiply(dT.get(b)); } else w = pw.clone().multiply(dLocalT.get(b));
      Wm.set(b, w); q.copy(pw).invert().multiply(w); vals.get(b).set([q.x, q.y, q.z, q.w], i * 4); } }
  const tracks = dB.map((b) => new THREE.QuaternionKeyframeTrack(b.name + ".quaternion", times, vals.get(b)));
  return new THREE.AnimationClip(clip.name.toLowerCase(), clip.duration, tracks);
}
const CLIPS_USED = ["run", "walk", "idle", "headshake", "sad_pose", "agree"];
function bakeAll(dstScene) { const out = {}; for (const c of G_XBOT.animations) if (CLIPS_USED.includes(c.name.toLowerCase())) out[c.name.toLowerCase()] = bake(G_XBOT, c, dstScene); return out; }
const CL_FS = G_FAKE.map((g) => bakeAll(g.scene)); const CL_H = bakeAll(G_HERO.scene); const CL_WS = G_WOMEN.map((g) => bakeAll(g.scene)); const CL_W = CL_WS[0];
// ---------- Akteur: pose(a, zeitA, b, zeitB, mix) + Klötzchen-Mimik ----------
function actor(src, clips, scale = 1) {
  const root = src.scene.clone(true); root.scale.multiplyScalar(scale); root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  const holder = new THREE.Group(); holder.add(root); const mixer = new THREE.AnimationMixer(root); const acts = {};
  for (const k in clips) { const a = mixer.clipAction(clips[k]); a.play(); a.setEffectiveWeight(0); acts[k] = a; }
  const bones = {}; root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
  const N = (n) => root.getObjectByName(n); const F = {}; for (const n of ["eyeL", "eyeR", "irisL", "irisR", "lidL", "lidR", "browL", "browR", "mIn", "mTongue", "mTeeth", "mCL", "mCR"]) F[n] = N(n);
  const base = {}; for (const k in F) base[k] = { p: F[k].position.clone(), s: F[k].scale.clone(), r: F[k].rotation.clone() };
  const a = { g: holder, root, mixer, acts, bones, morph: [], spec: src.spec, x: { brow: 0, wide: 0, look: [0, 0], sad: 0 },
    pose(A, ta, B2, tb, m = 0) { for (const k in acts) acts[k].setEffectiveWeight(0); const X = acts[A]; X.setEffectiveWeight(1 - m); X.time = ta % X.getClip().duration; if (B2 && m > 0) { const Y = acts[B2]; Y.setEffectiveWeight(m); Y.time = tb % Y.getClip().duration; } mixer.update(0); root.updateMatrixWorld(true); },
    // open 0..1.2 (Sprechen/Schreien), smile −1..1 (negativ = traurig), blink 0..1; a.x: brow (+ überrascht, − wütend), wide (Schock), look [x,y], sad
    face(open = 0, smile = 0, blink = 0) { const x = a.x; for (const k in F) { F[k].position.copy(base[k].p); F[k].scale.copy(base[k].s); F[k].rotation.copy(base[k].r); }
      const sm = clamp(smile, -1, 1), op = clamp(open, 0, 1.3), wd = clamp(x.wide), sad = Math.max(clamp(x.sad), -Math.min(0, sm)), hap = Math.max(0, sm);
      for (const [k, s] of [["L", 1], ["R", -1]]) { const bl = clamp(blink + (hap > 0.75 ? (hap - 0.75) * 1.6 : 0) - wd);
        F["eye" + k].scale.set(1 + wd * 0.12, (1 + wd * 0.28) * (1 - bl * 0.85), 1); F["lid" + k].position.y = base["lid" + k].p.y - bl * 0.1; F["lid" + k].scale.y = 1 + bl * 6;
        F["iris" + k].position.x = base["iris" + k].p.x + x.look[0] * 0.04; F["iris" + k].position.y = base["iris" + k].p.y + x.look[1] * 0.04; F["iris" + k].scale.setScalar(wd > 0.5 ? 0.72 : 1);
        const br = F["brow" + k]; br.position.y = base["brow" + k].p.y + wd * 0.06 + Math.max(0, x.brow) * 0.06 + hap * 0.02 + sad * 0.02 + Math.min(0, x.brow) * 0.02;
        br.rotation.z = s * (Math.min(0, x.brow) * -0.35) - s * sad * 0.32; }
      // Mund
      const w = 1 + hap * 0.3 - wd * 0.15; const oy = op * 3.0 + (wd > 0.5 ? 1.6 : 0);
      F.mIn.scale.set(w, 1 + oy, 1); F.mIn.position.y = -oy * 0.025; F.mTongue.visible = op > 0.35; F.mTongue.position.y = -oy * 0.045; F.mTongue.scale.x = w;
      F.mTeeth.visible = hap > 0.35 || op > 0.25; F.mTeeth.position.y = 0.02; F.mTeeth.scale.x = w;
      for (const [k, s] of [["mCL", 1], ["mCR", -1]]) { const c = F[k]; c.visible = hap > 0.2 || sad > 0.2; c.position.x = s * (0.17 * w); c.position.y = hap > 0.2 ? 0.03 : -0.03; c.rotation.z = hap > 0.2 ? s * 0.5 : -s * 0.5; } } };
  return a;
}
