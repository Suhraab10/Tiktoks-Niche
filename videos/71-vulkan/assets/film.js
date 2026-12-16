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
// ===== Video 68: Zu viel Wasser – Helfer =====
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

// ===== Küche (Welt: Boden y=0) =====
CAST.ich = { ...CAST.max, top: "#3f86d8", topStyle: "hoodie", pattern: null, pants: "#3a4a6a" };
CAST.arzt = { ...CAST.lehrer, top: "#f4f6f8", topStyle: "jacket" };
CAST.laeufer = { ...CAST.tim, top: "#f2c94a", topStyle: "tee", pants: "#2a3a5a" };
function kitchen(t) { ctx.fillStyle = "#bfe3f5"; ctx.fillRect(-3000, -3000, 6000, 3200);
  for (let x = -1500; x < 1500; x += 110) for (let y = -1100; y < -600; y += 110) rect(x + 4, y + 4, 102, 102, (Math.floor(x / 110) + Math.floor(y / 110)) % 2 ? "#e9f6fb" : "#d6eef8", { lw: 2.5 });
  windowBox(-640, -1650, 420, 480, "#9fd8f0", "#ffffff"); ell(-430, -1560, 60, 60, "#ffe27a", { lw: 0 }); cloud(-520, -1400, 0.5, "#ffffff");
  rrect(380, -1500, 340, 1500, 30, "#f4f7fa", { lw: 6 }); line([[400, -900], [700, -900]], { lw: 5 }); rect(660, -1250, 20, 160, "#9aa6b2", { lw: 3 }); rect(660, -820, 20, 160, "#9aa6b2", { lw: 3 });
  ground("#e8c99a", 0); }
function table(x, w = 900) { rect(x - w / 2, -340, w, 44, "#b8784a", { lw: 6 }); rect(x - w / 2 + 30, -296, 40, 296, "#9a6038", { lw: 5 }); rect(x + w / 2 - 70, -296, 40, 296, "#9a6038", { lw: 5 }); }
function bottle(x, y, s = 1, lvl = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(-42, -230, 84, 230, 26, "#dff3ff", { lw: 5 }); ctx.save(); ctx.beginPath(); ctx.rect(-40, -230 * lvl, 80, 230 * lvl); ctx.clip(); rrect(-40, -228, 80, 226, 24, "#5ab8f0", { lw: 0 }); ctx.restore();
  rect(-44, -150, 88, 56, "#3a8ad8", { lw: 4 }); text("💧", 0, -122, 34, {}); rect(-18, -268, 36, 40, "#2a6ab8", { lw: 4 }); ctx.restore(); }
function glass(x, y, s = 1, lvl = 0.7) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape([[-50, -140], [50, -140], [40, 0], [-40, 0]], "#e8f6ff", { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(-60, -140 * lvl, 120, 140 * lvl); ctx.clip(); shape([[-48, -138], [48, -138], [39, -2], [-39, -2]], "#5ab8f0", { lw: 0 }); ctx.restore(); ctx.restore(); }
// Kind; o.drink 0..1 = Flasche am Mund, o.dizzy = Schwindel
function kid(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0.25, blinkSeed: 3, look: o.look || [0.2, 0], smile: o.smile ?? 0.4, brow: o.brow || 0, browUp: o.browUp || 0, open: o.open ?? 1, mo: o.mo || 0, teeth: o.teeth || 0, sweat: o.sweat || 0, blush: o.blush || 0 });
  idle(c, t, 3); if (o.drink) { const d = o.drink; c.armR = { a: lerp(0.3, 2.3, d), b: lerp(0.2, 1.9, d), h: "fist" }; c.tilt -= 0.25 * d; c.look = [0.3, -0.6 * d]; c.mo = 0.5; }
  if (o.dizzy) { c.tilt += Math.sin(t * 5) * 0.12 * o.dizzy; c.lean += Math.sin(t * 3.3) * 0.08 * o.dizzy; }
  if (o.pose) o.pose(c);
  c.extra = (R, AL, AR, hx, hy) => { if (o.drink || o.hold) bottle(AR.w[0], AR.w[1] + 40, 0.55, o.lvl ?? 0.6, o.drink ? lerp(0, 2.3, o.drink) : 0);
    if (o.dizzy) for (let k = 0; k < 3; k++) { const a = t * 4 + k * 2.1; emoji("💫", hx + Math.cos(a) * 150, hy - 150 + Math.sin(a) * 40, 60, o.dizzy); }
    if (o.green) { ctx.save(); ctx.globalAlpha = 0.35 * o.green; ell(hx, hy + 10, 95, 105, "#7ac85a", { lw: 0 }); ctx.restore(); }
    if (o.lamp) { const on = Math.sin(t * 14) > 0; ell(hx, hy - 175, 34, 34, on ? "#ff4a3a" : "#7a2a2a", { lw: 5 }); if (on) { ctx.save(); ctx.globalAlpha = 0.35; ell(hx, hy - 175, 70, 70, "#ff4a3a", { lw: 0 }); ctx.restore(); } }
    if (o.pulse) { const p = 0.5 + 0.5 * Math.sin(t * 12); ctx.save(); ctx.globalAlpha = o.pulse * p; for (const d of [-1, 1]) line([[hx + d * 110, hy - 120], [hx + d * 160, hy - 160]], { lw: 10, stroke: "#ff3a3a" }); ctx.restore(); } };
  drawChar(c, CAST.ich); return c; }

// ===== Körper-Innenwelt (Bildschirmraum) =====
function kidney(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 6); ctx.scale(s * (o.flip ? -1 : 1), s);
  shape([[-60, -150], [40, -160], [100, -90], [95, 40], [50, 150], [-50, 150], [-100, 60], [-40, 10], [-40, -30], [-100, -70]], "#c8504a", { lw: 7 });
  ctx.scale(o.flip ? -1 : 1, 1); const sw = o.sweat || 0;
  for (const d of [-1, 1]) { ell(d * 30, -40, 20, 24, "#fff", { lw: 4 }); ell(d * 30 + 4, -36, 9, 11, "#1a0f10", { lw: 0 }); line([[d * 50, -80 - sw * 10], [d * 12, -72 + sw * 12 * (d)]], { lw: 5 }); }
  if (sw > 0.3) line([[-25, 30], [0, 18], [25, 30]], { lw: 6 }); else line([[-25, 20], [0, 36], [25, 20]], { lw: 6 });
  if (sw > 0) for (let k = 0; k < 3; k++) { const u = (t * 1.5 + k / 3) % 1; ell(70 + k * 10, -110 + u * 120, 10, 14, "#8fd8ff", { lw: 3 }); }
  ctx.restore(); }
function blood(t, dil = 0) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc("#b8323a", "#d88a96", dil)); g.addColorStop(1, mixc("#7a1a24", "#b8687a", dil)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 18; k++) { const x = ((hash(k, 1) * W + t * (120 + hash(k, 2) * 160)) % (W + 300)) - 150, y = hash(k, 3) * H; ctx.save(); ctx.globalAlpha = 0.85; ell(x, y, 70, 30, "#e2464e", { lw: 5, rot: hash(k, 4) * 3 }); ell(x, y, 34, 12, "#b8323a", { lw: 0, rot: hash(k, 4) * 3 }); ctx.restore(); } }
function salt(x, y, s, sad = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.15); rrect(-50, -50, 100, 100, 14, "#ffffff", { lw: 6 });
  ell(-18, -10, 8, 10, "#1a0f10", { lw: 0 }); ell(18, -10, 8, 10, "#1a0f10", { lw: 0 }); if (sad) line([[-16, 28], [0, 18], [16, 28]], { lw: 5 }); else line([[-16, 18], [0, 28], [16, 18]], { lw: 5 }); ctx.restore(); }
function drop(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape([[0, -60], [30, -10], [34, 20], [0, 45], [-34, 20], [-30, -10]], "#6ac4f4", { lw: 5 }); ell(-10, 0, 8, 14, "#ffffff", { lw: 0 }); ctx.restore(); }
function cell(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y); const w = 1 + 0.03 * Math.sin(t * 4 + x);
  ell(0, 0, r * w, r / w, o.col || "#f2a0b4", { lw: 7 }); ell(r * 0.25, -r * 0.2, r * 0.28, r * 0.26, "#c8607a", { lw: 4 });
  for (const d of [-1, 1]) { ell(d * r * 0.25 - r * 0.1, r * 0.1, 12, 15, "#1a0f10", { lw: 0 }); } if (o.worried) ell(-r * 0.1, r * 0.4, 14, 10, "#1a0f10", { lw: 0 }); else line([[-r * 0.3, r * 0.35], [-r * 0.1, r * 0.45], [r * 0.1, r * 0.35]], { lw: 5 });
  ctx.restore(); }
function brain(x, y, s, t, o = {}) { const sw = o.swell || 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 330, 290, "#f2ead8", { lw: 10 }); ell(0, 0, 300, 262, "#e0d4bc", { lw: 0 });
  const k = 0.72 + 0.28 * sw + (sw > 0.6 ? 0.015 * Math.sin(t * 20) : 0); ctx.save(); ctx.scale(k * 1.05, k);
  ell(0, 0, 280, 240, "#f4a0b0", { lw: 7 }); line([[0, -240], [0, 240]], { lw: 6 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 120 + (i % 3) * 40; line([[Math.cos(a) * r, Math.sin(a) * r * 0.8], [Math.cos(a + 0.4) * (r - 50), Math.sin(a + 0.4) * (r - 50) * 0.8], [Math.cos(a + 0.8) * r, Math.sin(a + 0.8) * r * 0.8]], { lw: 5, stroke: "#c8607a" }); }
  for (const d of [-1, 1]) { ell(d * 80, -20, 30, 36, "#fff", { lw: 5 }); ell(d * 80, -14, 14, 18, "#1a0f10", { lw: 0 }); line([[d * 120, -80 - sw * 20], [d * 45, -70 + sw * 15]], { lw: 6 }); }
  if (sw > 0.5) ell(0, 90, 30, 24, "#1a0f10", { lw: 0 }); else line([[-40, 80], [0, 100], [40, 80]], { lw: 6 }); ctx.restore();
  if (sw > 0.85) { ctx.save(); ctx.globalAlpha = 0.6; for (const d of [-1, 1]) line([[d * 300, -80], [d * 340, -130]], { lw: 8, stroke: "#ff3a3a" }); ctx.restore(); }
  ctx.restore(); }

// ===== Vulkan-Welt (Weltkoordinaten: Lava-Oberfläche bei y = 0) =====
const LAVA = { hot: "#ffcf3a", mid: "#ff7a1a", deep: "#c8321a", crust: "#2a120e", rock: "#3a2422", rock2: "#1e1416" };
const lin = (x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const rad = (x, y, r0, r1, stops) => { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
function glowLine(pts, w, t, o = {}) { line(pts, { lw: w * 2.6, stroke: "rgba(255,110,20,0.28)", wob: 0 }); line(pts, { lw: w, stroke: o.col || "#ff6a10", wob: 0.6 });
  ctx.save(); ctx.setLineDash([w * 2.2, w * 1.6]); ctx.lineDashOffset = -t * (o.speed || 90); line(pts, { lw: w * 0.45, stroke: "#ffe08a", wob: 0 }); ctx.restore(); }
// Nachthimmel mit Aschewolken, von unten rot angeleuchtet
function volcSky(t, dark = 0) { ctx.fillStyle = lin(0, -3200, 0, 300, [[0, "#0c0610"], [0.5, mixc("#3a0e18", "#1e0810", dark)], [0.85, mixc("#8a2a16", "#4a1410", dark)], [1, mixc("#e8641a", "#7a2410", dark)]]); ctx.fillRect(-4000, -4000, 8000, 4400);
  for (let k = 0; k < 8; k++) { const x = -2000 + k * 560 + Math.sin(t * 0.25 + k) * 80, y = -1700 - hash(k, 7) * 900, w = 420 + hash(k, 8) * 300;
    ell(x, y, w, w * 0.38, "#24161c", { lw: 0, alpha: 0.9 }); ell(x + 30, y + w * 0.22, w * 0.8, w * 0.14, "#c8461a", { lw: 0, alpha: 0.22 }); } }
// Lavasee: heiße Grundschicht, dunkle Krustenplatten (Lücken = glühende Risse), Hitzeflecken, Spritzer
function lavaBack(t, wide = 2600) { ctx.fillStyle = lin(0, -10, 0, 900, [[0, "#fff0b0"], [0.06, "#ffc23a"], [0.35, "#ff6a10"], [1, "#a81a08"]]); ctx.fillRect(-wide, -10, wide * 2, 1600);
  let y = 4; for (let r = 0; r < 10; r++) { const h = 12 + r * r * 5, w0 = 80 + r * 52, sp = (r % 2 ? 16 : -12) * (0.6 + hash(r, 9));
    let x = -wide - w0 * 2 + (((t * sp + r * 177) % w0) + w0) % w0, i = 0;
    while (x < wide) { const j = hash(r * 131 + i, 3, 1), w = w0 * (0.55 + j * 0.9), g = 7 + h * 0.2, dy = (hash(r, i, 4) - 0.5) * h * 0.35; i++;
      if (j > 0.2) shape([[x + g, y + g * 0.6 + dy], [x + w * (0.3 + j * 0.3), y + dy * 0.5], [x + w - g, y + g + dy], [x + w - g * 0.4, y + h * (0.4 + j * 0.3)], [x + w - g * 1.2, y + h - g * 0.4], [x + w * (0.65 - j * 0.3), y + h + dy * 0.4], [x + g * 0.5, y + h - g], [x, y + h * 0.45]],
        j > 0.85 ? "#5a1e10" : LAVA.crust, { lw: 2 + r * 0.4, stroke: "#ff8a2a", wob: 0.8 });
      x += w; }
    y += h * 0.92; }
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 8; k++) { const x = -1200 + hash(k, 4) * 2400, yy = 30 + hash(k, 6) * 420, p = (t * 0.45 + hash(k, 5)) % 1, r = 80 + yy * 0.3;
    ctx.globalAlpha = 0.55 * Math.sin(p * Math.PI); ctx.fillStyle = rad(x, yy, 0, r, [[0, "#fff2b0"], [0.4, "#ffa020"], [1, "rgba(255,90,10,0)"]]); ctx.fillRect(x - r, yy - r, r * 2, r * 2);
    if (p > 0.55) { const q = (p - 0.55) / 0.45; ctx.globalAlpha = 1 - q * 0.6; for (let d = 0; d < 6; d++) { const an = -Math.PI / 2 + (d - 2.5) * 0.3, v = 140 + d * 25; ell(x + Math.cos(an) * v * q, yy + Math.sin(an) * v * q * 1.6 + 420 * q * q, 10, 10, "#ffd24a", { lw: 0 }); } } }
  ctx.globalAlpha = 0.5; ctx.fillStyle = lin(0, 0, 0, -700, [[0, "rgba(255,120,30,0.9)"], [1, "rgba(255,120,30,0)"]]); ctx.fillRect(-wide, -700, wide * 2, 700); ctx.restore(); }
// vorderes Lava-Band: verdeckt die Füße einer Figur, die ein Stück einsinkt
function lavaFront(t, x, sink = 0, w = 260) { if (sink <= 0) return; const ry = sink / 2 + 26, cy = -sink / 2 + 14;
  ell(x, cy, w * 0.78, ry, lin(0, cy - ry, 0, cy + ry, [[0, "#fff0b0"], [0.25, "#ffb02a"], [1, "#ff6a10"]]), { lw: 0, wob: 0.8 });
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI + t * 0.4; ell(x + Math.cos(a) * w * 0.55, cy + Math.sin(a) * ry * 0.5 + 8, 34, 10, LAVA.crust, { lw: 2, stroke: "#ff8a2a" }); }
  line(ellPts(x, cy - ry * 0.55, w * 0.62, 12, 0, 18).slice(9, 18), { lw: 5, stroke: "#fff6c8", alpha: 0.8 });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.45; ell(x, -sink, w, 40, "#ffb02a", { lw: 0 }); ctx.restore(); }
// Kraterwände: Basalt, von unten glühend angeleuchtet, Lavaadern + Lavafall
function craterWalls(t) { for (const d of [-1, 1]) { const P = [[d * 4000, -2600], [d * 900, -2600], [d * 820, -1900], [d * 960, -1500], [d * 800, -1050], [d * 900, -600], [d * 740, -240], [d * 860, 40], [d * 4000, 40]];
    shape(P, lin(0, 40, 0, -2400, [[0, "#d8561a"], [0.1, "#6a2618"], [0.35, "#2e1816"], [1, "#120c10"]]), { lw: 8, stroke: "#0e0808" });
    for (let k = 0; k < 7; k++) { const y = -2300 + k * 330; line([[d * (870 + hash(k, d + 3) * 60), y], [d * (1300 + k * 40), y + 60], [d * 2200, y + 20]], { lw: 5, stroke: "#0e0808" }); }
    glowLine([[d * 900, -1480], [d * 1000, -1250], [d * 960, -1020], [d * 1080, -760]], 9, t, { speed: 40 }); }
  // Lavafall an der linken Wand
  const fx = -870; shape([[fx - 40, -1100], [fx + 30, -1100], [fx + 70, -620], [fx + 60, -250], [fx + 90, 0], [fx - 90, 0], [fx - 50, -250], [fx - 70, -620]], lin(0, -1100, 0, 0, [[0, "#ff6a10"], [0.5, "#ffb02a"], [1, "#fff0b0"]]), { lw: 4, stroke: "#ffcf3a" });
  ctx.save(); ctx.setLineDash([60, 90]); ctx.lineDashOffset = -t * 260; line([[fx - 10, -1080], [fx + 30, -620], [fx + 20, -250], [fx + 20, 0]], { lw: 14, stroke: "#fff6c8", wob: 0 }); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35; ell(fx, -10, 260, 70, "#ffb02a", { lw: 0 }); ctx.restore(); }
function craterScene(t, o = {}) { volcSky(t, o.dark || 0); craterWalls(t); lavaBack(t); }
// Glutfunken (Bildschirmraum, über allem)
function embers(t, n = 34, a = 1) { screen(); ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < n; k++) { const sp = 0.08 + hash(k, 2) * 0.12, u = (t * sp + hash(k, 3)) % 1, x = hash(k, 1) * W + Math.sin(t * 1.3 + k) * 40, y = H * 1.05 - u * H * 1.15, r = 3 + hash(k, 4) * 6;
    ctx.globalAlpha = a * (1 - u) * (0.6 + 0.4 * Math.sin(t * 9 + k)); ell(x, y, r * 2.4, r * 2.4, "#ff6a10", { lw: 0, wob: 0 }); ell(x, y, r, r, "#ffe08a", { lw: 0, wob: 0 }); } ctx.restore(); }
// Kraterrand: Fels links, gegenüber die Kraterwand, unten der Lavasee
function rimScene(t) { volcSky(t);
  shape([[150, -80], [700, -170], [1500, -120], [3000, -180], [3000, 700], [150, 700]], lin(0, 600, 0, -180, [[0, "#c8481a"], [0.35, "#4a1c16"], [1, "#1a1214"]]), { lw: 8, stroke: "#0e0808" });
  ctx.save(); ctx.beginPath(); ctx.rect(150, 0, 4000, 3000); ctx.clip(); ctx.translate(0, 600); lavaBack(t, 4000); ctx.restore();
  glowLine([[900, -140], [960, 120], [900, 380], [980, 600]], 8, t, { speed: 40 });
  shape([[-4000, 0], [80, 0], [160, 40], [230, 500], [190, 1400], [-4000, 1400]], lin(300, 0, -400, 0, [[0, "#7a2c18"], [0.3, "#3a2422"], [1, "#24181a"]]), { lw: 8, stroke: "#0e0808" });
  line([[-600, 2], [80, 2], [160, 42], [230, 500]], { lw: 7, stroke: "#ff8a2a", alpha: 0.7 }); }
// Vulkan von außen (Bildschirmraum), z = Zoom auf den Krater, calm = ohne Lava
function volcanoExt(t, o = {}) { screen(); const z = o.z || 1; ctx.fillStyle = lin(0, 0, 0, H, [[0, "#0a0610"], [0.55, "#3a1020"], [0.8, "#8a2a18"], [1, "#2a1010"]]); ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 30; k++) ell(hash(k, 1) * W, hash(k, 2) * 600, 2.5, 2.5, "#fff", { lw: 0, alpha: 0.5 + 0.5 * Math.sin(t * 2 + k) });
  ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760); const cx = 540, cy = 760;
  shape([[-200, 1500], [-40, 1180], [160, 1260], [300, 1500]], "#1a0e14", { lw: 0 }); shape([[760, 1500], [980, 1150], [1200, 1300], [1300, 1500]], "#1a0e14", { lw: 0 });
  if (!o.calm) for (let k = 0; k < 7; k++) { const u = (t * 0.12 + k / 7) % 1, x = cx + Math.sin(k * 2.3) * 80 * u + (k - 3) * 30 * u, y = cy - 60 - u * 900, r = 90 + u * 330;
    ell(x, y, r, r * 0.75, "#2a1a1e", { lw: 0, alpha: 0.95 * (1 - u * 0.5) }); ell(x, y + r * 0.45, r * 0.75, r * 0.2, "#e8501a", { lw: 0, alpha: 0.35 * (1 - u) }); }
  else for (let k = 0; k < 4; k++) { const u = (t * 0.15 + k / 4) % 1; ell(cx + u * 120, cy - 40 - u * 500, 60 + u * 160, 40 + u * 100, "#6a6064", { lw: 0, alpha: 0.6 * (1 - u) }); }
  shape([[-120, 1600], [150, 1300], [380, 960], [470, cy], [610, cy], [700, 960], [930, 1300], [1200, 1600]], lin(0, cy, 0, 1600, [[0, o.calm ? "#4a3a3a" : "#5a2418"], [0.25, "#2e1a1a"], [1, "#160e12"]]), { lw: 8, stroke: "#0a0608" });
  if (!o.calm) { ell(cx, cy, 72, 18, "#ffd24a", { lw: 4, stroke: "#ff6a10" }); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = rad(cx, cy, 0, 260, [[0, "rgba(255,190,60,0.9)"], [1, "rgba(255,80,10,0)"]]); ctx.fillRect(cx - 260, cy - 260, 520, 520); ctx.restore();
    glowLine([[cx - 40, cy + 10], [cx - 90, cy + 220], [cx - 70, cy + 420], [cx - 200, cy + 640], [cx - 260, cy + 840]], 16, t);
    glowLine([[cx + 30, cy + 10], [cx + 110, cy + 260], [cx + 240, cy + 480], [cx + 300, cy + 760]], 13, t);
    for (let k = 0; k < 6; k++) { const u = (t * 0.7 + k / 6) % 1, d = (k % 2 ? 1 : -1) * (150 + k * 40); ell(cx + d * u, cy - 520 * u + 640 * u * u, 13, 13, "#ffcf3a", { lw: 3, stroke: "#ff6a10" }); } }
  if (o.kid) { ctx.save(); ctx.translate(cx + 60, cy - 6); ctx.scale(0.07, 0.07); kid(t, 0, 0, 1, { turn: 0.4 }); ctx.restore(); }
  ctx.restore(); ctx.fillStyle = lin(0, 1500, 0, H, [[0, "rgba(10,6,8,0)"], [1, "#0a0608"]]); ctx.fillRect(0, 1500, W, H - 1500); }
// Querschnitt: Magmakammer → Schlot → Krater (Bildschirmraum)
function magmaCut(t, hi = 0) { screen(); ctx.fillStyle = lin(0, 0, 0, 700, [[0, "#0a0610"], [1, "#5a1a1a"]]); ctx.fillRect(0, 0, W, 700);
  const cone = [[-100, 1100], [330, 640], [470, 470], [610, 470], [750, 640], [1180, 1100]];
  ctx.fillStyle = "#2a1a18"; ctx.fillRect(0, 1060, W, H); shape([...cone, [1180, 1120], [-100, 1120]], "#3a2422", { lw: 8, stroke: "#0a0608" });
  for (let k = 0; k < 8; k++) { const y = 1150 + k * 105; line([[0, y + Math.sin(k) * 10], [W, y - Math.sin(k) * 14]], { lw: 5, stroke: k % 2 ? "#1a1012" : "#4a3028" }); }
  shape([[510, 480], [570, 480], [585, 900], [560, 1300], [600, 1480], [480, 1480], [520, 1300], [495, 900]], lin(0, 480, 0, 1500, [[0, "#ffe08a"], [0.5, "#ff7a1a"], [1, "#ff4a10"]]), { lw: 5, stroke: "#ffcf3a" });
  const ch = 1 + 0.03 * Math.sin(t * 2); ell(540, 1600, 330 * ch, 170 * ch, rad(540, 1600, 20, 360, [[0, "#fff0b0"], [0.35, "#ff9a20"], [1, "#b82008"]]), { lw: 7, stroke: "#ffcf3a" });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35 + 0.25 * hi; ctx.fillStyle = rad(540, 1600, 0, 520, [[0, "rgba(255,160,40,0.9)"], [1, "rgba(255,80,10,0)"]]); ctx.fillRect(0, 1080, W, 840); ctx.restore();
  for (let k = 0; k < 8; k++) { const u = (t * 0.35 + k / 8) % 1; ell(540 + Math.sin(k * 3 + t) * 14, 1480 - u * 1000, 9, 9, "#fff6c8", { lw: 0, alpha: 1 - u }); }
  ell(540, 478, 76, 14, "#ffd24a", { lw: 4, stroke: "#ff6a10" }); }
// Luftaufnahme in den Krater (Bildschirmraum)
function aerialCrater(t, o = {}) { screen(); const cx = 540, cy = o.cy || 1050, R = 470; ctx.fillStyle = rad(cx, cy, R, 1300, [[0, "#3a2420"], [1, "#120a0c"]]); ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2; ell(cx + Math.cos(a) * (R + 60), cy + Math.sin(a) * (R + 60), 50 + hash(k, 3) * 40, 34, "#2a1a1a", { lw: 5, stroke: "#0a0608" }); }
  ell(cx, cy, R, R, rad(cx, cy, R * 0.7, R, [[0, "#6a2418"], [1, "#24161a"]]), { lw: 8, stroke: "#0a0608" });
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = rad(cx, cy, 0, R * 0.8, [[0, "#ffe08a"], [0.5, "#ff8a1a"], [1, "#d8400e"]]); ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.translate(cx, cy); ctx.rotate(t * 0.03); for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const h = hash(i + 9, j + 9, 2); if (h < 0.12) continue; const x = i * 90 + (j % 2) * 45 + (h - 0.5) * 30, y = j * 80;
    shape([[x - 44, y - 34], [x + 12, y - 42], [x + 46, y - 8], [x + 38, y + 36], [x - 14, y + 40], [x - 46, y + 8]], h > 0.85 ? "#5a1e10" : LAVA.crust, { lw: 3, stroke: "#ff8a2a", wob: 0.8 }); } ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.4; ctx.fillStyle = rad(cx, cy, 0, R, [[0, "rgba(255,170,50,0.8)"], [1, "rgba(255,80,10,0)"]]); ctx.fillRect(cx - R, cy - R, R * 2, R * 2); ctx.restore(); }
// Kind von oben (für Luftaufnahme)
function topKidV(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.aura) ell(0, 20, 120, 160, "rgba(127,232,255,0.35)", { lw: 6, stroke: "#bff6ff" });
  rrect(-55, -30, 110, 150, 30, "#3f86d8", { lw: 6 }); for (const d of [-1, 1]) { line([[d * 50, -10], [d * 110, o.arms ? -70 : 30]], { lw: 22, stroke: "#3f86d8" }); line([[d * 30, 110], [d * 50, 190]], { lw: 24, stroke: "#3a4a6a" }); }
  ell(0, -60, 50, 50, CAST.ich.skin, { lw: 6 }); ell(0, -72, 46, 36, CAST.ich.hair, { lw: 5 }); ctx.restore(); }
function aura(x, t, a = 1, y = -280) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a * (0.35 + 0.1 * Math.sin(t * 6)); ell(x, y, 250, 380, "#7fe8ff", { lw: 10, stroke: "#bff6ff" }); ctx.restore(); }
function steam(x, y, t, a = 1) { ctx.save(); for (let k = 0; k < 5; k++) { const u = (t * 0.9 + k / 5) % 1; ctx.globalAlpha = a * 0.5 * (1 - u); ell(x + Math.sin(k * 3 + t) * 60, y - u * 260, 40 + u * 70, 30 + u * 50, "#d8d0cc", { lw: 0 }); } ctx.restore(); }
// Giftgas (Bildschirmraum)
function gas(t, a = 1) { if (a <= 0) return; screen(); ctx.save(); for (let k = 0; k < 9; k++) { const x = ((hash(k, 1) * 1400 + t * 40 * (1 + k % 3)) % 1500) - 200, y = 700 + hash(k, 2) * 1100; ctx.globalAlpha = a * 0.33; ell(x, y, 260, 130, k % 2 ? "#c8d84a" : "#a8b87a", { lw: 0 }); } ctx.restore(); }
function thermo(x, y, val, fill, a = 1) { if (a <= 0) return; screen(); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); rrect(-40, -320, 80, 560, 40, "#ffffff", { lw: 7 }); ell(0, 270, 80, 80, "#e3262b", { lw: 7 });
  rect(-18, 260 - 520 * fill, 36, 520 * fill, "#e3262b", { lw: 0 }); text(val, 0, -360, 70, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#1a0f10", lw: 10 }); ctx.restore(); }
// Waage: Würfel Wasser vs Lava (Bildschirmraum)
function balance(t, tilt, a = 1) { screen(); ctx.save(); ctx.globalAlpha *= a; ctx.translate(540, 1000); rect(-14, -40, 28, 420, "#6a5a52", { lw: 6 }); shape([[-120, 380], [120, 380], [80, 330], [-80, 330]], "#6a5a52", { lw: 6 });
  ctx.rotate(tilt); rect(-420, -60, 840, 26, "#8a7a72", { lw: 6 });
  for (const [d, col, lab] of [[-1, "#6ac4f4", "WASSER"], [1, LAVA.mid, "LAVA"]]) { ctx.save(); ctx.translate(d * 330, -60); ctx.rotate(-tilt); rrect(-110, -220, 220, 220, 20, col, { lw: 7 }); text(lab, 0, -90, 44, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#1a0f10", lw: 8 }); ctx.restore(); }
  ctx.restore(); }
// Kinoleinwand mit Film-Szene
function cinema(t, fn) { screen(); ctx.fillStyle = "#14101a"; ctx.fillRect(0, 0, W, H); rrect(60, 420, 960, 1000, 20, "#000", { lw: 10, stroke: "#c8a83a" });
  ctx.save(); ctx.beginPath(); ctx.rect(70, 430, 940, 980); ctx.clip(); fn(); ctx.restore(); for (let k = 0; k < 9; k++) { rect(70 + k * 110, 380, 60, 30, "#3a3440", { lw: 0 }); rect(70 + k * 110, 1440, 60, 30, "#3a3440", { lw: 0 }); } }
// Lavasee-Karte (Bildschirmraum)
function lakeCard(x, y, name, where, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); rrect(-230, -80, 460, 160, 24, "#2a1a1a", { lw: 6, stroke: "#ff8a2a" }); emoji("🌋", -160, 0, 90);
  text(name, 50, -14, 46, { font: "Nunito", weight: "900", fill: "#ffcf3a" }); text(where, 50, 40, 34, { font: "Nunito", weight: "800", fill: "#ffffff" }); ctx.restore(); }
const melted = (x, t) => { ell(x, 8, 150, 26, "#2a2a2e", { lw: 5 }); for (let k = 0; k < 4; k++) { const u = (t * 1.2 + k / 4) % 1; ell(x - 90 + k * 60, 20 + u * 60, 14, 22, "#2a2a2e", { lw: 4 }); } steam(x, -10, t, 0.7); };
function hud(t) { if (t < T.s2 || t > T.s18) return;
  if (t < T.s6) hudBox("LAVA", "1.150 °C", "#ff8a2a");
  else if (t >= T.s8 && t < T.s15) { const air = t < T.schwind ? 100 : Math.round(lerp(100, 25, ramp(t, T.schwind, T.s14 + 1.5))); hudBox("FEUERIMMUN 🛡️  LUFT", air + " %", air < 50 ? "#ff5a5a" : "#7fe8ff"); }
  else if (t >= T.s15 && t < T.s16) hudBox("LUFT", "100 % 😮‍💨", "#4aff9a"); }
const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
// ===== Shots Video 71: Was passiert, wenn du in einen Vulkan fällst? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const armsUp = (t) => (c) => { c.armL = { a: -2.6, b: -0.2 + 0.2 * Math.sin(t * 9), h: "open" }; c.armR = { a: 2.6, b: 0.2 - 0.2 * Math.sin(t * 9), h: "open" }; };
const scared = { brow: 0.8, browUp: 1, open: 1.5, mo: 0.8, smile: -0.6 };
// Figur auf der Lava: sink = wie tief die Füße drin sind
function onLava(t, x, sink, o = {}) { aura(x, t, o.aura || 0, -280 + sink); kid(t, x, sink, 1, o); lavaFront(t, x, sink); }

// --- s0 Hook: Sturz in den Krater ---
S(0, T.s1, (t) => { if (t < 1.0) { volcanoExt(t, { z: lerp(1, 3.2, eio(ramp(t, 0, 1.0))) }); embers(t); comic("🌋 1.150 °C", 540, 640, 96, -0.04, pop(t, 0.3), "#ffcf3a"); return; } const u = ramp(t, 1.0, T.s1 - 0.3); view(0, lerp(-1500, -600, u), 0.62); craterScene(t); const y = lerp(-2300, 0, u * u);
  kid(t, 0, y, 1, { ...scared, pose: armsUp(t), turn: 0 }); if (u >= 1) { lavaFront(t, 0, 20); SHAKE = flash(t, T.s1 - 0.4, 0.4, 0.6); }
  embers(t); comic("🌋 1.150 °C", 540, 640, 96, -0.04, pop(t, 0.4), "#ffcf3a"); });
// --- s1: am Kraterrand, unten brodelt Lava ---
S(T.s1, T.s2, (t) => { if (t < T.see - 0.4) { volcanoExt(t, { z: lerp(2.6, 5.5, eio(ramp(t, T.s1, T.see - 0.4))), kid: 1 }); embers(t); comic("AM KRATERRAND 😬", 540, 1500, 68, -0.03, pop(t, T.s1 + 0.2), "#ffcf3a"); return; } head(t, [[T.s1, -200, -520, 1.0], [T.see - 0.3, -200, -520, 1.0], [T.s2, 350, -200, 0.75]]); rimScene(t); kid(t, -100, 0, 1, { look: [0.6, 0.5], smile: 0.1, turn: 0.5 });
  steam(700, 600, t, 0.7); embers(t); if (t > T.see) comic("LAVASEE 🔥", 540, 1500, 90, -0.03, pop(t, T.see), "#ffcf3a"); });
// --- s2: über 1000 Grad, vorbeugen, abrutschen ---
S(T.s2, T.s3, (t) => { const fall = ramp(t, T.slip, T.s3 - 0.1); view(-60, -520 + fall * 500, 1.05); rimScene(t);
  const lean = ramp(t, T.beug, T.beug + 0.8) * 0.35; kid(t, -100 + fall * 400, fall * fall * 1400, 1, t < T.slip ? { look: [0.6, 0.6], turn: 0.5, sweat: 1, pose: (c) => { c.lean += lean; } } : { ...scared, pose: armsUp(t), turn: 0 });
  thermo(860, 1000, "1.150 °C", ramp(t, T.s2, T.s2 + 1.2), 1 - ramp(t, T.beug - 0.2, T.beug + 0.2));
  embers(t); if (t > T.slip) { comic("AUSGERUTSCHT! 😱", 540, 680, 90, -0.05, pop(t, T.slip), "#ff5a5a"); SHAKE = flash(t, T.slip, 0.4, 0.4); } });
// --- s3: Film-Klischee vs. Realität ---
S(T.s3, T.s4, (t) => { cinema(t, () => { ctx.save(); ctx.filter = "sepia(0.7)"; ctx.translate(540, 1180); ctx.scale(0.55, 0.55); const k = ramp(t, T.s3 + 0.3, T.stimmt);
    ctx.fillStyle = "#e8843a"; ctx.fillRect(-900, -1200, 1800, 1200); kid(t, 0, k * 520, 1, { ...scared, pose: armsUp(t), turn: 0 }); ctx.fillStyle = "#e8642a"; ctx.fillRect(-900, 0, 1800, 600); ctx.restore(); });
  comic("🎬 IM FILM", 540, 560, 70, -0.03, pop(t, T.s3 + 0.2), "#ffcf3a"); if (t > T.stimmt) { comic("❌", 540, 920, 380, 0, pop(t, T.stimmt), "#ff3a3a"); comic("STIMMT NICHT!", 540, 1560, 96, 0.03, pop(t, T.stimmt + 0.15), "#ffffff"); } });
// --- s4: Lava = geschmolzener Stein, 3x schwerer als Wasser ---
S(T.s4, T.s5, (t) => { if (t < T.dreimal - 0.2) { magmaCut(t, ramp(t, T.stein - 0.2, T.stein + 0.6)); comic("🪨 + 🔥 = LAVA", 540, 480, 80, -0.03, pop(t, T.s4 + 0.2), "#ffcf3a"); if (t > T.stein) comic("GESCHMOLZENER STEIN", 540, 1600, 70, 0.03, pop(t, T.stein), "#ffffff"); }
  else { screen(); ctx.fillStyle = lin(0, 0, 0, H, [[0, "#1a0a12"], [1, "#6a1a10"]]); ctx.fillRect(0, 0, W, H); embers(t, 20); balance(t, -0.32 * back(clamp((t - T.dreimal) / 0.6)) * -1); comic("3× SCHWERER", 540, 620, 110, -0.04, pop(t, T.dreimal + 0.3), "#ffcf3a"); } });
// --- s5: du landest obendrauf ---
S(T.s5, T.s6, (t) => { head(t, [[T.s5, 0, -700, 0.8], [T.oben, 0, -450, 1.0], [T.s6, 0, -400, 1.15]]); craterScene(t); const land = T.oben - 0.4;
  if (t < land) { const u = eio(ramp(t, T.s5, land)); aerialCrater(t); topKidV(540, 1050, lerp(3.2, 0.5, u), t, { arms: 1 }); embers(t); comic("VIEL LEICHTER 🪶", 540, 560, 80, -0.03, pop(t, T.leichter), "#7fe8ff"); }
  else { const b = 40 * Math.exp(-(t - land) * 3) * Math.abs(Math.sin((t - land) * 9)); onLava(t, 0, 25 - b, { open: 1.3, brow: 0.5, browUp: 1, turn: 0, pose: (c) => { c.armL = { a: -1.3, b: -0.2, h: "open" }; c.armR = { a: 1.3, b: 0.2, h: "open" }; } });
    embers(t); comic("PLUMPS!", 540, 680, 110, -0.05, pop(t, land), "#ffcf3a"); if (t > T.matratze) comic("🛏️ ZÄHE MATRATZE", 540, 1520, 80, 0.03, pop(t, T.matratze), "#ff8a2a"); } });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { head(t, [[T.s6, 0, -460, 1.0], [T.s7, 0, -420, 1.4]]); craterScene(t); onLava(t, 0, 25, { turn: 0, sweat: 1, smile: -0.5 }); screen(); emoji("☠️", 540, 440, 170, pop(t, T.teaser), Math.sin(t * 4) * 0.15); comic("GEFÄHRLICHER?!", 540, 640, 90, -0.04, pop(t, T.teaser), "#ff5a5a"); comic("GLEICH 👀", 540, 1540, 90, 0.04, pop(t, T.teaser + 0.6), "#ffe14a"); WHITE = flash(t, T.s6, 0.3, 0.6); SHAKE = flash(t, T.teaser, 0.4, 0.4); });
// --- s7: Problem Hitze – keine Chance ---
S(T.s7, T.s8, (t) => { head(t, [[T.s7, 0, -480, 1.05], [T.s8, 0, -560, 1.35]]); craterScene(t); onLava(t, 0, 25, { sweat: 1, brow: 0.9, browUp: 1, open: 1.3, smile: -0.7, turn: 0 }); steam(-80, -40, t); steam(80, -40, t + 0.4);
  screen(); ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 8); ctx.fillStyle = "#ff2a00"; ctx.fillRect(0, 0, W, H); ctx.restore();
  comic("🔥 HITZE", 540, 660, 100, -0.04, pop(t, T.hitze), "#ffcf3a"); if (t > T.chance) comic("KEINE CHANCE ❌", 540, 1540, 86, 0.03, pop(t, T.chance), "#ffffff"); });
// --- s8: stell dir vor: feuerimmun ---
S(T.s8, T.s9, (t) => { head(t, [[T.s8, 0, -480, 1.2], [T.s9, 0, -480, 1.0]]); craterScene(t); const a = ramp(t, T.feuer, T.feuer + 0.5);
  onLava(t, 0, 25, a > 0.5 ? { smile: 1, teeth: 1, turn: 0, pose: thumbs, aura: a } : { sweat: 1, smile: -0.5, turn: 0, aura: a }); WHITE = flash(t, T.feuer, 0.4, 0.7);
  embers(t); if (t > T.feuer) { comic("FEUERIMMUN 🛡️", 540, 660, 100, -0.04, pop(t, T.feuer), "#7fe8ff"); sparkles(540, 1000, 300, t, a); } });
// --- s9: aufstehen, zäh wie Honig, Wasserbett ---
S(T.s9, T.s10, (t) => { const w = ramp(t, T.stehst + 0.3, T.s10); head(t, [[T.s9, -400, -260, 1.45], [T.s10, w * 500 - 100, -300, 1.25]]); craterScene(t); const x = -200 + w * 500, ph = (t - T.s9) * 3.4;
  onLava(t, x, 30 + 25 * Math.sin(ph), { aura: 1, smile: 0.8, turn: 0.35, pose: (c) => { if (w > 0) { c.armL = { a: -0.5 + 0.3 * Math.sin(ph), b: -0.3, h: "fist" }; c.armR = { a: 0.5 + 0.3 * Math.sin(ph), b: 0.3, h: "fist" }; c.lean = 0.08; } } });
  embers(t); if (t > T.honig) emoji("🍯", 860, 700, 150, pop(t, T.honig)); if (t > T.honig) comic("ZÄH WIE HONIG", 460, 700, 70, -0.03, pop(t, T.honig), "#ffcf3a"); if (t > T.wbett) comic("🌊 WASSERBETT", 540, 1540, 86, 0.03, pop(t, T.wbett), "#7fe8ff"); });
// --- s10: abtauchen? wird hochgedrückt ---
S(T.s10, T.s11, (t) => { head(t, [[T.s10, 0, -500, 1.0], [T.s11, 0, -360, 1.3]]); craterScene(t); const ph = clamp((t - T.abtauch) / 1.6) ; const cyc = (t - T.abtauch) % 1.4;
  const dive = t < T.abtauch ? 30 : 30 + 90 * Math.sin(Math.PI * clamp(cyc / 0.9));
  onLava(t, 0, dive, { aura: 1, turn: 0, brow: 0.6, mo: 0.4, smile: -0.2, pose: (c) => { c.armL = { a: -2.6, b: -0.1, h: "fist" }; c.armR = { a: 2.6, b: 0.1, h: "fist" }; } });
  embers(t); if (t < T.drueckt) comic("ABTAUCHEN! 🤿", 540, 660, 90, -0.04, pop(t, T.abtauch), "#7fe8ff"); else { comic("⬆️ DRÜCKT HOCH", 540, 660, 90, -0.04, pop(t, T.drueckt), "#ffcf3a"); } });
// --- s11: nur ein paar Zentimeter ---
S(T.s11, T.s12, (t) => { view(0, -200, 1.6); craterScene(t); const p = 40 + 30 * Math.abs(Math.sin(t * 5)); onLava(t, 0, p, { aura: 1, turn: 0, brow: 1, mo: 0.6, smile: -0.4, sweat: 1, pose: (c) => { c.armL = { a: -0.3, b: -1.4, h: "fist" }; c.armR = { a: 0.3, b: 1.4, h: "fist" }; } });
  rect(300, -260, 40, 300, "#ffe14a", { lw: 5 }); for (let k = 0; k < 6; k++) line([[300, -230 + k * 50], [330, -230 + k * 50]], { lw: 4 });
  embers(t); comic("💪 VOLLE KRAFT", 540, 660, 80, -0.04, pop(t, T.s11 + 0.2), "#ffffff"); if (t > T.zenti) comic("📏 NUR PAAR ZENTIMETER", 540, 1540, 70, 0.03, pop(t, T.zenti), "#ffcf3a"); });
// --- s12: schwindelig, giftige Gase ---
S(T.s12, T.s13, (t) => { head(t, [[T.s12, 0, -480, 1.0], [T.s13, 0, -560, 1.25]]); craterScene(t, { dark: 0.3 }); const g = ramp(t, T.gift - 0.5, T.gift + 1);
  for (let k = 0; k < 5; k++) { const u = (t * 0.4 + k / 5) % 1; ctx.save(); ctx.globalAlpha = g * 0.5 * (1 - u); ell(-600 + k * 300, 100 - u * 900, 120 + u * 150, 70 + u * 80, "#c8d84a", { lw: 0 }); ctx.restore(); }
  onLava(t, 0, 30, { aura: 1, dizzy: ramp(t, T.schwind, T.schwind + 0.6), green: g, turn: 0, smile: -0.5 }); gas(t, g * 0.6);
  embers(t); if (t > T.schwind) comic("SCHWINDELIG 😵‍💫", 540, 660, 80, -0.04, pop(t, T.schwind), "#ffffff"); if (t > T.schwefel) comic("☠️ SCHWEFEL + CO₂", 540, 1540, 80, 0.03, pop(t, T.schwefel), "#c8d84a"); });
// --- s13: feuerimmun ≠ giftimmun, Luft! ---
S(T.s13, T.s14, (t) => { view(0, -560, 1.35); craterScene(t, { dark: 0.3 }); onLava(t, 0, 30, { aura: 1, dizzy: 1, green: 1, turn: 0, smile: -0.7, open: 1.3 }); gas(t, 0.7);
  embers(t); comic("FEUERIMMUN ≠ GIFTIMMUN", 540, 660, 62, -0.03, pop(t, T.giftimm - 0.3), "#ffcf3a"); if (t > T.luft) { comic("LUFT! 🫁", 540, 1540, 110, 0.04, pop(t, T.luft), "#ff5a5a"); SHAKE = 0.08; } });
// --- s14: hüpfen wie Trampolin, Kraterwand hochklettern ---
S(T.s14, T.s15, (t) => { const h = ramp(t, T.huepf, T.kletter); const cl = ramp(t, T.kletter, T.s15 - 0.1);
  head(t, [[T.s14, 300, -700, 0.75], [T.kletter, 600, -600, 0.75], [T.s15, 700, -1300, 0.75]]); craterScene(t, { dark: 0.2 });
  const x = lerp(0, 700, h), hop = Math.abs(Math.sin(h * Math.PI * 4)) * 320 * (h > 0 && h < 1 ? 1 : 0);
  if (cl <= 0 && t > T.wand) { aerialCrater(t); ctx.save(); ctx.setLineDash([18, 16]); line([[540, 1050], [700, 980], [820, 1020], [905, 1000]], { lw: 6, stroke: "#ffffff", alpha: 0.7 }); ctx.restore(); const q = Math.abs(Math.sin(h * Math.PI * 4)); topKidV(lerp(540, 900, h), lerp(1050, 1000, h), 0.55 + 0.35 * q, t, { aura: 1, arms: q > 0.5 }); }
  else if (cl <= 0) onLava(t, x, hop > 0 ? -hop : 30, { aura: 1, turn: 0.4, smile: 0.4, pose: hop > 0 ? armsUp(t) : undefined });
  else { aura(780, t, 1, -280 - cl * 1600); kid(t, 780, -cl * 1600, 1, { turn: -0.8, smile: 0, brow: 0.6, pose: (c) => { const s = Math.sin(t * 8); c.armL = { a: -2.6 + s * 0.3, b: -0.4, h: "fist" }; c.armR = { a: 2.6 - s * 0.3, b: 0.4, h: "fist" }; } }); }
  embers(t); if (t < T.huepf) comic("DA! DIE WAND 👉", 540, 660, 80, -0.04, pop(t, T.wand), "#ffffff"); else if (t < T.kletter) comic("🦘 HOPP! HOPP!", 540, 660, 90, -0.04, pop(t, T.huepf), "#ffcf3a"); else comic("KLETTERN! 🧗", 540, 1540, 90, 0.03, pop(t, T.kletter), "#7fe8ff"); gas(t, 0.3); });
// --- s15: oben, frische Luft, Schuhe geschmolzen ---
S(T.s15, T.s16, (t) => { if (t < T.schuhe - 0.15) { head(t, [[T.s15, -200, -520, 1.0], [T.schuhe, -150, -520, 1.1]]); rimScene(t); kid(t, -120, 0, 1, { smile: 1, teeth: 1, turn: 0.1, mo: 0.6 + 0.3 * Math.sin(t * 4), pose: (c) => { c.armL = { a: -1.3, b: -0.2, h: "open" }; c.armR = { a: 1.3, b: 0.2, h: "open" }; } });
    embers(t); comic("FRISCHE LUFT 😮‍💨", 540, 660, 86, -0.04, pop(t, T.frisch), "#4aff9a"); }
  else { view(-120, -150, 2.2); rimScene(t); kid(t, -120, 0, 1, { turn: 0.1 }); melted(-120, t); embers(t); comic("SCHUHE? 🫠", 540, 660, 110, -0.04, pop(t, T.schuhe), "#ff8a2a"); comic("GESCHMOLZEN", 540, 1540, 90, 0.03, pop(t, T.schuhe + 0.5), "#ffffff"); } });
// --- s16: die meisten Vulkane: kein Lavasee ---
S(T.s16, T.s17, (t) => { volcanoExt(t, { calm: 1, z: lerp(1.0, 1.5, ramp(t, T.s16, T.s17)) }); comic("DIE MEISTEN VULKANE…", 540, 360, 76, -0.03, pop(t, T.meisten), "#ffffff"); if (t > T.meisten + 1.2) comic("KEIN LAVASEE ❌", 540, 1560, 96, 0.03, pop(t, T.meisten + 1.2), "#ffcf3a"); });
// --- s17: nur wenige: Afrika, Antarktis ---
S(T.s17, T.s18, (t) => { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a1028"); g.addColorStop(1, "#3a1a1a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  emoji("🌍", 540, 760, 300, pop(t, T.s17)); comic("NUR SEHR WENIGE", 540, 520, 80, -0.03, pop(t, T.wenige), "#ffcf3a");
  ctx.save(); ctx.translate(540, 1150); ctx.scale(1.5, 1.5); ctx.translate(-540, -1150); lakeCard(540, 1080, "NYIRAGONGO", "Kongo, Afrika", pop(t, T.afrika)); lakeCard(540, 1330, "EREBUS", "Antarktis ❄️", pop(t, T.antarktis)); ctx.restore(); });
// --- s18: nicht versinken – aber nicht überleben ---
S(T.s18, T.s19, (t) => { view(0, -420, 0.9); craterScene(t); kid(t, 0, 25, 1, { turn: 0, smile: -0.2, pose: (c) => { c.armL = { a: -0.9, b: -1.6, h: "open" }; c.armR = { a: 0.9, b: 1.6, h: "open" }; } }); lavaFront(t, 0, 25);
  embers(t); if (t > T.versinken - 0.3) comic("VERSINKEN ❌", 540, 660, 90, -0.04, pop(t, T.versinken - 0.3), "#7fe8ff"); if (t > T.ueberleben - 0.3) comic("ÜBERLEBEN ❌", 540, 1540, 90, 0.03, pop(t, T.ueberleben - 0.3), "#ff5a5a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); rimScene(t); kid(t, -120, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[540, 900], [540, 900], [540, 900], [540, 1000], [540, 1000], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 1000], [540, 1000], [540, 900], [450, 900]];
SHOTS.forEach((sh, i) => (sh.f = FOC[i]));
// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; GRAY = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  // Bildwechsel alle ~1,8 s: neuer Ausschnitt (Zoom/Schwenk um den Fokus) + leichte Fahrt – als Vektor-Transform
  const BD = (sh.b - sh.a) / Math.max(1, Math.round((sh.b - sh.a) / 1.8)), bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0, 0, 0], [1.24, -0.035, 70, 0], [1.1, 0.03, 0, -60], [1.34, 0, -70, 20], [1.16, -0.025, 0, 50]][(bk + SHOTS.indexOf(sh)) % 5], bz = FR[0] * (1 + 0.06 * bu), pnx = (bu - 0.5) * FR[2], pny = (bu - 0.5) * FR[3], ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
  BASE = [ca, sa, -sa, ca, fx - ca * fx + sa * fy + pnx, fy - sa * fx - ca * fy + pny];
  ctx.save(); screen(); sh.fn(t, lt, sh.b - sh.a); ctx.restore(); BASE = [1, 0, 0, 1, 0, 0];
  WHITE = Math.max(WHITE, flash(t, 0, 0.25, 0.7)); SHAKE = Math.max(SHAKE, flash(t, 0.05, 0.4, 0.6)); // Hook-Punch
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = GRAY > 0 ? `grayscale(${GRAY.toFixed(2)})` : HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
    { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { const tz = ty === 1 ? 1.4 - 0.4 * te : ty === 2 ? 1.45 - 0.45 * te : 1.2 - 0.2 * te, tr = ty === 2 ? (1 - te) * 0.22 * (si % 8 < 4 ? 1 : -1) : 0; main.translate(W / 2, H / 2); main.rotate(tr); main.scale(tz, tz); main.translate(-W / 2, -H / 2); } }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); // Übergang am Shot-Anfang: Wischer / Zoom-Stoß / Dreh / Kran – im Wechsel
  { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { main.save(); main.globalAlpha = 0.3; for (const k of [-2, -1, 1, 2]) { if (ty === 0) main.drawImage(buf, k * 70 * (1 - te), 0); else if (ty === 3) main.drawImage(buf, 0, k * 90 * (1 - te)); else { const z = 1 + k * 0.05 * (1 - te); main.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } } main.restore(); } } main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
