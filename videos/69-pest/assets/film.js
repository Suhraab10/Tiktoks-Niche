// ===== Video 12: 2D-Storytime-Engine (Canvas 2D, handgezeichneter Look) =====
// Alles deterministisch aus der Zeit t. „Linien-Boiling“: Konturen zittern mit 12 fps wie gezeichnet.
import { T, TALK, MOUTH } from "./timing.js";
const W = 1080, H = 1920;
const cv = document.getElementById("film-canvas");
const main = cv.getContext("2d");
const buf = document.createElement("canvas"); buf.width = W; buf.height = H;
let ctx = buf.getContext("2d");
const OUT = "#3b1d16";
let BOIL = 0, SID = 0, TNOW = 0;
const hash = (a, b = 0, c = 0) => { let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x632be5ab, 0xc2b2ae35) ^ Math.imul((c | 0) + 0x27d4eb2f, 0x165667b1); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const sm = (x) => x * x * (3 - 2 * x);
const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i; return (hash(i, s, 7) * (1 - sm(f)) + hash(i + 1, s, 7) * sm(f)) * 2 - 1; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const eio = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
const eout = (u) => 1 - Math.pow(1 - u, 3);
const back = (u) => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const curScale = () => { const m = ctx.getTransform(); return Math.hypot(m.a, m.b) || 1; };

// Punkte → zitternde, unterteilte Punkte (Amplitude in Bildschirm-Pixeln)
function wob(pts, closed, amp) {
  const sc = curScale(), a = amp / sc, id = SID++, out = [], n = pts.length, segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p = pts[i], q = pts[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]) * sc;
    const k = Math.max(1, Math.min(14, Math.round(len / 55)));
    for (let j = 0; j < k; j++) {
      const u = j / k, r = i * 16 + j;
      out.push([p[0] + (q[0] - p[0]) * u + (hash(id, r, BOIL) - 0.5) * 2 * a, p[1] + (q[1] - p[1]) * u + (hash(id + 911, r, BOIL) - 0.5) * 2 * a]);
    }
  }
  if (!closed) { const p = pts[n - 1]; out.push([p[0] + (hash(id, 999, BOIL) - 0.5) * a, p[1] + (hash(id, 998, BOIL) - 0.5) * a]); }
  return out;
}
function pathOf(p, closed) {
  const P = new Path2D(), n = p.length;
  if (n < 2) return P;
  if (closed) {
    const m = (i) => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2];
    let s = m(0); P.moveTo(s[0], s[1]);
    for (let i = 1; i <= n; i++) { const c = p[i % n], e = m(i); P.quadraticCurveTo(c[0], c[1], e[0], e[1]); }
    P.closePath();
  } else {
    P.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < n - 1; i++) { const e = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; P.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); }
    P.lineTo(p[n - 1][0], p[n - 1][1]);
  }
  return P;
}
// Grundform: Füllung + dicke, leicht unregelmäßige Kontur
function shape(pts, fill, o = {}) {
  const closed = o.closed !== false, sc = curScale();
  const p = wob(pts, closed, o.wob ?? 1.6), P = pathOf(p, closed);
  if (o.alpha !== undefined) { ctx.save(); ctx.globalAlpha *= o.alpha; }
  if (fill && closed) { ctx.fillStyle = fill; ctx.fill(P); }
  if (o.inner) { ctx.save(); ctx.clip(P); o.inner(); ctx.restore(); }
  if (o.lw !== 0) {
    ctx.strokeStyle = o.stroke || OUT; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.lineWidth = (o.lw ?? 6) * (0.9 + 0.2 * hash(SID, 5, BOIL)) / sc; ctx.stroke(P);
  }
  if (o.alpha !== undefined) ctx.restore();
  return P;
}
const line = (pts, o = {}) => shape(pts, null, { ...o, closed: false });
const ellPts = (cx, cy, rx, ry, rot = 0, n = 22) => { const c = Math.cos(rot), s = Math.sin(rot), r = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; r.push([cx + x * c - y * s, cy + x * s + y * c]); } return r; };
const ell = (cx, cy, rx, ry, fill, o = {}) => shape(ellPts(cx, cy, rx, ry, o.rot || 0, o.n || 22), fill, o);
const rect = (x, y, w, h, fill, o = {}) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o);
function rrect(x, y, w, h, r, fill, o = {}) {
  const p = [], k = 4;
  const corner = (cx, cy, a0) => { for (let i = 0; i <= k; i++) { const a = a0 + (i / k) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
  return shape(p, fill, o);
}
// Flache Fläche ohne Kontur (Schatten, Lichtflecken)
function flat(pts, fill, alpha = 1) { const P = pathOf(wob(pts, true, 1.2), true); ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = fill; ctx.fill(P); ctx.restore(); }
const flatEll = (cx, cy, rx, ry, fill, alpha = 1) => flat(ellPts(cx, cy, rx, ry), fill, alpha);
// „Schlauch“ entlang einer Polylinie (Arme, Beine) mit runden Enden
function tubePts(pts, w0, w1 = w0) {
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = lerp(w0, w1, i / (n - 1)) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  const cap = (c, p, q, w, rev) => { const out = [], a0 = Math.atan2(p[1] - c[1], p[0] - c[0]); for (let i = 1; i < 6; i++) { const a = a0 + (rev ? -1 : 1) * (i / 6) * Math.PI; out.push([c[0] + Math.cos(a) * w, c[1] + Math.sin(a) * w]); } return out; };
  const e = pts[n - 1], s = pts[0];
  return [...L, ...cap(e, L[n - 1], R[n - 1], w1 / 2, true), ...R.reverse(), ...cap(s, R[R.length - 1], L[0], w0 / 2, true)];
}
const tube = (pts, w0, w1, fill, o = {}) => shape(tubePts(pts, w0, w1), fill, o);
function text(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  ctx.font = `${o.weight || ""} ${size}px ${o.font || "PatrickHand"}`; ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
  if (o.stroke) { ctx.lineWidth = o.sw || size * 0.16; ctx.strokeStyle = o.stroke; ctx.lineJoin = "round"; ctx.strokeText(str, 0, 0); }
  ctx.fillStyle = o.fill || OUT; ctx.fillText(str, 0, 0); ctx.restore();
}
// ===== Kamera =====
const cam = { x: 0, y: 0, z: 1, r: 0 };
function setCam(x, y, z, r = 0, shake = 0, shk = 0) {
  const t = TNOW;
  cam.x = x + shake * noise(t * 7 + shk, 11) * 18 + 3 * noise(t * 1.3, 12);
  cam.y = y + shake * noise(t * 7 + shk, 13) * 18 + 3 * noise(t * 1.1, 14);
  cam.z = z; cam.r = r + shake * noise(t * 5, 15) * 0.015;
}
let BASE = [1, 0, 0, 1, 0, 0]; // Beat-Kamera als Vektor-Transform (scharf statt Bild hochskalieren)
function applyCam() { ctx.setTransform(...BASE); ctx.translate(W / 2, H / 2); ctx.rotate(cam.r); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); }
const screen = () => ctx.setTransform(...BASE);
// Sprechen: Mund-Hüllkurve, wenn Sprecher `who` (oder Segment k) gerade redet
function talk(who, t, k) {
  for (const w of TALK) if ((k === undefined ? w.who === who : w.k === k) && t >= w.s - 0.03 && t <= w.e + 0.05) return MOUTH[Math.round(t * 30)] || 0;
  return 0;
}
// ===== Figuren-Rig (2D, Front/Dreiviertel) =====
const SKIN = "#f2c9a8", SKIN2 = "#e9b48e", MOUTHC = "#6a1f1a", TONGUE = "#e0727a", IRIS = "#5b86c4";
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(clamp(r * k, 0, 255)); g = Math.round(clamp(g * k, 0, 255)); b = Math.round(clamp(b * k, 0, 255)); return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); };
const superEll = (cx, cy, rx, ry, e = 2.6, n = 26, squash = 0) => { const r = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let y = Math.sign(s) * Math.pow(Math.abs(s), 2 / e) * ry; if (y > 0) y *= 1 - squash; r.push([cx + Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * rx, cy + y]); } return r; };

// Besetzung: feste Designs über das ganze Video
const CAST = {
  guenther: { skin: SKIN, hair: "#6b3b22", style: "short", top: "#7d8b52", topStyle: "hoodie", pants: "#4f6a8f", shoes: "#5a3a2a", bw: 1.22, stache: true, hw: 74 },
  max: { skin: SKIN, hair: "#7a3b20", style: "bowl", top: "#c9733a", topStyle: "sweater", pattern: "sofa", pants: "#6d6a7a", shoes: "#ece4d6", bw: 1.0, hw: 70 },
  emma: { skin: "#f4d0b4", hair: "#d8a85a", style: "long", top: "#8fb7d9", topStyle: "tee", pants: "#3f4f78", shoes: "#f2f0ea", bw: 0.9, lips: true, lash: true, hw: 66 },
  tim: { skin: "#a8714a", hair: "#2a1d18", style: "curly", top: "#8a8a92", topStyle: "hoodie", pants: "#2f3b55", shoes: "#d84a3a", bw: 1.05, hw: 70 },
  lisa: { skin: "#f6d2b8", hair: "#c4562a", style: "pony", top: "#f0c23a", topStyle: "jacket", pants: "#2c2a33", shoes: "#e85d75", bw: 0.92, lash: true, freckles: true, hw: 66 },
  oma: { skin: "#efc6a6", hair: "#c9c4c0", style: "bun", top: "#8a5a8e", topStyle: "coat", pants: "#5a4a5e", shoes: "#3a2a2a", bw: 1.1, lash: true, glasses: true, hw: 70 },
  frau2: { skin: "#d9a57e", hair: "#3a2418", style: "long", top: "#c2655a", topStyle: "tee", pants: "#5d5348", shoes: "#3a2a2a", bw: 1.0, lash: true, lips: true, hw: 68 },
  kalle: { skin: SKIN, hair: "#2f2a26", style: "cap", cap: "#c84b3a", top: "#4a6fa0", topStyle: "tee", pants: "#58534a", shoes: "#ece4d6", bw: 1.15, hw: 72 },
  bernd: { skin: "#c98f68", hair: "#d9b26a", style: "bowl", top: "#a0574a", topStyle: "hoodie", pants: "#3e4a5e", shoes: "#2a2a2a", bw: 1.0, hw: 70 },
  baecker: { skin: SKIN, hair: "#e9e6e0", style: "chef", top: "#f2efe8", topStyle: "tee", pants: "#5a5a5a", shoes: "#3a2a2a", bw: 1.25, stache: true, hw: 74 },
  lehrer: { skin: "#eec4a2", hair: "#8a8580", style: "short", top: "#6b5b4b", topStyle: "jacket", pants: "#4a4a4a", shoes: "#3a2a2a", bw: 1.1, glasses: true, stache: true, hw: 72 },
  flieger: { skin: SKIN, hair: "#4a3020", style: "bowl", top: "#c0453a", topStyle: "tee", pants: "#3a4a6a", shoes: "#2a2a2a", bw: 1.0, hw: 70, cape: "#d6a63a" },
  laser: { skin: "#b07a52", hair: "#1e1714", style: "short", top: "#6a8a8a", topStyle: "jacket", pants: "#3a3a3a", shoes: "#2a2a2a", bw: 1.1, hw: 72 },
  kassierer: { skin: "#f0c8a6", hair: "#a04a2a", style: "curly", top: "#3f8a6a", topStyle: "tee", pants: "#3a3a3a", shoes: "#2a2a2a", bw: 1.0, hw: 70 },
};
// Statisten: zufällige, aber feste Kombinationen
const EXTRA = Array.from({ length: 14 }, (_, i) => {
  const h = (k) => hash(i, k, 77);
  const skins = ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"], hairs = ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580", "#3a2418"];
  const tops = ["#7d8b52", "#c2655a", "#5b7fa8", "#c9a24a", "#8a6a9a", "#5a9a8a", "#b87a5a", "#9a9a92"], styles = ["bowl", "short", "long", "curly", "pony", "bun", "cap"];
  return { skin: skins[Math.floor(h(1) * 6)], hair: hairs[Math.floor(h(2) * 6)], style: styles[Math.floor(h(3) * 7)], cap: tops[Math.floor(h(9) * 8)], top: tops[Math.floor(h(4) * 8)], topStyle: ["tee", "hoodie", "jacket", "sweater"][Math.floor(h(5) * 4)], pants: ["#3f4f78", "#5d5348", "#4a4a4a", "#6d6a7a"][Math.floor(h(6) * 4)], shoes: ["#2a2a2a", "#ece4d6", "#8a3a2a"][Math.floor(h(7) * 3)], bw: 0.9 + h(8) * 0.35, lash: h(10) > 0.5, hw: 68 + h(11) * 6 };
});

// Standard-Zustand einer Figur
function pose(o = {}) {
  return Object.assign({ x: 0, y: 0, s: 1, turn: 0, lean: 0, hop: 0, vis: 1, alpha: 1,
    armL: { a: -0.12, b: 0.08, h: "open" }, armR: { a: 0.12, b: -0.08, h: "open" },
    legL: { a: -0.05, b: 0 }, legR: { a: 0.05, b: 0 },
    tilt: 0, hdx: 0, hdy: 0, look: [0, 0], open: 1, eyeS: 1, pupil: 1, brow: 0, browUp: 0, mo: 0, smile: 0.25, mw: 1, teeth: 0, blush: 0, sweat: 0, hairWind: 0, blinkSeed: 0 }, o);
}
// Hilfen für Bewegungen
function walkPose(c, t, speed = 1, amp = 1) {
  const ph = t * 7.5 * speed, s = Math.sin(ph), sd = Math.sign(c.turn || 1);
  c.legL = { a: sd * s * 0.42 * amp, b: -sd * Math.max(0, -s) * 0.55 * amp - 0.05 }; c.legR = { a: -sd * s * 0.42 * amp, b: -sd * Math.max(0, s) * 0.55 * amp - 0.05 };
  c.armL = { a: -sd * s * 0.45 * amp - 0.08, b: 0.25 * amp * sd, h: c.armL?.h || "fist" }; c.armR = { a: sd * s * 0.45 * amp + 0.08, b: 0.25 * amp * sd, h: c.armR?.h || "fist" };
  c.hop = Math.abs(Math.cos(ph)) * 10 * amp; return c;
}
function runPose(c, t, speed = 1) {
  const ph = t * 13 * speed, s = Math.sin(ph), sd = Math.sign(c.turn || 1);
  c.legL = { a: sd * s * 0.9, b: -sd * (0.4 + Math.max(0, -s) * 1.1) }; c.legR = { a: -sd * s * 0.9, b: -sd * (0.4 + Math.max(0, s) * 1.1) };
  c.armL = { a: -sd * s * 0.9 - sd * 0.2, b: sd * 1.5, h: "fist" }; c.armR = { a: sd * s * 0.9 + sd * 0.2, b: sd * 1.5, h: "fist" };
  c.lean = sd * 0.25; c.hop = Math.abs(Math.cos(ph)) * 26; c.hairWind = 1; return c;
}
function idle(c, t, seed = 0) { // Atmen + kleine Kopf-/Armbewegung, damit nichts still steht
  const b = Math.sin(t * 2.2 + seed * 3) ; c.hdy += b * 2.5; c.tilt += noise(t * 0.7, seed + 40) * 0.05; c.lean += noise(t * 0.5, seed + 50) * 0.02;
  c.armL.a += b * 0.02; c.armR.a -= b * 0.02; c.blinkSeed = seed; return c;
}
const blinkAt = (t, seed) => { const p = (t + hash(seed, 3, 3) * 4) % (2.6 + hash(seed, 4, 4) * 2); return p < 0.12 ? 0.08 : 1; };

function hand(px, py, ang, pose, skin, mir, vis) {
  if (vis <= 0.01) return;
  ctx.save(); ctx.translate(px, py); ctx.rotate(-ang); ctx.scale(mir, 1); if (vis < 1) ctx.globalAlpha *= vis;
  const up = [Math.sin(ang) * mir, -Math.cos(ang)];
  if (pose === "open") {
    for (let i = 0; i < 4; i++) { const x = -12 + i * 8.5; tube([[x * 0.8, 22], [x * 1.15, 44 + (i === 1 || i === 2 ? 5 : 0)]], 10, 9, skin, { lw: 4 }); }
    tube([[10, 14], [24, 30]], 11, 10, skin, { lw: 4 });
    ell(0, 18, 20, 19, skin, { lw: 4.5 });
  } else {
    if (pose === "point" || pose === "gun") tube([[-4, 20], [-4, 58]], 11, 10, skin, { lw: 4 });
    ell(0, 18, 20, 20, skin, { lw: 4.5 });
    if (pose === "thumb" || pose === "gun") tube([[6, 12], [6 + up[0] * 26, 12 + up[1] * 26]], 11, 10, skin, { lw: 4 });
    if (pose !== "point" && pose !== "gun") line([[-10, 24], [8, 26]], { lw: 3 });
  }
  ctx.restore();
}
function drawChar(c, sp) {
  const s = c.s, bw = sp.bw || 1, shw = 74 * bw, hw = 42 * bw, sd = Math.sign(c.turn) || 1, at = Math.abs(c.turn);
  ctx.save(); ctx.translate(c.x, c.y); ctx.scale(s, s); if (c.alpha < 1) ctx.globalAlpha *= c.alpha;
  if (!c.noShadow) flatEll(0, 6, 95 * bw, 18, "#3b1d16", 0.18);
  ctx.translate(0, -c.hop);
  const hip = [0, -235], ca = Math.cos(c.lean), sa = Math.sin(c.lean);
  const R = (x, y) => [hip[0] + (x - hip[0]) * ca - (y - hip[1]) * sa, hip[1] + (x - hip[0]) * sa + (y - hip[1]) * ca];
  const sx = 1 - 0.3 * at;
  const shL = R(-shw * sx + c.turn * 8, -420), shR = R(shw * sx + c.turn * 8, -420);
  const arm = (side, A) => { const j = side < 0 ? shL : shR, e = [j[0] + 92 * Math.sin(A.a), j[1] + 92 * Math.cos(A.a)], w = [e[0] + 86 * Math.sin(A.a + A.b), e[1] + 86 * Math.cos(A.a + A.b)]; return { j, e, w, ang: A.a + A.b }; };
  const leg = (side, L) => { const j = [side * hw * (1 - 0.4 * at), -235], k = [j[0] + 118 * (c.thigh ?? 1) * Math.sin(L.a), j[1] + 118 * (c.thigh ?? 1) * Math.cos(L.a)], f = [k[0] + 112 * (c.shin ?? 1) * Math.sin(L.a + L.b), k[1] + 112 * (c.shin ?? 1) * Math.cos(L.a + L.b)]; return { j, k, f }; };
  const AL = arm(-1, c.armL), AR = arm(1, c.armR), LL = leg(-1, c.legL), LR = leg(1, c.legR);
  const sleeve = sp.top, cuffDark = c.vis < 0.6;
  const drawArm = (A, side, h) => {
    if (sp.topStyle === "tee") { tube([A.j, A.e], 56, 50, sleeve, { lw: 5.5 }); if (c.vis > 0.01) { ctx.save(); ctx.globalAlpha *= c.vis; tube([[lerp(A.j[0], A.e[0], 0.55), lerp(A.j[1], A.e[1], 0.55)], A.e, A.w], 36, 32, sp.skin, { lw: 5 }); ctx.restore(); } }
    else {
      tube([A.j, A.e, A.w], 54, 44, sleeve, { lw: 5.5, inner: sp.pattern ? () => pattern(sp.pattern, A.w[0], A.w[1]) : null });
      if (sp.topStyle === "jacket") line([A.j, A.e, [lerp(A.e[0], A.w[0], 0.85), lerp(A.e[1], A.w[1], 0.85)]], { lw: 4, stroke: "#f4f0e6" });
      if (cuffDark) flatEll(A.w[0], A.w[1], 15, 15, "#24120e", 1 - c.vis);
    }
    hand(A.w[0], A.w[1], A.ang, h || "open", sp.skin, -side, c.vis);
  };
  // Haare hinten (lang / Zopf)
  const head = R(c.turn * 10, -526), tilt = c.tilt + c.lean * 0.6;
  const hx = head[0] + c.hdx, hy = head[1] + c.hdy;
  if (c.vis > 0.01) { ctx.save(); ctx.globalAlpha *= c.vis; hairBack(sp, hx, hy, tilt, c); ctx.restore(); }
  if (sp.cape) shape([R(-shw * 0.8, -425), R(shw * 0.8, -425), [shw * 1.3 + c.hairWind * 60, -150 + c.hairWind * 40], [-shw * 1.3 + c.hairWind * 80, -140 + c.hairWind * 60]], sp.cape, { lw: 5.5 });
  const farArmL = c.turn > 0.35, farArmR = c.turn < -0.35;
  if (farArmL) drawArm(AL, -1, c.armL.h); if (farArmR) drawArm(AR, 1, c.armR.h);
  // Beine
  for (const [L, side] of [[LL, -1], [LR, 1]]) {
    tube([L.j, L.k, L.f], 58, 48, sp.pants, { lw: 5.5 });
    const fd = at > 0.35 ? sd : side * 0.5;
    ell(L.f[0] + fd * 16, L.f[1] + 8, 31, 15, sp.shoes, { lw: 5, rot: fd * 0.1 });
  }
  if (sp.topStyle === "coat" || sp.skirt) shape([R(-hw - 14, -262), R(hw + 14, -262), [hw + 34, -150], [-hw - 34, -150]], sp.top, { lw: 5.5 });
  else shape([R(-hw - 16, -268), R(hw + 16, -268), [hw + 22, -214], [-hw - 22, -214]], sp.pants, { lw: 5.5 });
  // Oberkörper
  const tp = [R(-shw * sx + 18 + c.turn * 8, -436), R(-shw * sx - 6 + c.turn * 8, -412), R(-hw - 12, -300), R(-hw - 16, -232), R(hw + 16, -232), R(hw + 12, -300), R(shw * sx + 6 + c.turn * 8, -412), R(shw * sx - 18 + c.turn * 8, -436), R(c.turn * 8, -442)];
  shape(tp, sp.top, { lw: 6, inner: () => {
    if (sp.pattern) pattern(sp.pattern, 0, -330);
    flat([R(-hw - 30, -300), R(hw + 30, -300), R(hw + 30, -220), R(-hw - 30, -220)], "#000", 0.08);
  } });
  if (sp.topStyle === "hoodie") { rrect(...R(-hw * 0.9, -318), hw * 1.8, 52, 14, shade(sp.top, 0.9), { lw: 4.5 }); }
  if (sp.topStyle === "jacket") line([R(c.turn * 8, -438), R(c.turn * 6, -236)], { lw: 4.5 });
  // Hals + Kopfloch
  if (sp.topStyle === "hoodie") { const n = R(c.turn * 8, -438); ell(n[0], n[1] + 2, 60 * bw * sx, 22, shade(sp.top, 0.92), { lw: 5.5 }); }
  if (c.vis < 0.99) { const n = R(c.turn * 8, -440); flatEll(n[0], n[1], 36 * bw, 14, "#24120e", 1 - c.vis); }
  if (sp.topStyle === "hoodie") { const a = R(-14 + c.turn * 8, -430), b = R(14 + c.turn * 8, -430); line([a, [a[0] - 2, a[1] + 60]], { lw: 3.5, stroke: "#f2ece0" }); line([b, [b[0] + 2, b[1] + 60]], { lw: 3.5, stroke: "#f2ece0" }); }
  if (!farArmL) drawArm(AL, -1, c.armL.h); if (!farArmR) drawArm(AR, 1, c.armR.h);
  if (c.vis > 0.01) {
    ctx.save(); ctx.globalAlpha *= c.vis;
    const n0 = R(c.turn * 8, -430); tube([[n0[0], n0[1]], [hx, hy + 50]], 50, 50, sp.skin, { lw: 5 });
    drawHead(sp, c, hx, hy, tilt);
    ctx.restore();
  }
  if (c.extra) c.extra(R, AL, AR, hx, hy);
  ctx.restore();
}
function pattern(kind, ox, oy) {
  if (kind === "sofa") for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const x = ox + i * 46 + (j % 2) * 23, y = oy + j * 44;
    ctx.fillStyle = "#f1dcae"; for (let k = 0; k < 5; k++) { const a = k * 1.256; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#8a3a22"; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#6f7d3a"; ctx.beginPath(); ctx.ellipse(x + 17, y + 14, 8, 4, 0.6, 0, 7); ctx.fill();
  }
}
function hairBack(sp, hx, hy, tilt, c) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
  const w = c.hairWind || 0, hwid = sp.hw || 70;
  if (sp.style === "long") shape([[-hwid - 12, -30], [-hwid - 22, 70], [-hwid - 8, 128], [hwid + 8, 128], [hwid + 22, 70], [hwid + 12, -30], [0, -60]], sp.hair, { lw: 5.5 });
  if (sp.style === "pony") { const sw = Math.sin(TNOW * 9) * 0.25 * (1 - w); shape([[hwid - 10, -50], [hwid + 30 + w * 90, -20 + sw * 40 - w * 30], [hwid + 50 + w * 160, 40 + sw * 60 - w * 70], [hwid + 26 + w * 120, 70 - w * 50], [hwid + 4, 0]], sp.hair, { lw: 5.5 }); ell(hwid - 4, -40, 10, 10, "#e85d75", { lw: 4 }); }
  if (sp.style === "bun") ell(0, -100, 34, 28, sp.hair, { lw: 5.5 });
  ctx.restore();
}
function drawHead(sp, c, hx, hy, tilt) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
  const hw = sp.hw || 70, hh = 84, tr = c.turn, t = TNOW;
  // Ohren
  if (sp.style !== "long") { if (tr < 0.6) ell(-hw + 4 + tr * 14, 8, 13, 19, sp.skin, { lw: 5 }); if (tr > -0.6) ell(hw - 4 + tr * 14, 8, 13, 19, sp.skin, { lw: 5 }); }
  shape(superEll(tr * 6, 0, hw, hh, 2.5, 28, 0.08), sp.skin, { lw: 6.5, inner: () => { flatEll(tr * 6 - hw * 0.25, 70, hw * 0.9, 22, SKIN2, 0.35); } });
  const ex = 30, ey = -2 + (c.eyeY || 0), lk = c.look, op = c.open * blinkAt(t, c.blinkSeed), es = c.eyeS;
  // Wangen
  if (c.blush > 0 || sp.lips) { flatEll(-46 + tr * 14, 40, 15, 9, "#e8838a", 0.35 + c.blush * 0.5); flatEll(46 + tr * 14, 40, 15, 9, "#e8838a", 0.35 + c.blush * 0.5); }
  if (sp.freckles) for (let i = 0; i < 6; i++) { ctx.fillStyle = "#c27a4e"; ctx.beginPath(); ctx.arc((i < 3 ? -1 : 1) * (36 + (i % 3) * 9) + tr * 14, 30 + (i % 2) * 7, 2.6, 0, 7); ctx.fill(); }
  // Augen
  for (const sd of [-1, 1]) {
    const x = sd * ex + tr * 20, sq = 1 - Math.max(0, sd * tr) * 0.25;
    if (op < 0.2) { line([[x - 20 * es, ey + 2], [x, ey + 6], [x + 20 * es, ey + 2]], { lw: 6 }); continue; }
    ell(x, ey, 21 * es * sq, 23 * es * op, "#fbf8f2", { lw: 5.5 });
    const ix = x + lk[0] * 9, iy = ey + lk[1] * 9 * op;
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, ey, 21 * es * sq, 23 * es * op, 0, 0, 7); ctx.clip();
    ctx.fillStyle = IRIS; ctx.beginPath(); ctx.arc(ix, iy, 10.5 * c.pupil, 0, 7); ctx.fill();
    ctx.fillStyle = "#1c1210"; ctx.beginPath(); ctx.arc(ix, iy, 5.2 * c.pupil, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ix + 3, iy - 4, 2.6, 0, 7); ctx.fill(); ctx.restore();
    if (sp.lash) line([[x + sd * 14, ey - 18 * es * op], [x + sd * 24, ey - 26 * es * op]], { lw: 4.5 });
    // Brauen: brow > 0 wütend (innen runter), < 0 traurig/besorgt
    const by = ey - 30 * es - c.browUp * 10;
    line([[x - sd * 17, by + c.brow * 9 * 1], [x + sd * 17, by - c.brow * 7 - Math.abs(c.brow) * 0]].map((p) => p), { lw: 8, stroke: shade(sp.hair, 0.8) });
  }
  if (sp.glasses) { for (const sd of [-1, 1]) ell(sd * ex + tr * 20, ey, 27, 25, null, { lw: 4.5, closed: true }); line([[-6 + tr * 20, ey - 4], [6 + tr * 20, ey - 4]], { lw: 4 }); }
  // Nase
  ell(tr * 30, 27, 8.5, 11, sp.skin, { lw: 4.5 });
  // Mund
  const mx = tr * 24, my = 54, mo = c.mo, smv = c.smile, mw = c.mw;
  if (mo < 0.07) {
    line([[mx - 21 * mw, my - smv * 10], [mx, my + smv * 8], [mx + 21 * mw, my - smv * 10]], { lw: 6 });
  } else {
    const wv = (19 + mo * 7) * mw, top = my - 3 - smv * 4, bot = my + 5 + mo * 30 + smv * 4;
    shape([[mx - wv, my - smv * 8], [mx, top], [mx + wv, my - smv * 8], [mx + wv * 0.5, bot - 4], [mx, bot], [mx - wv * 0.5, bot - 4]], MOUTHC, { lw: 5,
      inner: () => { flatEll(mx, bot, wv * 0.6, 10, TONGUE, 1); if (c.teeth) { ctx.fillStyle = "#fbf8f2"; ctx.fillRect(mx - wv, top - 4, wv * 2, 9 + c.teeth * 4); } } });
  }
  if (sp.brush) rect(mx - 13, my - 25, 26, 15, shade(sp.hair, 0.8), { lw: 3.5 });
  if (sp.stache) shape([[mx - 26, my - 14], [mx, my - 20], [mx + 26, my - 14], [mx + 18, my - 6], [mx, my - 10], [mx - 18, my - 6]], shade(sp.hair, 0.85), { lw: 4.5 });
  if (sp.lips && mo < 0.07) line([[mx - 14 * mw, my - smv * 7], [mx, my + smv * 6], [mx + 14 * mw, my - smv * 7]], { lw: 4, stroke: "#b8484f" });
  if (c.blue > 0) { flatEll(tr * 6, 10, hw * 0.95, hh * 0.95, "#9fb6d0", c.blue * 0.28); flatEll(mx, my + 2, 26 * mw, 11, "#4f6fc4", c.blue * 0.9); }
  // Schweißtropfen
  if (c.sweat > 0) { const k = (TNOW * 1.4) % 1; shape([[hw - 8, -40 + k * 30], [hw + 4, -16 + k * 30], [hw - 8, -6 + k * 30], [hw - 18, -16 + k * 30]], "#bfe3f5", { lw: 4, alpha: c.sweat }); }
  drawHair(sp, c, hw, hh, tr);
  ctx.restore();
}
function drawHair(sp, c, hw, hh, tr) {
  const H = sp.hair, o = tr * 8;
  if (sp.style === "bowl" || sp.style === "pony" || sp.style === "long") {
    const zz = []; const n = 7, y0 = sp.style === "bowl" ? -50 : -54;
    for (let i = 0; i <= n; i++) { const x = o + hw + 6 - (i / n) * (2 * hw + 12); zz.push([x, y0 + (i % 2 ? 14 : 0) + (sp.style === "pony" ? (i / n) * 18 : 0)]); }
    const side = sp.style === "bowl" ? 18 : sp.style === "long" ? 64 : 4;
    shape([[o - hw - 10, side], [o - hw - 16, -40], [o - hw * 0.7, -hh - 6], [o, -hh - 16], [o + hw * 0.7, -hh - 6], [o + hw + 16, -40], [o + hw + 10, side], ...zz], H, { lw: 6 });
  } else if (sp.style === "short" || sp.style === "chef") {
    shape([[o - hw - 6, -10], [o - hw - 6, -50], [o - hw * 0.6, -hh - 8], [o + hw * 0.4, -hh - 12], [o + hw + 6, -50], [o + hw + 6, -10], [o + hw - 10, -36], [o + 10, -60], [o - 20, -52], [o - hw + 8, -36]], H, { lw: 6 });
    if (sp.style === "chef") { shape([[o - hw + 4, -hh + 10], [o - hw - 20, -hh - 70], [o, -hh - 110], [o + hw + 20, -hh - 70], [o + hw - 4, -hh + 10]], "#fbfaf6", { lw: 5.5 }); }
  } else if (sp.style === "sidepart") {
    flatEll(o - hw + 4, -hh * 0.45, 10, hh * 0.35, H, 0.25); flatEll(o + hw - 4, -hh * 0.45, 10, hh * 0.35, H, 0.25);
    shape([[o - hw + 2, -hh * 0.6], [o - hw * 0.65, -hh - 8], [o + hw * 0.5, -hh - 12], [o + hw + 2, -hh * 0.62], [o + hw * 0.3, -hh * 0.72]], H, { lw: 6 });
    shape([[o + hw * 0.32, -hh - 8], [o - hw * 0.2, -hh * 0.75], [o - hw * 0.62, -hh * 0.32], [o - hw * 0.4, -hh * 0.3], [o - hw * 0.05, -hh * 0.58], [o + hw * 0.4, -hh * 0.7]], shade(H, 1.1), { lw: 5 });
  } else if (sp.style === "curly") {
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; ell(o + Math.cos(a) * (hw + 4), -30 + Math.sin(a) * (hh * 0.85), 30, 28, H, { lw: 5.5 }); }
    ell(o, -hh + 10, hw * 0.8, 36, H, { lw: 0 });
  } else if (sp.style === "bun") {
    shape([[o - hw - 6, -6], [o - hw - 8, -50], [o - hw * 0.6, -hh - 6], [o + hw * 0.6, -hh - 6], [o + hw + 8, -50], [o + hw + 6, -6], [o + hw - 14, -46], [o, -58], [o - hw + 14, -46]], H, { lw: 6 });
  } else if (sp.style === "cap") {
    shape([[o - hw - 8, -26], [o - hw * 0.8, -hh - 8], [o + hw * 0.8, -hh - 8], [o + hw + 8, -26]], sp.cap, { lw: 6 });
    shape([[o - hw - 6, -30], [o + hw + 30 + tr * 30, -30], [o + hw + 40 + tr * 30, -14], [o - hw - 6, -18]], shade(sp.cap, 0.85), { lw: 5.5 });
  }
}
// ===== Ego-Perspektive: Arme vom unteren Bildrand (Bildschirmkoordinaten) =====
function povArm(side, wx, wy, pose, o) {
  const sh = [540 + side * 760, 2250], dir = Math.atan2(wx - sh[0], wy - sh[1]);
  const elb = [lerp(sh[0], wx, 0.55) + side * 40, lerp(sh[1], wy, 0.55) + 30];
  ctx.save(); ctx.translate(0, 0);
  tube([sh, elb, [wx, wy]], 210, 150, o.sleeve, { lw: 8, inner: o.pattern ? () => { ctx.save(); ctx.translate(wx, wy); ctx.scale(2.6, 2.6); pattern(o.pattern, 0, 0); ctx.restore(); } : null });
  if (o.vis < 0.6) flatEll(wx, wy, 52, 46, "#24120e", 1 - o.vis);
  ctx.save(); ctx.translate(wx, wy); ctx.scale(3.3, 3.3);
  hand(0, 0, Math.atan2(wx - elb[0], wy - elb[1]), pose, o.skin || SKIN, -side, o.vis ?? 1);
  ctx.restore(); ctx.restore();
}
function povHands(t, o) {
  screen();
  const m = o.mode || "walk", sp = o.speed || 1;
  let L, R;
  if (m === "walk") { const s = Math.sin(t * 7.5 * sp); L = [270 - s * 20, 1640 + s * 70]; R = [810 - s * 20, 1640 - s * 70]; }
  else if (m === "run") { const s = Math.sin(t * 15 * sp); L = [270 + s * 30, 1650 + s * 170]; R = [810 + s * 30, 1650 - s * 170]; }
  else if (m === "sneak") { const s = Math.sin(t * 4); L = [330, 1600 + s * 20]; R = [750, 1600 - s * 20]; }
  else if (m === "gun") { const s = Math.sin(t * 3); L = [360 + s * 10, 1560 + Math.abs(Math.sin(t * 5)) * -20]; R = [720 - s * 10, 1560 + Math.abs(Math.sin(t * 5 + 1)) * -20]; }
  else if (m === "hold") { L = [260, 1840]; R = [700 + Math.sin(t * 3) * 10, 1600 + Math.sin(t * 2.4) * 14]; }
  else { L = [270, 1760]; R = [810, 1760]; }
  const lift = o.lift || 0; L[1] += lift; R[1] += lift;
  const pose = o.pose || (m === "run" ? "fist" : m === "gun" ? "gun" : m === "walk" ? "fist" : "open");
  if (!o.onlyR) povArm(-1, L[0], L[1], o.poseL || pose, o);
  povArm(1, R[0], R[1], o.poseR || pose, o);
  return { L, R };
}
// ===== Hintergründe (Weltkoordinaten: Boden-/Wandkante bei y = 0, Figuren stehen bei y 0…700) =====
function sky(top, bot, y0 = -3200, y1 = 0) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(-6000, y0 - 2000, 12000, y1 - y0 + 2000);
}
function cloud(x, y, s, col = "#f3efe6") { for (const [dx, dy, r] of [[-60, 10, 50], [0, -15, 65], [65, 8, 48], [20, 22, 50]]) flatEll(x + dx * s, y + dy * s, r * s, r * s * 0.8, col, 0.95); }
function ground(col, y0 = 0, lines = "#00000018") {
  ctx.fillStyle = col; ctx.fillRect(-6000, y0, 12000, 4000);
}
function windowBox(x, y, w, h, glass = "#8ea3ad", frame = "#efe8da") {
  rect(x - 8, y - 8, w + 16, h + 16, frame, { lw: 5 });
  rect(x, y, w, h, glass, { lw: 4.5, inner: () => { flat([[x + w * 0.15, y + h], [x + w * 0.55, y], [x + w * 0.75, y], [x + w * 0.35, y + h]], "#ffffff", 0.18); } });
  line([[x + w / 2, y], [x + w / 2, y + h]], { lw: 4 }); line([[x, y + h * 0.45], [x + w, y + h * 0.45]], { lw: 4 });
}
const FACADE = ["#dcbfa6", "#c9c3a6", "#aab8a2", "#cfa9a2", "#b9c4c9", "#e1d0ae", "#c7b39c", "#b7a9bf"];
const SHOPS = ["CAFÉ", "SCHUHE", "BÄCKEREI", "BLUMEN", "BUCHLADEN", "DÖNER", "OPTIKER", "MODE"];
function building(i, x, w, h, sign) {
  const col = FACADE[i % FACADE.length];
  rect(x, -h, w, h, col, { lw: 6, inner: () => { flat([[x + w * 0.7, -h], [x + w, -h], [x + w, 0], [x + w * 0.7, 0]], "#000", 0.07); } });
  shape([[x - 20, -h], [x + w / 2, -h - 90 - (i % 3) * 30], [x + w + 20, -h]], shade(col, 0.75), { lw: 6 }); // Giebel
  const rows = Math.floor((h - 420) / 230);
  for (let r = 0; r < rows; r++) for (let c = 0; c < 2; c++) windowBox(x + 50 + c * (w - 100) / 2 + 10, -h + 120 + r * 230, (w - 100) / 2 - 40, 140);
  // Laden im Erdgeschoss
  rect(x + 30, -330, w - 60, 330, shade(col, 0.85), { lw: 5 });
  windowBox(x + 55, -250, w * 0.52, 200, "#7f97a2", "#3b1d16");
  rect(x + w * 0.66, -260, w * 0.26, 260, "#6b4a3a", { lw: 5 });
  const aw = ["#c45a4a", "#5a8a7a", "#d0a24a", "#6a7fb0"][i % 4];
  shape([[x + 20, -350], [x + w - 20, -350], [x + w + 10, -280], [x - 10, -280]], aw, { lw: 5.5, inner: () => { for (let k = 0; k < 12; k++) { const sx = x + k * w / 6; flat([[sx, -360], [sx + w / 12, -360], [sx + w / 12 + 8, -270], [sx + 8, -270]], "#f4efe4", 0.85); } } });
  if (sign) { rrect(x + w / 2 - 150, -440, 300, 72, 10, "#f4ecdc", { lw: 5 }); text(sign, x + w / 2, -404, 50, { fill: "#3b1d16", font: "PatrickHand" }); }
}
function lamp(x, y, h = 620) { rect(x - 9, y - h, 18, h, "#4a4440", { lw: 4.5 }); shape([[x - 40, y - h], [x + 40, y - h], [x + 24, y - h - 50], [x - 24, y - h - 50]], "#4a4440", { lw: 4.5 }); flatEll(x, y - h + 6, 26, 10, "#f6e7b8", 0.9); }
function bench(x, y, s = 1, col = "#9a6a4a") {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rect(-150, -150, 300, 26, col, { lw: 5 }); rect(-150, -110, 300, 26, col, { lw: 5 });
  rect(-160, -70, 320, 26, shade(col, 1.1), { lw: 5 }); rect(-140, -44, 16, 44, "#4a4440", { lw: 4 }); rect(124, -44, 16, 44, "#4a4440", { lw: 4 }); ctx.restore();
}
function tree(x, y, s = 1, col = "#8f9e5c") { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); tube([[0, 0], [0, -260]], 40, 30, "#7a5a40", { lw: 5 }); for (const [dx, dy, r] of [[-70, -300, 90], [60, -320, 95], [0, -400, 110], [-10, -280, 80]]) ell(dx, dy, r, r * 0.9, col, { lw: 5.5 }); flatEll(30, -360, 60, 40, "#000", 0.06); ctx.restore(); }
function planter(x, y) { rect(x - 70, y - 90, 140, 90, "#b8a48c", { lw: 5 }); for (let k = 0; k < 4; k++) ell(x - 45 + k * 30, y - 110 - (k % 2) * 20, 36, 30, "#7f9a58", { lw: 4.5 }); }
function pavement(col = "#c3b6a6") {
  ground(col, 0);
  ctx.strokeStyle = "#3b1d1630"; ctx.lineWidth = 3;
  for (let k = 0; k < 14; k++) { const y = 40 + k * k * 9 + k * 30; line([[-4000, y], [4000, y]], { lw: 3, stroke: "#3b1d1638", wob: 2 }); }
  for (let k = -20; k <= 20; k++) line([[k * 160, 0], [k * 260, 2200]], { lw: 3, stroke: "#3b1d1626", wob: 2 });
  line([[-4000, 0], [4000, 0]], { lw: 6 });
}
function bgStreet(o = {}) {
  sky(o.skyTop || "#b9cdd3", o.skyBot || "#e6e1d2", -2600, -600);
  cloud(-500, -1500, 1.4); cloud(420, -1750, 1.1); cloud(1500, -1450, 1.3); cloud(-1600, -1700, 1.2);
  const W0 = 460;
  for (let i = -6; i <= 6; i++) { const h = 1200 + (hash(i, 1, 3) * 400) | 0, sgn = o.signs?.[i] ?? SHOPS[(i + 60) % SHOPS.length]; building(i + 6, i * W0 - W0 / 2, W0 - 6, h, sgn); }
  pavement();
  for (let i = -5; i <= 5; i++) { if (i % 2 === 0) lamp(i * 460 + 230, 40); else planter(i * 460 + 230, 60); }
}
function bgBath(o = {}) {
  ctx.fillStyle = "#cfded6"; ctx.fillRect(-3000, -3000, 6000, 3200);
  for (let x = -1500; x < 1500; x += 120) line([[x, -2400], [x, 0]], { lw: 3, stroke: "#3b1d1630", wob: 1.5 });
  for (let y = -2400; y < 0; y += 120) line([[-1500, y], [1500, y]], { lw: 3, stroke: "#3b1d1630", wob: 1.5 });
  ground("#a59a8c", 0);
  // Waschbecken + Schrank
  rect(-330, -420, 660, 420, "#e9e2d4", { lw: 6 }); rect(-310, -400, 300, 380, "#d8cfbe", { lw: 5 }); rect(10, -400, 300, 380, "#d8cfbe", { lw: 5 });
  shape([[-380, -470], [380, -470], [350, -410], [-350, -410]], "#f6f3ec", { lw: 6 }); ell(0, -455, 150, 22, "#c9d4d6", { lw: 5 });
  rect(-14, -560, 28, 90, "#bfc7c9", { lw: 5 }); rect(-14, -560, 70, 22, "#bfc7c9", { lw: 5 });
  rect(240, -560, 60, 90, "#d77a6a", { lw: 5 });
  // Spiegel
  const mw = 520, mh = 620, mx = -mw / 2, my = -1260;
  rrect(mx - 26, my - 26, mw + 52, mh + 52, 30, "#b88a5a", { lw: 6 });
  rrect(mx, my, mw, mh, 18, "#b7cfd4", { lw: 5, inner: () => {
    ctx.fillStyle = "#a9c3c9"; ctx.fillRect(mx, my, mw, mh);
    for (let x = mx - 40; x < mx + mw; x += 120) line([[x + 40, my], [x + 40, my + mh]], { lw: 3, stroke: "#3b1d1622" });
    rect(mx + 360, my + 160, 140, 260, "#c4b49a", { lw: 4 }); // Tür im Spiegel
    if (o.mirror) o.mirror();
    flat([[mx + 60, my + mh], [mx + 250, my], [mx + 330, my], [mx + 140, my + mh]], "#fff", 0.16);
  } });
  // Handtuch
  rect(520, -1000, 22, 22, "#4a4440", { lw: 4 }); shape([[470, -990], [600, -990], [610, -640], [460, -650]], "#d98a5a", { lw: 5.5 });
}
function bgBedroom(o = {}) {
  ctx.fillStyle = "#dbc6a6"; ctx.fillRect(-3000, -3000, 6000, 3200);
  flat([[-3000, -380], [3000, -380], [3000, 0], [-3000, 0]], "#000", 0.06);
  ground("#a8876a", 0);
  windowBox(-760, -1450, 420, 560, "#f2e6b8", "#f4efe4");
  flat([[-760, -890], [-340, -890], [-100, 200], [-1000, 200]], "#fff4c8", 0.25);
  rect(160, -1380, 300, 380, "#d36b4a", { lw: 5 }); text("ROCK", 310, -1190, 90, { fill: "#f4ecdc" });
  // Bett
  rect(-620, -600, 70, 600, "#8a5a3a", { lw: 6 }); rect(200, -380, 60, 380, "#8a5a3a", { lw: 6 });
  rect(-560, -330, 780, 170, "#efe8da", { lw: 6 });
  // Nachttisch + Wecker
  rect(290, -320, 220, 320, "#9a6a4a", { lw: 6 });
  const sh = o.ring ? Math.sin(TNOW * 60) * 6 : 0;
  ctx.save(); ctx.translate(400 + sh, -330); ell(0, -60, 62, 60, "#d8584a", { lw: 6 }); ell(0, -60, 46, 44, "#f6f1e6", { lw: 4.5 });
  line([[0, -60], [0, -92]], { lw: 5 }); line([[0, -60], [22, -60]], { lw: 5 }); ell(-40, -118, 20, 16, "#d8b04a", { lw: 4.5 }); ell(40, -118, 20, 16, "#d8b04a", { lw: 4.5 });
  if (o.ring) { for (const s of [-1, 1]) { line([[s * 80, -110], [s * 110, -130]], { lw: 5 }); line([[s * 86, -80], [s * 122, -84]], { lw: 5 }); } }
  ctx.restore();
}
function bgPark(o = {}) {
  const ev = o.evening;
  sky(ev ? "#6f5a8a" : "#b6cfd8", ev ? "#f0a56a" : "#e8e3cf", -2600, -500);
  if (ev) flatEll(500, -700, 170, 170, "#f7d27a", 0.95);
  cloud(-400, -1600, 1.3, ev ? "#e6a2a0" : "#f3efe6"); cloud(700, -1400, 1, ev ? "#e6a2a0" : "#f3efe6");
  for (let i = -8; i <= 8; i++) ell(i * 260, -560 - hash(i, 2, 2) * 80, 200, 170, ev ? "#6d6e58" : "#8fa266", { lw: 5.5 });
  ground(ev ? "#8b8a5e" : "#a8b676", -500);
  line([[-5000, -500], [5000, -500]], { lw: 5 });
  shape([[-5000, -120], [5000, -120], [5000, 160], [-5000, 160]], ev ? "#c7a888" : "#dccaa4", { lw: 5 });
  for (let i = -6; i <= 6; i++) { tree(i * 700 + 200, -260, 1.1, ev ? "#6f7a52" : "#8f9e5c"); }
  for (let i = -4; i <= 4; i++) lamp(i * 900 - 300, -140, 700);
  if (ev) { ctx.fillStyle = "#f0a56a"; ctx.globalAlpha = 0.12; ctx.fillRect(-6000, -4000, 12000, 8000); ctx.globalAlpha = 1; }
}
function bgHall(o = {}) {
  ctx.fillStyle = "#ded4bd"; ctx.fillRect(-4000, -3000, 8000, 3200);
  rect(-4000, -1500, 8000, 40, "#b5a78c", { lw: 5 });
  for (let i = -14; i <= 14; i++) {
    const x = i * 150, col = ["#7f97a8", "#8ea6a0", "#a88f86"][Math.abs(i) % 3] ;
    rect(x - 72, -1180, 144, 1180, o.lockerCol || "#7f97a8", { lw: 5.5, inner: () => { for (let k = 0; k < 4; k++) line([[x - 40, -1120 + k * 16], [x + 40, -1120 + k * 16]], { lw: 3.5 }); } });
    rect(x + 36, -640, 14, 60, "#cfd4d2", { lw: 3.5 });
  }
  rect(-3800, -1450, 600, 240, "#f4ecdc", { lw: 5 });
  rrect(500, -1440, 360, 210, 10, "#e8c87a", { lw: 5 }); text("SCHULFEST!", 680, -1335, 62);
  rrect(-560, -1440, 300, 210, 10, "#c9a2b8", { lw: 5 }); text("MATHE-AG", -410, -1335, 54);
  ground("#b9a88f", 0);
  for (let k = 0; k < 8; k++) line([[-4000, 60 + k * k * 18], [4000, 60 + k * k * 18]], { lw: 3, stroke: "#3b1d1628", wob: 2 });
  line([[-4000, 0], [4000, 0]], { lw: 6 });
  if (o.clock) { ell(o.clock, -1620, 70, 70, "#f6f1e6", { lw: 6 }); line([[o.clock, -1620], [o.clock, -1670]], { lw: 6 }); line([[o.clock, -1620], [o.clock + 36, -1620]], { lw: 6 }); }
}
function bgRoom(o = {}) {
  ctx.fillStyle = "#e2cfa8"; ctx.fillRect(-3000, -3000, 6000, 3200);
  windowBox(-700, -1500, 380, 460, "#bcd7e0", "#f4efe4");
  rect(250, -1550, 420, 80, "#9a6a4a", { lw: 5 }); for (let k = 0; k < 6; k++) rect(270 + k * 62, -1700, 50, 150, ["#c45a4a", "#5a8a7a", "#d0a24a", "#6a7fb0", "#8a6a9a", "#7a9a5a"][k], { lw: 4.5 });
  ground("#b0916e", 0);
  rect(-640, -560, 1280, 60, "#a8784e", { lw: 6 }); rect(-600, -500, 60, 500, "#8a5a3a", { lw: 5 }); rect(540, -500, 60, 500, "#8a5a3a", { lw: 5 });
  shape([[380, -560], [430, -760], [470, -760], [450, -560]], "#4a4440", { lw: 5 }); shape([[360, -760], [540, -760], [500, -840], [400, -840]], "#d8b04a", { lw: 5 });
}
function bgTrack(o = {}) {
  sky("#b6cfd8", "#e8e3cf", -2600, -900);
  rect(-5000, -1200, 10000, 450, "#9aa0a8", { lw: 6 });
  for (let i = 0; i < 160; i++) { const x = -3000 + (i % 80) * 75 + (i > 79 ? 37 : 0), y = -1120 + (i > 79 ? 160 : 40); const c = ["#c45a4a", "#5a8a7a", "#d0a24a", "#6a7fb0", "#f4ecdc"][i % 5]; ell(x, y + Math.sin(TNOW * 8 + i) * (o.cheer ? 10 : 2), 26, 28, c, { lw: 3.5 }); }
  ground("#c4705a", -750);
  for (let k = 0; k < 7; k++) line([[-5000, -650 + k * 150], [5000, -650 + k * 150]], { lw: 5, stroke: "#f4efe4" });
  if (o.finish !== undefined) { rect(o.finish - 10, -1200, 20, 500, "#f4efe4", { lw: 4 }); rect(o.finish - 200, -1260, 400, 90, "#f4ecdc", { lw: 5 }); text("ZIEL", o.finish, -1215, 64); for (let k = 0; k < 10; k++) rect(o.finish - 30 + (k % 2) * 30, -750 + k * 90, 30, 90, k % 2 ? "#2a2a2a" : "#f4efe4", { lw: 0 }); }
}
function bgShop(o = {}) {
  ctx.fillStyle = "#e6dfcf"; ctx.fillRect(-4000, -3000, 8000, 3200);
  rrect(-420, -1720, 840, 140, 16, "#c45a4a", { lw: 6 }); text("SUPERMARKT", 0, -1650, 92, { fill: "#f4ecdc" });
  const gone = o.gone || 0;
  for (let s = -3; s <= 3; s++) {
    const x = s * 560;
    rect(x - 250, -1320, 500, 1320, "#b8a78e", { lw: 6 });
    for (let r = 0; r < 5; r++) {
      const y = -1250 + r * 250; rect(x - 240, y + 190, 480, 26, "#8f7a62", { lw: 4.5 });
      for (let k = 0; k < 8; k++) { if (hash(s, r * 8 + k, 5) < gone) continue; const c = ["#d0584a", "#e3b34a", "#5a8a7a", "#6a7fb0", "#f2efe6", "#9a6a9a"][(s * 7 + r * 3 + k) % 6]; rrect(x - 228 + k * 58, y + 70 + (k % 3) * 12, 50, 120 - (k % 3) * 12, 6, c, { lw: 3.5 }); }
    }
  }
  ground("#d7d0c2", 0);
  for (let k = -20; k <= 20; k++) line([[k * 200, 0], [k * 320, 2200]], { lw: 3, stroke: "#3b1d1624", wob: 1.5 });
  for (let k = 0; k < 10; k++) line([[-4000, 50 + k * k * 14], [4000, 50 + k * k * 14]], { lw: 3, stroke: "#3b1d1624", wob: 1.5 });
  line([[-4000, 0], [4000, 0]], { lw: 6 });
}
// ===== Effekte =====
function speedLines(t, cx, cy, n = 26, col = "#f6f1e6", a = 0.8, horiz = false) {
  screen(); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const r = hash(i, Math.floor(t * 20), 9);
    if (horiz) { const y = hash(i, 3, Math.floor(t * 20)) * H, x = hash(i, 4, Math.floor(t * 20)) * W; ctx.lineWidth = 4 + r * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 200 + r * 300, y); ctx.stroke(); continue; }
    const an = (i / n) * Math.PI * 2 + r * 0.3, r0 = 520 + r * 300, r1 = r0 + 220 + r * 360;
    ctx.lineWidth = 5 + r * 10; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); ctx.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); ctx.stroke();
  }
  ctx.restore();
}
function dust(x, y, s, a) { if (a <= 0) return; for (let k = 0; k < 6; k++) { const ang = k * 1.05, r = 60 * s; ell(x + Math.cos(ang) * r * 1.4, y + Math.sin(ang) * r * 0.4 - 30 * s, 50 * s * (0.8 + hash(k, 1, 1) * 0.5), 42 * s, "#e9dfcf", { lw: 4.5, alpha: a }); } }
function thought(x, y, w, h, str, size, a = 1, tail = [0, 1]) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a;
  const pts = []; const n = 14;
  for (let i = 0; i < n; i++) { const an = (i / n) * Math.PI * 2; for (let j = 0; j < 4; j++) { const b = an + (j / 4) * (Math.PI * 2 / n), k = 1 + 0.12 * Math.sin(j / 3 * Math.PI); pts.push([x + Math.cos(b) * w / 2 * k, y + Math.sin(b) * h / 2 * k]); } }
  shape(pts, "#fbf8f2", { lw: 6 });
  ell(x + tail[0] * w * 0.3, y + h * 0.62, 26, 20, "#fbf8f2", { lw: 5 }); ell(x + tail[0] * w * 0.45, y + h * 0.82, 14, 11, "#fbf8f2", { lw: 4.5 });
  if (str) { const lines = str.split("\n"); lines.forEach((l, i) => text(l, x, y + (i - (lines.length - 1) / 2) * size * 1.05, size, { fill: "#3b1d16" })); }
  ctx.restore();
}
function sparkles(x, y, r, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 9; i++) { const an = i * 0.7 + t * 2, rr = r * (0.4 + hash(i, 2, 2) * 0.8), px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * 1.2, s = 10 + 14 * Math.abs(Math.sin(t * 6 + i));
    shape([[px, py - s], [px + s * 0.25, py - s * 0.25], [px + s, py], [px + s * 0.25, py + s * 0.25], [px, py + s], [px - s * 0.25, py + s * 0.25], [px - s, py], [px - s * 0.25, py - s * 0.25]], "#fff6c4", { lw: 3.5, wob: 0.6 }); }
  ctx.restore();
}
function nameTag(name, power, col, lt) { // Namensschild, gezeichnet
  if (lt < 0 || lt > 2.6) return;
  screen(); const u = back(clamp(lt / 0.35)), out = ramp(lt, 2.2, 2.6);
  ctx.save(); ctx.translate(540 + (1 - u) * -900 + out * 900, 330); ctx.rotate(-0.04);
  rrect(-300, -95, 600, 190, 22, "#fbf3e3", { lw: 7 }); rrect(-300, -95, 600, 70, 22, col, { lw: 7 });
  text(name, 0, -58, 64, { font: "Nunito", weight: "900", fill: "#fbf3e3" }); text(power, 0, 36, 64, { fill: "#3b1d16" });
  ctx.restore();
}
// ===== Video 69: Pest 1348 – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#0a0c1aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function emoji(ch, x, y, size, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px "Noto Color Emoji"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ch, 0, 0); ctx.restore(); }
// Abo-Pause-Overlay
function aboCard(t, t0) { screen(); const a = pop(t, t0 + 0.4), b = pop(t, t0 + 0.8); ctx.save(); ctx.translate(540, 1500); ctx.scale(a, a); rrect(-360, -80, 720, 160, 40, "#e3262b", { lw: 8 }); text("🔔 ABONNIEREN", 0, 4, 76, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore();
  ctx.save(); ctx.translate(540, 1690); ctx.scale(b, b); rrect(-220, -70, 440, 140, 40, "#ffffff", { lw: 8 }); text("❤️ LIKE", 0, 4, 70, { font: "Nunito", weight: "900", fill: "#e3262b" }); ctx.restore(); }
// Kind; o.drink 0..1 = Flasche am Mund, o.dizzy = Schwindel
function kid(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0.25, blinkSeed: 3, look: o.look || [0.2, 0], smile: o.smile ?? 0.4, brow: o.brow || 0, browUp: o.browUp || 0, open: o.open ?? 1, mo: o.mo || 0, teeth: o.teeth || 0, sweat: o.sweat || 0, blush: o.blush || 0 });
  idle(c, t, 3); if (o.drink) { const d = o.drink; c.armR = { a: lerp(0.3, 2.3, d), b: lerp(0.2, 1.9, d), h: "fist" }; c.tilt -= 0.25 * d; c.look = [0.3, -0.6 * d]; c.mo = 0.5; }
  if (o.dizzy) { c.tilt += Math.sin(t * 5) * 0.12 * o.dizzy; c.lean += Math.sin(t * 3.3) * 0.08 * o.dizzy; }
  if (o.pose) o.pose(c);
  c.extra = (R, AL, AR, hx, hy) => { if (o.bump) ell(AR.j[0] - 6, AR.j[1] + 50, 30 * o.bump, 24 * o.bump, "#d86a50", { lw: 5 }); if (o.hat) { rect(hx - 70, hy - 150, 140, 110, "#1a1416", { lw: 5 }); rect(hx - 120, hy - 50, 240, 24, "#1a1416", { lw: 5 }); }
    if (o.beak) { ell(hx, hy - 10, 105, 110, "#2a2226", { lw: 6 }); for (const d of [-1, 1]) { ell(hx + d * 40, hy - 30, 30, 30, "#c8d8e0", { lw: 6 }); } shape([[hx - 40, hy + 20], [hx + 40, hy + 20], [hx + 10 * (c.turn < 0 ? -1 : 1) + (c.turn < 0 ? -230 : 230), hy + 170], [hx, hy + 70]], "#d8c8a8", { lw: 6 }); }
    if (o.dizzy) for (let k = 0; k < 3; k++) { const a = t * 4 + k * 2.1; emoji("💫", hx + Math.cos(a) * 150, hy - 150 + Math.sin(a) * 40, 60, o.dizzy); }
    if (o.green) { ctx.save(); ctx.globalAlpha = 0.35 * o.green; ell(hx, hy + 10, 95, 105, "#7ac85a", { lw: 0 }); ctx.restore(); }
    if (o.lamp) { const on = Math.sin(t * 14) > 0; ell(hx, hy - 175, 34, 34, on ? "#ff4a3a" : "#7a2a2a", { lw: 5 }); if (on) { ctx.save(); ctx.globalAlpha = 0.35; ell(hx, hy - 175, 70, 70, "#ff4a3a", { lw: 0 }); ctx.restore(); } }
    if (o.pulse) { const p = 0.5 + 0.5 * Math.sin(t * 12); ctx.save(); ctx.globalAlpha = o.pulse * p; for (const d of [-1, 1]) line([[hx + d * 110, hy - 120], [hx + d * 160, hy - 160]], { lw: 10, stroke: "#ff3a3a" }); ctx.restore(); } };
  drawChar(c, o.sp || CAST.ich); return c; }
const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
CAST.ich = { ...CAST.max, top: "#8a6a44", topStyle: "sweater", pattern: null, pants: "#5a4a3a", shoes: "#3a2a1a" };
CAST.heute = { ...CAST.max, top: "#3f86d8", topStyle: "hoodie", pattern: null, pants: "#3a4a6a" };
CAST.mutter = { ...CAST.emma, top: "#7a5a8a", topStyle: "coat", pants: "#5a4a5e" };
CAST.medicus = { ...CAST.lehrer, top: "#3a2a4a", topStyle: "coat", pants: "#2a2230" };
CAST.haendler = { ...CAST.guenther, top: "#a04a3a", topStyle: "coat" };
CAST.aerztin = { ...CAST.lisa, top: "#f4f6f8", topStyle: "jacket" };

// ===== Mittelalter-Stadt (Welt: Boden y=0) =====
function house(x, w, h, k) { const wall = ["#efe2c4", "#e8d4b0", "#f2e6cc", "#e4ceb0"][k % 4], beam = "#5a3a26";
  rect(x, -h, w, h, wall, { lw: 6 }); for (let y = -h + 140; y < -60; y += 170) line([[x, y], [x + w, y]], { lw: 12, stroke: beam });
  for (let i = 0; i <= 2; i++) line([[x + i * w / 2, -h], [x + i * w / 2, 0]], { lw: 12, stroke: beam }); line([[x, -h + 140], [x + w / 2, -h + 310]], { lw: 10, stroke: beam }); line([[x + w, -h + 140], [x + w / 2, -h + 310]], { lw: 10, stroke: beam });
  shape([[x - 40, -h], [x + w / 2, -h - 260], [x + w + 40, -h]], ["#a04a32", "#8a4a3a", "#b05a3a"][k % 3], { lw: 7 });
  rect(x + w * 0.62, -h + 380, 90, 110, "#6a8a9a", { lw: 6 }); rrect(x + w * 0.18, -230, 120, 230, 50, "#6a4428", { lw: 6 }); }
function town(t, o = {}) { sky("#c8dce8", "#f0e8d0", -3200, -600); for (let k = 0; k < 4; k++) cloud(-900 + k * 650 + (t * 20 % 600), -1900 + (k % 2) * 160, 0.6);
  house(-1500, 560, 1150, 0); house(-900, 520, 1300, 1); house(-340, 560, 1200, 2); house(260, 520, 1380, 3); house(820, 560, 1180, 0);
  ground("#a89a84", 0); for (let i = 0; i < 40; i++) ell(-1500 + (i % 20) * 160 + (i > 19 ? 80 : 0), 60 + (i > 19 ? 90 : 0), 60, 26, "#968870", { lw: 3 });
  if (o.stink) for (let k = 0; k < 5; k++) { const x = -600 + k * 300, y = -120 - ((t * 120 + k * 90) % 300); ctx.save(); ctx.globalAlpha = 0.7; line([[x, y], [x + 20, y - 40], [x - 10, y - 80], [x + 15, y - 120]], { lw: 8, stroke: "#8aa04a" }); ctx.restore(); } }
function rat(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y + Math.abs(Math.sin(t * 14)) * -8 * (o.run ? 1 : 0)); ctx.scale(s * (o.flip ? -1 : 1), s);
  line([[-90, -20], [-150, -30 + Math.sin(t * 8) * 20], [-200, -10]], { lw: 8, stroke: "#c89a8a" }); ell(0, -40, 95, 55, o.sick ? "#8a8a80" : "#8a7e76", { lw: 6 });
  ell(85, -60, 50, 40, o.sick ? "#8a8a80" : "#8a7e76", { lw: 6 }); ell(70, -100, 22, 26, "#e0a8a0", { lw: 5 }); ell(125, -55, 10, 10, "#e08a8a", { lw: 0 });
  ell(95, -70, 8, 10, "#1a0f10", { lw: 0 }); if (o.sick) { rect(120, -40, 60, 10, "#ffffff", { lw: 3 }); ctx.save(); ctx.globalAlpha = 0.5; ell(85, -60, 50, 40, "#9ac85a", { lw: 0 }); ctx.restore(); }
  for (const d of [-40, 40]) line([[d, -5], [d + 10, 10]], { lw: 7 }); ctx.restore(); }
function flea(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  for (let k = 0; k < 3; k++) line([[-20 + k * 25, 30], [-40 + k * 25, 80], [-30 + k * 25, 100]], { lw: 6 }); ell(0, 0, 70, 50, "#7a4a2a", { lw: 6 }); ell(60, -20, 34, 30, "#7a4a2a", { lw: 6 });
  ell(68, -28, 12, 14, "#fff", { lw: 3 }); ell(72, -26, 6, 8, "#1a0f10", { lw: 0 }); line([[85, -5], [120, 20]], { lw: 6 }); if (o.grin) line([[50, 0], [65, 8], [80, 0]], { lw: 4 }); ctx.restore(); }
function bact(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 10); ctx.rotate(Math.sin(t * 2 + x) * 0.2);
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; line([[Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.6], [Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.85]], { lw: 6, stroke: "#3a6a2a" }); }
  ell(0, 0, r, r * 0.68, o.dead ? "#a8a890" : "#7ac85a", { lw: 6 }); for (const d of [-1, 1]) { ell(d * r * 0.3, -r * 0.1, r * 0.13, r * 0.15, "#fff", { lw: 3 }); ell(d * r * 0.3, -r * 0.08, r * 0.06, r * 0.08, "#1a0f10", { lw: 0 }); line([[d * r * 0.5, -r * 0.35], [d * r * 0.12, -r * 0.22]], { lw: 5 }); }
  if (o.dead) text("✖ ✖", 0, -r * 0.1, r * 0.3, { font: "Nunito", weight: "900", fill: "#1a0f10" }); else line([[-r * 0.25, r * 0.25], [0, r * 0.35], [r * 0.25, r * 0.25]], { lw: 5 }); ctx.restore(); }
function capsule(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0); rrect(-70, -150, 140, 150, 70, "#e3262b", { lw: 6 }); rrect(-70, -10, 140, 150, 70, "#ffffff", { lw: 6 });
  for (const d of [-1, 1]) { ell(d * 25, -60, 14, 18, "#fff", { lw: 3 }); ell(d * 25, -56, 7, 9, "#1a0f10", { lw: 0 }); line([[d * 45, -90], [d * 10, -78]], { lw: 5 }); } line([[-20, -25], [0, -15], [20, -25]], { lw: 5 });
  for (const d of [-1, 1]) line([[d * 70, -20], [d * 120, -60 - (o.punch && d > 0 ? 40 : 0)]], { lw: 9 }); ctx.restore(); }
// Innenraum mit Bett (Welt)
function room(t, o = {}) { ctx.fillStyle = "#d8c4a0"; ctx.fillRect(-3000, -3000, 6000, 3200); for (let x = -1500; x < 1500; x += 220) line([[x, -2400], [x, 0]], { lw: 6, stroke: "#b8a07a" });
  windowBox(400, -1500, 360, 420, o.night ? "#2a3048" : "#c8dce8", "#7a5a3a"); ground("#9a7a54", 0);
  rect(-760, -1050, 70, 220, "#f2e8d4", { lw: 4 }); if (!o.noCandle) { const f = 1 + 0.15 * Math.sin(t * 17); ell(-725, -1080, 18 * f, 34 * f, "#ffb84a", { lw: 0 }); ctx.save(); ctx.globalAlpha = 0.25; ell(-725, -1080, 160, 160, "#ffd27a", { lw: 0 }); ctx.restore(); } rect(-800, -830, 150, 20, "#6a4428", { lw: 4 }); }
function bed(x, y) { rect(x - 520, y - 300, 1040, 120, "#7a5030", { lw: 7 }); rect(x - 560, y - 520, 60, 520, "#6a4428", { lw: 6 }); rect(x + 500, y - 400, 60, 400, "#6a4428", { lw: 6 }); ell(x - 330, y - 340, 140, 60, "#f2ecdc", { lw: 6 }); }
function blanket(x, y, t, shiver = 0) { const d = shiver * Math.sin(t * 40) * 6; rrect(x - 140 + d, y - 400, 660, 160, 60, "#8aa0c0", { lw: 7 }); for (let k = 0; k < 3; k++) line([[x - 40 + k * 200 + d, y - 410], [x - 300 + k * 200 + d, y - 260]], { lw: 4, stroke: "#6a80a0" }); }
// Kind liegt im Bett (Kopf links)
function sickKid(t, x, y, o = {}) { ctx.save(); ctx.translate(x + 280, y - 330); ctx.rotate(-Math.PI / 2); kid(t, 0, 0, 0.9, { turn: 0, look: [0.6, 0], ...o }); ctx.restore(); }
function thermo(x, y, s, v) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-30, -300, 60, 300, 30, "#ffffff", { lw: 6 }); ell(0, 10, 50, 50, "#e3262b", { lw: 6 }); rect(-14, -260 * v, 28, 260 * v, "#e3262b", { lw: 0 }); ctx.restore(); }
function people(t, n, cols, gone, x0, y0, gap) { for (let k = 0; k < n; k++) { const x = x0 + (k % cols) * gap, y = y0 + Math.floor(k / cols) * gap * 1.3, g = gone(k); ctx.save(); ctx.globalAlpha = 1 - 0.8 * g;
  ell(x, y - 60, 26, 26, g > 0.5 ? "#9a948a" : "#f0c8a0", { lw: 5 }); rrect(x - 30, y - 34, 60, 80, 20, g > 0.5 ? "#9a948a" : ["#8a6a44", "#7a5a8a", "#a04a3a", "#5a7a4a"][k % 4], { lw: 5 }); ctx.restore(); } }

function hud(t) { if (t < T.s3 || t >= T.s16) return;
  const d = t < T.s5 ? 1 : t < T.s7 ? 3 : t < T.s12 ? 4 : t < T.s15 ? 6 : 9; if (t >= T.s6 && t < T.s7) return; hudBox("JAHR 1348", "TAG " + d, d >= 6 ? "#ff6a5a" : "#ffd24a"); }
// ===== Shots Video 69: Was passiert, wenn du 1348 die Pest bekommst? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0, SEPIA = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const SEP = 0.75;
const sickRoom = (t, o = {}) => { room(t, o); bed(0, 0); sickKid(t, 0, 0, o.kid || {}); blanket(0, 0, t, o.shiver || 0); };

// --- s0 Hook: krank im Bett, 1348 ---
S(0, T.s1, (t) => { SEPIA = SEP; head(t, [[0, -150, -520, 1.15], [T.s1, -200, -500, 1.35]]); sickRoom(t, { kid: { brow: 0.8, smile: -0.6, sweat: 1, pulse: 1, open: 0.7 }, shiver: 1 });
  screen(); comic("1348", 760, 1520, 150, -0.05, pop(t, 0.4), "#ffd24a"); });
// --- s1: mittelalterliche Stadt, Ratten, Gestank ---
S(T.s1, T.s2, (t) => { SEPIA = SEP; head(t, [[T.s1, 0, -700, 0.62], [T.s2, 150, -560, 0.85]]); town(t, { stink: 1 }); const c = walkPose(pose({ x: lerp(-500, 200, ramp(t, T.s1, T.s2)), y: 0, s: 1, turn: 0.4, blinkSeed: 3, smile: -0.3, brow: 0.4 }), t); drawChar(c, CAST.ich);
  rat(lerp(700, -700, ((t - T.s1) * 0.35) % 1), 40, 0.9, t, { run: 1, flip: 1 }); rat(lerp(-900, 900, ((t - T.s1) * 0.28 + 0.5) % 1), 120, 0.7, t, { run: 1 });
  screen(); if (t > T.s1 + 2.2) comic("PFUI! 🤢", 760, 700, 96, 0.06, pop(t, T.s1 + 2.2), "#9ac85a"); });
// --- s2: Händler erzählen vom Schwarzen Tod ---
S(T.s2, T.s3, (t) => { SEPIA = SEP; head(t, [[T.s2, 0, -560, 0.9], [T.s3, 60, -600, 1.1]]); town(t); rect(-450, -380, 900, 40, "#8a5a3a", { lw: 6 }); for (let k = 0; k < 5; k++) ell(-360 + k * 180, -420, 60, 40, ["#c84a3a", "#e8a03a", "#8ab04a"][k % 3], { lw: 5 });
  const h = pose({ x: 0, y: 0, s: 1, turn: 0.1, blinkSeed: 21, brow: 0.6, smile: -0.4, mo: 0.4 + 0.3 * Math.sin(t * 12) }); idle(h, t, 21); h.armR = { a: 1.4, b: 1.2, h: "open" }; drawChar(h, CAST.haendler);
  kid(t, -480, 0, 0.95, { turn: 0.5, look: [0.5, 0], browUp: 0.8, open: 1.3 }); const m = pose({ x: 470, y: 0, s: 1, turn: -0.4, blinkSeed: 22, look: [-0.5, 0], browUp: 0.6, open: 1.2 }); idle(m, t, 22); drawChar(m, CAST.oma);
  screen(); if (t > T.s3 - 1.6) comic("DER SCHWARZE TOD", 540, 680, 84, -0.03, pop(t, T.s3 - 1.6), "#1a1416"); });
// --- s3: Flohstich am Bein ---
S(T.s3, T.s4, (t) => { SEPIA = SEP; const u = ramp(t, T.s3, T.s3 + 1.5);
  if (u < 1) { view(-60, -300, 2.2); town(t); kid(t, 0, 0, 1, { smile: 0.2 }); flea(lerp(250, 40, eio(u)), lerp(-600, -150, eio(u)) - Math.sin(u * Math.PI) * 300, 0.5, t, { grin: 1 }); screen(); if (u > 0.85) comic("PIEKS!", 700, 1100, 100, 0.08, pop(t, T.s3 + 1.3), "#ff5a5a"); }
  else { view(0, -540, 1.1); town(t); kid(t, 0, 0, 1, { smile: 0.3, look: [0.3, 0], pose: (c) => { c.armL = { a: -1.4, b: -1.4, h: "open" }; c.armR = { a: 1.4, b: 1.4, h: "open" }; } }); ell(-40, -140, 12, 12, "#e3262b", { lw: 0 }); screen(); comic("NUR EIN FLOH 🤷", 540, 700, 80, -0.03, pop(t, T.s3 + 1.6), "#ffffff"); } });
// --- s4: der Floh saß auf einer kranken Ratte ---
S(T.s4, T.s5, (t) => { SEPIA = SEP; screen(); ctx.fillStyle = "#e8dcc4"; ctx.fillRect(0, 0, W, H); const u = ramp(t, T.s4 + 1.4, T.s5 - 0.6);
  rat(330, 1150, 1.6, t, { sick: 1 }); if (t > T.s4 + 0.3) comic("KRANKE RATTE", 330, 760, 64, -0.05, pop(t, T.s4 + 0.3), "#8a8a80");
  ctx.save(); ctx.translate(840, 1500); ctx.scale(0.55, 0.55); kid(t, 0, 0, 1, { turn: -0.3, look: [-0.6, -0.2], browUp: u > 0.9 ? 0.8 : 0 }); ctx.restore();
  flea(lerp(380, 820, u), lerp(1000, 1350, u) - Math.sin(u * Math.PI) * 500, 0.7, t, { grin: 1, rot: u * 6.28 });
  if (u >= 1) { bact(840, 900, 80, t); comic("🦠 PEST!", 840, 700, 90, 0.05, pop(t, T.s5 - 0.6), "#7ac85a"); } });
// --- s5: Tag 3 – Fieber, Schüttelfrost ---
S(T.s5, T.s6, (t) => { SEPIA = SEP; head(t, [[T.s5, 0, -560, 0.95], [T.s6, -150, -520, 1.25]]); sickRoom(t, { kid: { brow: 0.8, smile: -0.6, sweat: 1, pulse: 1, open: 0.6, mo: 0.3 }, shiver: 1 }); SHAKE = 0.12;
  screen(); thermo(880, 1200, 1.3, lerp(0.3, 0.95, ramp(t, T.s5 + 0.5, T.s6 - 0.5))); if (t > T.s5 + 1.2) comic("🔥 FIEBER", 300, 700, 86, -0.05, pop(t, T.s5 + 1.2), "#ff6a4a"); });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { SEPIA = SEP; view(-120, -520, 1.15); room(t); bed(0, 0); sickKid(t, 0, 0, { smile: 0.6, look: [0.4, 0.3], pose: (c) => { c.armR = { a: 1.6, b: 0.4, h: "point" }; } }); blanket(0, 0, t);
  GRAY = 1 - ramp(t, T.weiter - 0.2, T.weiter + 0.1); aboCard(t, T.s6); WHITE = flash(t, T.s6, 0.3, 0.9) + flash(t, T.weiter, 0.3, 0.8); });
// --- s7: Tag 4 – Beule unter dem Arm ---
S(T.s7, T.s8, (t) => { SEPIA = SEP; head(t, [[T.s7, -60, -620, 1.2], [T.beule, -60, -620, 1.6], [T.s8, -60, -640, 1.7]]); room(t); const b = eio(ramp(t, T.beule - 0.3, T.ei + 0.3));
  kid(t, -60, 0, 1, { smile: -0.5, brow: 0.7, look: [-0.5, 0.2], bump: 0.4 + b * 0.9, pose: (c) => { c.armR = { a: 2.4, b: 0.3, h: "open" }; } });
  screen(); if (t > T.ei) emoji("🥚", 820, 820, 110, pop(t, T.ei)); if (t > T.beulenp) comic("BEULENPEST", 540, 1560, 96, -0.03, pop(t, T.beulenp), "#ff6a4a"); });
// --- s8: Arzt kommt – kennt keine Bakterien ---
S(T.s8, T.s9, (t) => { SEPIA = SEP; head(t, [[T.s8, 200, -560, 0.95], [T.s9, 250, -600, 1.15]]); sickRoom(t, { kid: { brow: 0.6, smile: -0.4 } });
  const m = pose({ x: 500, y: 0, s: 1.05, turn: -0.3, blinkSeed: 31, look: [-0.5, 0.2], brow: 0.3, smile: 0.1 }); idle(m, t, 31); m.armR = { a: 0.6, b: 1.5, h: "fist" }; m.extra = (R, AL, AR, hx, hy) => { rect(hx - 70, hy - 160, 140, 110, "#1a1416", { lw: 5 }); rect(hx - 120, hy - 60, 240, 24, "#1a1416", { lw: 5 }); }; drawChar(m, CAST.medicus);
  screen(); if (t > T.bakt) { thought(780, 640, 420, 300, "", 10, pop(t, T.bakt)); bact(780, 640, 80, t); comic("???", 900, 520, 70, 0.1, pop(t, T.bakt + 0.3), "#ffffff"); } });
// --- s9: stinkende Luft, Kräuter, Aderlass ---
S(T.s9, T.s10, (t) => { SEPIA = SEP; head(t, [[T.s9, 200, -600, 1.05], [T.s10, 160, -620, 1.25]]); sickRoom(t, { kid: { brow: 0.6, smile: -0.5 } });
  const m = pose({ x: 500, y: 0, s: 1.05, turn: -0.3, blinkSeed: 31, look: [-0.5, 0.2], smile: 0.3 }); idle(m, t, 31); m.armR = { a: 1.8, b: 0.6, h: "fist" }; drawChar(m, CAST.medicus);
  if (t > T.kraeuter) { rect(300, -360, 120, 60, "#5a3a26", { lw: 5 }); for (let k = 0; k < 4; k++) { const y = -380 - ((t * 140 + k * 100) % 400); ctx.save(); ctx.globalAlpha = 0.6; ell(350 + Math.sin(t * 3 + k) * 40, y, 50, 30, "#d8d0c0", { lw: 0 }); ctx.restore(); } }
  screen(); if (t > T.luft) comic("„SCHLECHTE LUFT!“", 540, 680, 74, -0.03, pop(t, T.luft), "#9ac85a"); if (t > T.ader) comic("🩸 ADERLASS", 540, 1560, 80, 0.03, pop(t, T.ader), "#e3262b"); });
// --- s10: hilft nichts – Bakterien lachen ---
S(T.s10, T.s11, (t) => { SEPIA = SEP; screen(); ctx.fillStyle = "#2a3a2a"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 7; k++) bact(160 + (k % 3) * 380 + (k > 5 ? 190 : 0), 620 + Math.floor(k / 3) * 380, 110, t * 1.3);
  comic("HAHA! 😂", 540, 1560, 110, -0.04, pop(t, T.s10 + 0.2), "#9ac85a"); });
// --- s11: Vogelmaske erst viel später ---
S(T.s11, T.s12, (t) => { SEPIA = SEP; head(t, [[T.s11, 0, -560, 1.0], [T.s12, 0, -620, 1.3]]); town(t);
  const m = pose({ x: 0, y: 0, s: 1.1, turn: 0.15, blinkSeed: 41 }); idle(m, t, 41); m.extra = (R, AL, AR, hx, hy) => { rect(hx - 80, hy - 190, 160, 120, "#1a1416", { lw: 5 }); rect(hx - 140, hy - 80, 280, 26, "#1a1416", { lw: 5 }); ell(hx, hy - 10, 105, 110, "#2a2226", { lw: 6 }); for (const d of [-1, 1]) ell(hx + d * 40, hy - 30, 30, 30, "#c8d8e0", { lw: 6 }); shape([[hx - 30, hy + 20], [hx + 40, hy + 10], [hx + 230, hy + 170], [hx, hy + 70]], "#d8c8a8", { lw: 6 }); }; drawChar(m, CAST.medicus);
  screen(); if (t > T.maske) { ctx.save(); ctx.translate(820, 640); ctx.rotate(-0.15); const a = pop(t, T.maske); ctx.scale(a, a); rrect(-170, -70, 340, 140, 20, "#ffffff00", { lw: 10, stroke: "#e3262b" }); text("1348 ✖", 0, 6, 70, { font: "Nunito", weight: "900", fill: "#e3262b" }); ctx.restore(); }
  if (t > T.spaeter) { ctx.save(); ctx.translate(260, 1500); ctx.rotate(0.1); const a = pop(t, T.spaeter); ctx.scale(a, a); rrect(-170, -70, 340, 140, 20, "#ffffff00", { lw: 10, stroke: "#3a9a4a" }); text("1619 ✔", 0, 6, 70, { font: "Nunito", weight: "900", fill: "#3a9a4a" }); ctx.restore(); } });
// --- s12: Tag 6 – die Hälfte (Münzwurf) ---
S(T.s12, T.s13, (t) => { SEPIA = SEP; head(t, [[T.s12, -250, -480, 1.4], [T.s13, -250, -470, 1.7]]); room(t, { night: 1 }); DARK = 0.3; bed(0, 0); sickKid(t, 0, 0, { brow: 0.4, smile: -0.4, open: 0.4, sweat: 0.5 }); blanket(0, 0, t);
  screen(); const a = pop(t, T.haelfte - 0.3); if (a > 0) { ctx.save(); ctx.translate(540, 700); ctx.scale(a * Math.abs(Math.cos(t * 9)), a); ell(0, 0, 130, 130, "#e8c04a", { lw: 8 }); text("50 %", 0, 6, 70, { font: "Nunito", weight: "900", fill: "#6a4a1a" }); ctx.restore(); } });
// --- s13: leere Straßen ---
S(T.s13, T.s14, (t) => { SEPIA = SEP; head(t, [[T.s13, -200, -700, 0.6], [T.s14, 200, -700, 0.72]]); town(t); DARK = 0.15;
  for (const [x, y] of [[-590, -930], [-350, -1050], [560, -940]]) { ell(x + 45, y + 55, 28, 28, "#f0c8a0", { lw: 4 }); ell(x + 38, y + 50, 6, 8, "#1a0f10", { lw: 0 }); ell(x + 56, y + 50, 6, 8, "#1a0f10", { lw: 0 }); }
  for (let k = 0; k < 3; k++) { const u = ((t * 0.4 + k / 3) % 1); emoji("🍂", lerp(-900, 900, u), -200 + Math.sin(u * 12) * 60, 60); }
  screen(); if (t > T.leer) comic("LEER…", 540, 700, 110, -0.03, pop(t, T.leer), "#ffffff"); });
// --- s14: jeder dritte Mensch in Europa ---
S(T.s14, T.s15, (t) => { SEPIA = SEP; screen(); ctx.fillStyle = "#e8dcc4"; ctx.fillRect(0, 0, W, H); const g = ramp(t, T.dritte - 0.2, T.dritte + 0.8);
  people(t, 30, 6, (k) => (k % 3 === 2 ? g : 0), 190, 620, 140); if (t > T.europa) comic("GANZ EUROPA", 540, 470, 80, -0.03, pop(t, T.europa), "#6a4a1a"); if (t > T.dritte) comic("JEDER DRITTE", 540, 1580, 100, 0.03, pop(t, T.dritte), "#e3262b"); });
// --- s15: du überlebst ---
S(T.s15, T.s16, (t) => { SEPIA = SEP * (1 - 0.3 * ramp(t, T.ueberl - 0.5, T.s16)); head(t, [[T.s15, 0, -560, 1.0], [T.s16, -120, -560, 1.25]]); room(t); bed(0, 0); const up = ramp(t, T.ueberl - 0.6, T.ueberl);
  if (up < 1) { sickKid(t, 0, 0, { smile: 0.2, open: 0.8 }); blanket(0, 0, t); } else { blanket(0, 0, t); kid(t, -200, -300, 0.95, { smile: 1, teeth: 1, pose: thumbs }); }
  screen(); thermo(880, 1200, 1.3, lerp(0.95, 0.35, ramp(t, T.s15 + 0.3, T.s15 + 2))); if (t > T.ueberl) comic("ÜBERLEBT! 🎉", 540, 700, 100, -0.04, pop(t, T.ueberl), "#4ac87a"); });
// --- s16: Heute – weißer Blitz, moderne Klinik ---
S(T.s16, T.s17, (t) => { WHITE = flash(t, T.s16, 0.5, 1); head(t, [[T.s16, 0, -560, 1.0], [T.s17, 60, -600, 1.15]]); ctx.fillStyle = "#dff2f8"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#c8dce4", 0);
  rect(-700, -1350, 520, 360, "#ffffff", { lw: 6 }); text("➕", -440, -1170, 160, {}); const d = pose({ x: 260, y: 0, s: 1.05, turn: -0.3, blinkSeed: 51, look: [-0.4, 0], smile: 0.7 }); idle(d, t, 51); d.armR = { a: 1.2, b: 1.6, h: "thumb" }; drawChar(d, CAST.aerztin);
  kid(t, -260, 0, 1, { sp: CAST.heute, smile: 0.8, look: [0.4, 0] }); screen(); comic("HEUTE", 540, 680, 120, -0.04, pop(t, T.s16 + 0.2), "#3a8ad8"); if (t > T.todes) comic("KEIN TODESURTEIL", 540, 1560, 80, 0.03, pop(t, T.todes), "#4ac87a"); });
// --- s17: Antibiotika gegen Bakterien ---
S(T.s17, T.s18, (t) => { screen(); ctx.fillStyle = "#e8f6ff"; ctx.fillRect(0, 0, W, H); const hit = t > T.anti + 0.4;
  capsule(lerp(200, 420, ramp(t, T.anti, T.anti + 0.4)), 1100, 1.5, t, { punch: hit, rot: 0.2 }); bact(760, 1000, 150, t, { dead: hit }); if (hit) comic("POW!", 680, 760, 110, 0.1, pop(t, T.anti + 0.4), "#ff9a2a");
  if (t > T.anti) comic("💊 ANTIBIOTIKA", 540, 1600, 88, -0.03, pop(t, T.anti), "#3a8ad8"); });
// --- s18: gibt es noch, sehr selten ---
S(T.s18, T.s19, (t) => { screen(); ctx.fillStyle = "#123a5a"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, 1000); ctx.rotate(t * 0.15); ell(0, 0, 360, 360, "#3a8ad8", { lw: 8 });
  for (const [a, r] of [[0.5, 180], [2.2, 240], [4, 120], [5.2, 260]]) ell(Math.cos(a) * r, Math.sin(a) * r, 110, 80, "#4ac87a", { lw: 6, rot: a }); ctx.restore();
  for (const [x, y, k] of [[640, 1120, 0], [400, 860, 1]]) { if (t > T.selten + k * 0.4) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8); ell(x, y, 18, 18, "#ff4a3a", { lw: 4 }); ctx.restore(); } }
  if (t > T.selten) comic("SEHR SELTEN", 540, 1560, 96, -0.03, pop(t, T.selten), "#ffd24a"); });
// --- s19: damals vs. heute ---
S(T.s19, T.s20, (t) => { screen(); const u = eio(ramp(t, T.s19, T.tabl)); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 540, H); ctx.clip(); ctx.filter = "sepia(0.8)"; ctx.save(); ctx.translate(270, 1500); ctx.scale(0.35, 0.35); town(t); ctx.restore(); ctx.filter = "none"; ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(540, 0, 540, H); ctx.clip(); ctx.fillStyle = "#e8f6ff"; ctx.fillRect(540, 0, 540, H); ctx.restore(); line([[540, 0], [540, H]], { lw: 10 });
  comic("DAMALS", 270, 640, 76, -0.04, pop(t, T.s19 + 0.2), "#c8a070"); comic("HEUTE", 810, 640, 76, 0.04, pop(t, T.tabl - 0.4), "#3a8ad8");
  if (t > T.tabl) { const a = pop(t, T.tabl); ctx.save(); ctx.translate(810, 1150); ctx.scale(a, a); rrect(-200, -130, 400, 260, 26, "#ffffff", { lw: 7 }); for (let k = 0; k < 6; k++) ell(-120 + (k % 3) * 120, -50 + Math.floor(k / 3) * 100, 40, 30, "#e3262b", { lw: 4 }); ctx.restore(); } });
// --- s20: Outro ---
S(T.s20, T.ende + 1, (t) => { view(0, -560, 1.0); ctx.fillStyle = "#dff2f8"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#c8dce4", 0);
  kid(t, 0, 0, 1, { sp: CAST.heute, smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[400, 880], [540, 1000], [540, 900], [540, 1000], [540, 1100], [400, 950], [400, 950], [540, 900], [540, 950], [540, 950], [540, 1000], [540, 900], [400, 900], [540, 900], [540, 1000], [540, 900], [540, 900], [540, 1000], [540, 1000], [540, 1000], [540, 900]];
SHOTS.forEach((sh, i) => (sh.f = FOC[i]));
// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; GRAY = 0; SEPIA = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  // Bildwechsel alle ~1,8 s: neuer Ausschnitt (Zoom/Schwenk um den Fokus) + leichte Fahrt – als Vektor-Transform
  const BD = (sh.b - sh.a) / Math.max(1, Math.round((sh.b - sh.a) / 1.8)), bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0], [1.22, -0.02], [1.08, 0.015], [1.32, 0]][bk % 4], bz = FR[0] * (1 + 0.05 * bu), ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
  BASE = [ca, sa, -sa, ca, fx - ca * fx + sa * fy, fy - sa * fx - ca * fy];
  ctx.save(); screen(); sh.fn(t, lt, sh.b - sh.a); ctx.restore(); BASE = [1, 0, 0, 1, 0, 0];
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = GRAY > 0 ? `grayscale(${GRAY.toFixed(2)})` : HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  if (SEPIA > 0) main.filter = (main.filter === "none" ? "" : main.filter + " ") + `sepia(${SEPIA.toFixed(2)}) saturate(0.85)`;
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
