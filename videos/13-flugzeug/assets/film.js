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
function applyCam() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, H / 2); ctx.rotate(cam.r); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); }
const screen = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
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
  if (c.extra) c.extra(R, AL, AR);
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
  if (sp.stache) shape([[mx - 26, my - 14], [mx, my - 20], [mx + 26, my - 14], [mx + 18, my - 6], [mx, my - 10], [mx - 18, my - 6]], shade(sp.hair, 0.85), { lw: 4.5 });
  if (sp.lips && mo < 0.07) line([[mx - 14 * mw, my - smv * 7], [mx, my + smv * 6], [mx + 14 * mw, my - smv * 7]], { lw: 4, stroke: "#b8484f" });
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
// ===== Video 13: Flugzeug-Welten (Cockpit, Außenansicht, Kabine, Tower, Fluss) =====
Object.assign(CAST, {
  copilot: { skin: "#e9bb98", hair: "#3a2418", style: "bun", top: "#f2f0ea", topStyle: "sweater", pants: "#24304d", shoes: "#2a2a2a", bw: 0.95, lash: true, lips: true, hw: 68, headset: true, tie: true },
  lotse: { skin: "#c98f68", hair: "#2a1d18", style: "short", top: "#5d7088", topStyle: "sweater", pants: "#3a3a3a", shoes: "#2a2a2a", bw: 1.1, hw: 72, headset: true },
  pilot: { skin: "#eec4a2", hair: "#5a3a22", style: "cap", cap: "#24304d", top: "#f2f0ea", topStyle: "sweater", pants: "#24304d", shoes: "#2a2a2a", bw: 1.12, hw: 72, tie: true, stache: true },
  stewardess: { skin: "#f2c9a8", hair: "#c4562a", style: "bun", top: "#c0453a", topStyle: "jacket", pants: "#24304d", shoes: "#2a2a2a", bw: 0.92, lash: true, lips: true, hw: 66 },
});
// Headset / Krawatte als Extra
function crewExtra(c, sp) {
  const old = c.extra;
  c.extra = (R, AL, AR) => {
    if (sp.tie) { const n = R(c.turn * 8, -436); shape([[n[0] - 10, n[1]], [n[0] + 10, n[1]], [n[0] + 14, n[1] + 120], [n[0], n[1] + 140], [n[0] - 14, n[1] + 120]], "#24304d", { lw: 4 }); for (const s of [-1, 1]) { const p = R(s * 64 * (sp.bw || 1), -428); rect(p[0] - 26, p[1] - 6, 52, 14, "#d9b44a", { lw: 3.5 }); } }
    if (sp.headset && c.vis > 0.5) { const h = R(c.turn * 10, -526); const hx = h[0] + c.hdx, hy = h[1] + c.hdy; line([[hx - 78, hy], [hx - 70, hy - 80], [hx, hy - 104], [hx + 70, hy - 80], [hx + 78, hy]], { lw: 9, stroke: "#2a2a2e" }); ell(hx - 76, hy + 6, 18, 28, "#3a3a40", { lw: 4.5 }); ell(hx + 76, hy + 6, 18, 28, "#3a3a40", { lw: 4.5 }); line([[hx - 76, hy + 30], [hx - 40, hy + 64], [hx - 8 + c.turn * 20, hy + 62]], { lw: 5, stroke: "#2a2a2e" }); }
    if (old) old(R, AL, AR);
  };
  return c;
}
function CC(name, o, who, k) { const c = pose(o); if (who) { const m = talk(who, TNOW, k); if (m > 0) c.mo = Math.max(c.mo, m * 0.85); } crewExtra(c, CAST[name]); drawChar(c, CAST[name]); return c; }

// ---------- Flugzeug von der Seite (Nase rechts) ----------
function planeSide(o = {}) {
  const t = TNOW;
  shape([[-560, -70], [-690, -400], [-590, -405], [-430, -70]], "#c8453a", { lw: 6 });
  text("714", -590, -250, 64, { font: "Nunito", weight: "900", fill: "#f4ecdc", rot: -1.2 });
  shape([[-520, 40], [-700, -10], [-640, 0]], "#c8453a", { lw: 5 });
  // ferner Flügel
  shape([[60, -40], [260, -40], [-80, -170], [-180, -170]], "#8a929c", { lw: 5 });
  shape([[-730, -30], [-660, -95], [590, -100], [690, -84], [758, -34], [770, 10], [712, 66], [600, 98], [-560, 98], [-720, 36]], "#f4f1ea", { lw: 6.5, inner: () => {
    ctx.fillStyle = "#3a6ab0"; ctx.fillRect(-760, 16, 1540, 22);
    flat([[-760, 50], [780, 50], [780, 110], [-760, 110]], "#000", 0.08);
  } });
  for (let i = 0; i < 22; i++) rrect(-480 + i * 44, -54, 22, 30, 8, "#5a7f9c", { lw: 3 });
  rect(-560, -70, 44, 110, null, { lw: 4 }); rect(480, -70, 44, 110, null, { lw: 4 });
  shape([[620, -70], [690, -70], [722, -40], [640, -40]], "#3d5468", { lw: 4.5 });
  text("SKYLINE", -60, 72, 46, { font: "Nunito", weight: "900", fill: "#3a6ab0" });
  // naher Flügel + Triebwerk
  shape([[-140, 40], [180, 40], [-260, 230], [-400, 230]], "#a5adb6", { lw: 6 });
  const shake = o.engShake ? Math.sin(t * 60) * 5 : 0;
  rrect(-170 + shake, 120, 300, 104, 46, "#b9c1ca", { lw: 6 }); ell(118 + shake, 172, 18, 48, "#2a2d33", { lw: 5 }); flat([[-170, 196], [120, 196], [120, 222], [-170, 222]], "#000", 0.1);
  if (o.fire) flames(-170, 172, o.fire, t);
}
function flames(x, y, a, t) {
  for (let k = 0; k < 5; k++) { const L = (90 + 50 * Math.sin(t * 17 + k * 2)) * a; shape([[x, y - 36 + k * 16], [x - L * 0.5, y - 50 + k * 18 + Math.sin(t * 23 + k) * 12], [x - L, y - 20 + k * 10], [x - L * 0.6, y + 10 + k * 8]], k % 2 ? "#f2a33a" : "#e8553a", { lw: 4.5, wob: 2.4 }); }
  ell(x - 10, y, 34 * a, 30 * a, "#f6e27a", { lw: 0 });
}
function smokeTrail(x, y, n, a, t, col = "#5a5a60") { for (let k = 0; k < n; k++) { const u = k / n, r = 40 + k * 18; ell(x - 120 - k * 110 + Math.sin(t * 3 + k) * 14, y - k * 10 + Math.cos(t * 2 + k) * 10, r, r * 0.8, col, { lw: 4, alpha: a * (1 - u) * 0.85 }); } }
function cloudSea(t, y0, spd = 400, col = "#f4f1ea", dark = "#d8dee6") {
  ctx.fillStyle = dark; ctx.fillRect(-8000, y0 + 60, 16000, 4000);
  for (let i = 0; i < 40; i++) { const x = ((i * 397 - t * spd) % 6000 + 6000) % 6000 - 3000, r = 140 + hash(i, 1, 1) * 120; ell(x, y0 + hash(i, 2, 2) * 90, r * 1.4, r * 0.7, col, { lw: 4.5 }); }
}
// ---------- Außenwelt durch die Frontscheibe ----------
function polyPath(P) { const p = new Path2D(); p.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) p.lineTo(P[i][0], P[i][1]); p.closePath(); return p; }
function palm(x, y, s, bend = 0.2, t = 0, broken = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(t * 1.3 + x) * 0.04, top = [bend * 260 + sw * 300, -520 + (broken ? 260 : 0)];
  tube([[0, 0], [bend * 80, -200], top], 46, 30, "#9a6a3e", { lw: 5 });
  if (!broken) for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.55 + sw; const L = 230 + (k % 2) * 40; shape([top, [top[0] + Math.cos(a - 0.2) * L * 0.6, top[1] + Math.sin(a - 0.2) * L * 0.6 - 20], [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L + 60 * Math.abs(Math.cos(a))], [top[0] + Math.cos(a + 0.2) * L * 0.6, top[1] + Math.sin(a + 0.2) * L * 0.6 + 10]], k % 2 ? "#4f9a4a" : "#3f8a42", { lw: 4.5 }); }
  else shape([[top[0] - 30, top[1]], [top[0] + 30, top[1]], [top[0] + 10, top[1] - 40]], "#c79a6a", { lw: 4 });
  ctx.restore();
}
// Insel in der Ferne (Bildmitte = Horizont), D = Entfernung, h = Flughöhe
function islandFar(D, h, t) {
  const f = 900, w = 7000 * f / D, y = Math.max(4, h * f / D * 0.25); ctx.save(); ctx.translate(-560, 0);
  ell(0, y, w * 0.62, w * 0.07 + 3, "#e9d39a", { lw: Math.min(6, 2 + w / 200) });
  shape([[-w * 0.45, y], [-w * 0.25, y - w * 0.12], [0, y - w * 0.18], [w * 0.22, y - w * 0.1], [w * 0.42, y]], "#3f8a42", { lw: Math.min(6, 2 + w / 200) });
  if (w > 140) for (let k = 0; k < 6; k++) palm(-w * 0.4 + k * w * 0.16, y - w * 0.02, w / 2200, (k % 2 ? 0.2 : -0.15), t);
  ctx.restore();
}
function oceanFloor(o, t) {
  ctx.fillStyle = "#2f6f9a"; ctx.fillRect(-6000, 0, 12000, 6000);
  const f = 900, h = Math.max(30, o.h || 400);
  for (let k = 0; k < 40; k++) { const Z = ((k * 160 - t * (o.spd || 900)) % 6400 + 6400) % 6400 + 120, y = h * f / Z; if (y > 3000) continue; const w = 50000 / Z; for (let i = -3; i <= 3; i++) { const x = (i * 700 + hash(k, i + 9, 3) * 400) * f / Z; line([[x - w, y], [x + w, y]], { lw: Math.max(1.5, 4 - Z / 1600), stroke: "#cfe6f2", alpha: 0.7 }); } }
}
function outsideView(o) {
  const t = TNOW;
  ctx.save(); ctx.translate(0, -1260); ctx.rotate(o.bank || 0); ctx.translate(0, o.pitch || 0);
  const g = ctx.createLinearGradient(0, -1200, 0, 0); g.addColorStop(0, "#4f8fd0"); g.addColorStop(1, "#d8ebf4"); ctx.fillStyle = g; ctx.fillRect(-6000, -6000, 12000, 6000);
  const m = o.mode || "sky";
  if (m === "sky") { for (let i = 0; i < 10; i++) { const y = ((i * 340 - t * (o.fall || 200)) % 3400 + 3400) % 3400 - 1700; cloud(-1500 + hash(i, 1, 5) * 3000, y, 2.4 + hash(i, 2, 5) * 1.6, "#eef2f6"); } }
  if (m === "ocean" || m === "beach") { ctx.fillStyle = "#3b7eaa"; ctx.fillRect(-6000, 0, 12000, 40); oceanFloor(o, t); if (o.isl) islandFar(o.isl, o.h || 400, t); }
  if (m === "wreck") { ctx.fillStyle = "#3b7eaa"; ctx.fillRect(-6000, -40, 12000, 6000); for (let k = 0; k < 8; k++) line([[-3000, -20 + k * 26], [3000, -20 + k * 26]], { lw: 3, stroke: "#cfe6f2", alpha: 0.5 }); ctx.fillStyle = "#e9d39a"; ctx.fillRect(-6000, 160, 12000, 6000); palm(-900, 260, 1.4, 0.3, t); palm(700, 300, 1.7, -0.25, t); palm(1300, 240, 1.2, -0.1, t, 1); }
  ctx.restore();
  if (m === "beach") { // Strand rast heran
    const u = o.rush || 0; ctx.save(); ctx.translate(0, -1260 + (o.pitch || 0)); ctx.fillStyle = "#e9d39a"; const y = lerp(80, -200, u); ctx.fillRect(-6000, y + 300 * (1 - u), 12000, 6000);
    for (let k = 0; k < 5; k++) palm(-2100 + k * 1050 + (k % 2) * 200, y + 320 * (1 - u), 0.6 + u * 1.3, k % 2 ? 0.2 : -0.2, t);
    ctx.restore();
  }
  if (o.splash) { ctx.save(); ctx.globalAlpha = o.splash; ctx.fillStyle = "#e2cf9a"; ctx.fillRect(-6000, -6000, 12000, 12000); ctx.restore(); }
}
// ---------- realistisches Cockpit ----------
const WIN = [[[-1090, -1700], [-95, -1745], [-85, -860], [-1060, -880]], [[95, -1745], [1090, -1700], [1060, -880], [85, -860]],
  [[-1600, -1600], [-1150, -1690], [-1120, -880], [-1600, -820]], [[1150, -1690], [1600, -1600], [1600, -820], [1120, -880]]];
const PANEL = "#5c6775", PANEL2 = "#4b5562", KNOB = "#1c2026";
function btnGrid(x0, y0, cols, rows, bw, bh, gx, gy, seed, o, density = 0.55) {
  const t = TNOW;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * gx, y = y0 + r * gy, h1 = hash(c + seed, r, 21), h2 = hash(c, r + seed, 22);
    ctx.fillStyle = KNOB; ctx.fillRect(x, y, bw, bh); ctx.strokeStyle = "#0e1013"; ctx.lineWidth = 3; ctx.strokeRect(x, y, bw, bh);
    let col = h1 < 0.25 ? "#e8e6d8" : h1 < 0.33 ? "#7dff8a" : h1 < 0.4 ? "#ffb03a" : null;
    if (o.alarm && h2 < density && (Math.floor(t * (3 + h1 * 3) + h2 * 4) % 2 === 0)) col = "#ff2a1e";
    else if (o.alarm && h2 < density) col = "#6a1712";
    if (o.dead && h2 < 0.8) col = col === "#ff2a1e" || col === "#6a1712" ? "#3a1a18" : null;
    if (col) { ctx.fillStyle = col; ctx.fillRect(x + bw * 0.14, y + bh * 0.2, bw * 0.72, bh * 0.32); if (col === "#ff2a1e") { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillRect(x - 6, y - 6, bw + 12, bh + 12); ctx.restore(); } }
    if (h1 > 0.82) { ctx.fillStyle = "#c9ccd2"; ctx.fillRect(x + bw / 2 - 5, y - 14, 10, 18); }
  }
}
function knob(x, y, r) { ctx.fillStyle = "#16191d"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = "#3a3f46"; ctx.beginPath(); ctx.arc(x, y, r * 0.65, 0, 7); ctx.fill(); ctx.strokeStyle = "#d8d8d8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.6); ctx.stroke(); }
function led(str, x, y, size, col = "#ffb03a") { ctx.fillStyle = "#0a0c0e"; ctx.fillRect(x - 6, y - size * 0.9, str.length * size * 0.62 + 12, size * 1.15); ctx.fillStyle = col; ctx.font = `900 ${size}px Nunito`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillText(str, x, y); }
function screenBox(x, y, w, h, draw) { ctx.fillStyle = "#15181c"; ctx.fillRect(x - 16, y - 16, w + 32, h + 32); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = "#05080c"; ctx.fillRect(x, y, w, h); if (draw) draw(x, y, w, h); ctx.restore(); ctx.strokeStyle = "#2a2e34"; ctx.lineWidth = 4; ctx.strokeRect(x - 16, y - 16, w + 32, h + 32); }
function pfd(x, y, w, h, o) {
  const alt = o.alt ?? 10000;
  ctx.save(); ctx.translate(x + w * 0.45, y + h / 2); ctx.rotate(-(o.bank || 0)); const p = (o.pitch || 0) * 0.25;
  ctx.fillStyle = "#2f7fd0"; ctx.fillRect(-w, -h * 2 + p, w * 2, h * 2); ctx.fillStyle = "#9a5a2a"; ctx.fillRect(-w, p, w * 2, h * 2); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w, p); ctx.lineTo(w, p); for (let k = -3; k <= 3; k++) { if (!k) continue; ctx.moveTo(-30, p + k * 30); ctx.lineTo(30, p + k * 30); } ctx.stroke(); ctx.restore();
  ctx.strokeStyle = "#ffd400"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w * 0.45 - 90, y + h / 2); ctx.lineTo(x + w * 0.45 - 25, y + h / 2); ctx.moveTo(x + w * 0.45 + 25, y + h / 2); ctx.lineTo(x + w * 0.45 + 90, y + h / 2); ctx.stroke();
  ctx.fillStyle = "rgba(20,24,30,.85)"; ctx.fillRect(x, y, 70, h); ctx.fillRect(x + w - 90, y, 90, h);
  ctx.font = "900 26px Nunito"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText(String(Math.round(o.spd ?? 250)), x + 35, y + h / 2 + 8);
  ctx.fillStyle = alt < 500 ? "#ff3a2a" : "#7dff8a"; ctx.fillText(String(Math.max(0, Math.round(alt))), x + w - 45, y + h / 2 + 8);
  if (o.alarm && Math.floor(TNOW * 4) % 2) { ctx.fillStyle = "#ff3a2a"; ctx.font = "900 30px Nunito"; ctx.fillText(alt < 600 ? "PULL UP" : "STALL", x + w * 0.45, y + 40); }
}
function ecam(x, y, w, h, o) {
  const t = TNOW;
  for (let i = 0; i < 2; i++) { const cx = x + 80 + i * 170, cy = y + 90, ok = i === 0 ? !o.fail1 : !(o.fire2 || o.off2); ctx.strokeStyle = ok ? "#7dff8a" : "#ff3a2a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 55, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke(); const v = ok ? 0.85 : 0.04 + 0.02 * Math.sin(t * 9); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(Math.PI * (0.8 + 1.4 * v)) * 48, cy + Math.sin(Math.PI * (0.8 + 1.4 * v)) * 48); ctx.stroke(); ctx.fillStyle = ok ? "#7dff8a" : "#ff3a2a"; ctx.font = "900 22px Nunito"; ctx.textAlign = "center"; ctx.fillText(ok ? "92.4" : "XX", cx, cy + 40); }
  const L = []; if (o.fire2) L.push("ENG 2 FIRE"); if (o.fail1) L.push("ENG 1 FAIL"); if (o.fail1 && (o.fire2 || o.off2)) L.push("DUAL ENG FAILURE"); if (o.alarm) L.push("HYD SYS LO PR", "GEN 1+2 OFF");
  ctx.font = "900 26px Nunito"; ctx.textAlign = "left"; L.forEach((s, i) => { ctx.fillStyle = i < 3 ? (Math.floor(t * 4 + i) % 2 ? "#ff3a2a" : "#ff8a7a") : "#ffb03a"; ctx.fillText(s, x + 20, y + 200 + i * 32); });
}
function ndDisp(x, y, w, h, o) { const cx = x + w / 2, cy = y + h - 30; ctx.strokeStyle = "#e8e8e8"; ctx.lineWidth = 2.5; for (const r of [90, 180, 250]) { ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); } ctx.fillStyle = "#ffd400"; ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(cx - 14, cy); ctx.lineTo(cx + 14, cy); ctx.fill(); ctx.fillStyle = "#4ad8ff"; ctx.font = "900 22px Nunito"; ctx.textAlign = "center"; ctx.fillText(o.isl ? "◇ ISLAND" : "NO AIRPORT", cx + 40, y + 60); ctx.fillStyle = "#7dff8a"; ctx.fillText("GS 230  TAS 241", cx, y + 26); }
function cockpit(o) {
  const t = TNOW, A = !!o.alarm;
  ctx.fillStyle = "#353b43"; ctx.fillRect(-4000, -4000, 8000, 8000);
  // Overhead-Panel (Trapez, viele Module)
  ctx.fillStyle = PANEL; ctx.fill(polyPath([[-1650, -3600], [1650, -3600], [1300, -1780], [-1300, -1780]]));
  for (let r = 0; r < 9; r++) { const y = -3450 + r * 180, w = lerp(1550, 1250, (r + 1) / 9); ctx.strokeStyle = "#3e4752"; ctx.lineWidth = 4; ctx.strokeRect(-w, y - 20, w * 2, 170); btnGrid(-w + 30, y, Math.floor((w * 2 - 40) / 92), 2, 66, 46, 92, 74, r * 7, o, 0.6); }
  // Fensterrahmen + Scheiben
  ctx.fillStyle = "#4a535f"; ctx.fillRect(-1700, -1800, 3400, 980);
  for (const P of WIN) { ctx.save(); ctx.clip(polyPath(P)); outsideView(o); ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(-2000, -2000, 4000, 4000); ctx.restore(); ctx.strokeStyle = "#20252b"; ctx.lineWidth = 16; ctx.lineJoin = "round"; ctx.stroke(polyPath(P)); }
  if (o.crack) cracks(o.crack);
  // Blendschutz + FCU
  ctx.fillStyle = "#24282e"; ctx.fill(polyPath([[-1700, -890], [1700, -890], [1650, -650], [-1650, -650]]));
  ctx.fillStyle = PANEL2; ctx.fillRect(-560, -860, 1120, 170); led("250", -520, -760, 40); led("HDG 090", -350, -760, 40); led("ALT " + Math.max(0, Math.round(o.alt ?? 10000)), -60, -760, 40); led("V/S -" + (o.vs ?? 2400), 290, -760, 40);
  for (let i = 0; i < 5; i++) knob(-460 + i * 230, -715, 22); btnGrid(-540, -700, 12, 1, 60, 26, 92, 0, 3, o, 0.7);
  for (const s of [-1, 1]) { const x = s * 820; const on = A && Math.floor(t * 4) % 2 === 0;
    ctx.fillStyle = on ? "#ff2a1e" : "#5a1410"; ctx.fillRect(x - 90, -860, 180, 80); ctx.fillStyle = on ? "#fff" : "#c08a84"; ctx.font = "900 26px Nunito"; ctx.textAlign = "center"; ctx.fillText("MASTER", x, -828); ctx.fillText("WARN", x, -798);
    ctx.fillStyle = A ? "#ffb03a" : "#5a4410"; ctx.fillRect(x - 90, -770, 180, 70); ctx.fillStyle = "#2a1a08"; ctx.fillText("CAUTION", x, -726);
    btnGrid(x + s * 140 - 160, -860, 4, 2, 60, 40, 80, 70, 40 + s, o, 0.7); }
  // Hauptpanel
  ctx.fillStyle = PANEL; ctx.fill(polyPath([[-1700, -650], [1700, -650], [1700, 400], [-1700, 400]]));
  screenBox(-1160, -600, 300, 300, (x, y, w, h) => pfd(x, y, w, h, o)); screenBox(-820, -600, 300, 300, (x, y, w, h) => ndDisp(x, y, w, h, o));
  screenBox(-170, -600, 340, 330, (x, y, w, h) => ecam(x, y, w, h, o));
  screenBox(520, -600, 300, 300, (x, y, w, h) => ndDisp(x, y, w, h, o)); screenBox(860, -600, 300, 300, (x, y, w, h) => pfd(x, y, w, h, o));
  if (o.dead) { ctx.fillStyle = `rgba(5,8,12,${o.dead})`; for (const x of [-1160, -820, 520, 860]) ctx.fillRect(x - 4, -604, 308, 308); ctx.fillRect(-174, -604, 348, 338); }
  btnGrid(-1160, -250, 7, 2, 70, 44, 94, 70, 11, o, 0.6); btnGrid(520, -250, 7, 2, 70, 44, 94, 70, 12, o, 0.6);
  // Fahrwerkshebel + Standby
  ctx.fillStyle = "#15181c"; ctx.beginPath(); ctx.arc(-380, -150, 52, 0, 7); ctx.fill(); ctx.fillStyle = "#2f7fd0"; ctx.beginPath(); ctx.arc(-380, -150, 40, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#9a5a2a"; ctx.beginPath(); ctx.arc(-380, -150, 40, 0, Math.PI); ctx.fill();
  ctx.fillStyle = "#c9ccd2"; ctx.fillRect(260, -250, 24, 160); ctx.fillStyle = A && Math.floor(t * 4) % 2 ? "#ff2a1e" : "#8a1a14"; ctx.fillRect(230, -260, 84, 40); ctx.fillStyle = "#fff"; ctx.font = "900 20px Nunito"; ctx.textAlign = "center"; ctx.fillText("GEAR", 272, -232);
  // Mittelkonsole mit Schubhebeln + Funkpanels
  ctx.fillStyle = PANEL2; ctx.fill(polyPath([[-300, 80], [300, 80], [420, 1600], [-420, 1600]]));
  for (const i of [0, 1]) { ctx.fillStyle = "#1c2026"; ctx.fillRect(-150 + i * 170, 130, 130, 300); ctx.fillStyle = "#c9ccd2"; ctx.fillRect(-140 + i * 170, 200 - (o.throttle || 0) * 60, 110, 56); }
  btnGrid(-280, 470, 6, 6, 66, 40, 92, 66, 30, o, 0.5); led("118.700", -240, 920, 34, "#ffb03a"); led("121.500", 40, 920, 34, "#ffb03a");
  // Steuerhorn (links)
  tube([[-620, 1400], [-620, 0]], 90, 80, "#22262b", { lw: 6 });
  const yb = o.yoke || 0; ctx.save(); ctx.translate(-620, -40 + yb * 70); ctx.scale(1.45, 1.45); ctx.rotate(-(o.bank || 0) * 0.6 + (o.yokeShake || 0) * Math.sin(t * 40) * 0.05);
  tube([[-190, -80], [-175, 30], [175, 30], [190, -80]], 70, 70, "#22262b", { lw: 6 }); rrect(-90, -30, 180, 100, 20, "#33383f", { lw: 5 }); ctx.fillStyle = "#c9ccd2"; ctx.font = "900 24px Nunito"; ctx.textAlign = "center"; ctx.fillText("714", 0, 30);
  ctx.restore();
  // Copilotin rechts
  if (!o.noCo) { const c = pose(Object.assign({ x: 780, y: -330, s: 1.65, turn: -0.55, look: [-0.7, 0], smile: 0.3, thigh: 0.3, shin: 0.6, armL: { a: -0.3, b: -0.9, h: "open" }, armR: { a: 0.3, b: -0.4, h: "open" } }, o.co || {})); idle(c, t, 7); CC("copilot", c, "C");
    const top = c.y - 175 * c.s; ctx.fillStyle = "#2c3138"; ctx.fill(polyPath([[c.x - 330 * c.s, top], [c.x + 1200, top - 30], [c.x + 1200, top + 2000], [c.x - 380 * c.s, top + 2000]])); btnGrid(c.x - 300 * c.s, top + 40, 4, 3, 60, 40, 84, 64, 50, o, 0.5); }
  if (o.leaves) { palm(-700, -880, 2.4, 0.9, t, 0); }
  if (o.smoke) { for (let k = 0; k < 8; k++) ell(-900 + k * 260 + Math.sin(t * 0.7 + k) * 60, -1500 + Math.sin(t * 0.5 + k * 2) * 120 - ((t * 40 + k * 50) % 300), 320, 200, "#8a8a8a", { lw: 0, alpha: 0.18 * o.smoke }); }
}
function cracks(a) { const c = [-600, -1300]; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#f4f8fb"; ctx.lineWidth = 4; for (let k = 0; k < 11; k++) { const an = k / 11 * 6.283 + hash(k, 1, 31); let x = c[0], y = c[1]; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 5; s++) { x += Math.cos(an + (hash(k, s, 32) - 0.5)) * 110; y += Math.sin(an + (hash(k, s, 33) - 0.5)) * 110; ctx.lineTo(x, y); } ctx.stroke(); } for (const r of [60, 150]) { ctx.beginPath(); for (let k = 0; k <= 12; k++) { const an = k / 12 * 6.283; ctx.lineTo(c[0] + Math.cos(an) * r * (0.8 + hash(k, r, 34) * 0.4), c[1] + Math.sin(an) * r * (0.8 + hash(k, r, 35) * 0.4)); } ctx.stroke(); } ctx.restore(); }
function toScreen(x, y) { const p = ctx.getTransform().transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }
function pilotHands(o = {}) {
  const yb = o.yoke || 0, b = (o.bank || 0) * 0.6 - (o.yokeShake || 0) * Math.sin(TNOW * 40) * 0.05;
  const L = o.L || toScreen(-620 - Math.cos(b) * 270, -40 + yb * 70 - 100 + Math.sin(b) * 270);
  const R = o.R || toScreen(-620 + Math.cos(b) * 270, -40 + yb * 70 - 100 - Math.sin(b) * 270);
  screen(); const sl = { sleeve: "#1f2a44", vis: 1 };
  if (!o.noL) povArm(-1, L[0], L[1], o.poseL || "fist", sl);
  if (!o.noR) povArm(1, R[0], R[1], o.poseR || "fist", sl);
}
// ---------- Außen: Meer + Insel ----------
function oceanSide(o = {}) {
  const t = TNOW; sky("#4a8ad0", "#e2eef4", -3000, -100);
  ell(900, -1500, 120, 120, "#fff1b8", { lw: 0 }); cloud(-700, -1400, 1.8); cloud(600, -1100, 1.3);
  ctx.fillStyle = "#2f6f9a"; ctx.fillRect(-8000, -100, 16000, 6000);
  for (let k = 0; k < 24; k++) { const y = -80 + k * k * 4 + k * 18, x0 = ((k * 233 - t * (o.spd || 300)) % 700) - 4000; for (let x = x0; x < 4000; x += 700) line([[x, y], [x + 160, y]], { lw: 4, stroke: "#cfe6f2", alpha: 0.7 }); }
}
function islandSide(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape([[-1300, 40], [-900, -60], [-300, -110], [400, -100], [1000, -50], [1400, 40]], "#e9d39a", { lw: 6 });
  shape([[-800, -70], [-500, -320], [-100, -430], [300, -360], [700, -150], [850, -60]], "#3f8a42", { lw: 6 });
  for (let k = 0; k < 7; k++) palm(-950 + k * 300, -80 + Math.abs(k - 3) * 10, 0.7 + hash(k, 1, 41) * 0.3, k % 2 ? 0.25 : -0.2, t, o.broken === k ? 1 : 0);
  ctx.restore();
}
function sandSpray(x, y, s, u) { if (u <= 0 || u >= 1) return; const a = 1 - u; for (let k = 0; k < 16; k++) { const an = -Math.PI * (0.05 + 0.9 * (k / 15)), r = (200 + 600 * u) * s * (0.6 + hash(k, 1, 6) * 0.6); ell(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.8, (100 + 140 * u) * s, (80 + 100 * u) * s, k % 2 ? "#e9d39a" : "#cdb27a", { lw: 5, alpha: a }); } }
function pilotChar(o) { const c = pose(o); crewExtra(c, CAST.pilot); drawChar(c, CAST.pilot); return c; }
// ===== Shots Video 13 v3: POV – Dein Flugzeug stürzt ab (schnell, Absturz auf einsamer Insel) =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
const camFace = (x, hy, z0, sy = 780, r = 0, sh = 0, sk = 0) => { const z = z0 * 1.3 + Math.max(0, z0 - 1) * 0.6; setCam(x, hy + (960 - sy) / z, z, r, sh, sk); };
let RED = 0, BLACK = 0;
const blink = (t, f = 4) => Math.floor(t * f) % 2 ? 1 : 0.25;
function ALT(t) { const K = [[0, 9800], [T.ocean, 6200], [T.alt, 3800], [T.insel, 1500], [T.pullup, 120], [T.nase, 40], [T.crash, 0]]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], clamp((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return 0; }
const cockCam = (o = {}) => { setCam(o.x ?? 0, o.y ?? -1000, o.z ?? 0.75, o.r || 0, o.shake || 0, 3); applyCam(); };
function comic(str, x, y, size, rot, a, col = "#f2c94a") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font: "Nunito", weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const BAD = { alarm: true, fail1: true, fire2: true, vs: 4200 };
const coPanic = (t, extra = {}) => Object.assign({ mo: 0.55 + 0.25 * Math.sin(t * 13), smile: -0.8, teeth: 1, eyeS: 1.35, pupil: 0.6, browUp: 1, sweat: 1, look: [-0.5, 0], armL: { a: -0.9, b: -1.4, h: "open" }, armR: { a: 0.9, b: 1.4, h: "open" } }, extra);
// A: direkt im Alarm
S(0, T.ext1, (t, lt) => {
  cockCam({ x: -120, z: 0.72, shake: 4, r: 0.03 * Math.sin(t * 7) });
  cockpit({ ...BAD, mode: "sky", fall: 900, bank: 0.12 * Math.sin(t * 3), pitch: -200, alt: ALT(t), co: coPanic(t) });
  pilotHands({ bank: 0.12 * Math.sin(t * 3), yokeShake: 1 }); RED = 0.4 * blink(t);
});
// B: außen – brennendes Flugzeug fällt
S(T.ext1, T.ecam, (t, lt) => {
  setCam(60, -40, 0.6, 0, 2.5, 1); applyCam(); sky("#3d5c86", "#a9bdd0", -3000, 2000);
  for (let i = 0; i < 9; i++) { const y = ((i * 520 - t * 2200) % 4200 + 4200) % 4200 - 2100; cloud(-1400 + hash(i, 1, 2) * 2800, y, 3 + hash(i, 2, 2) * 2, "#dfe5ec"); }
  ctx.save(); ctx.rotate(0.42 + Math.sin(t * 5) * 0.03); smokeTrail(-170, 172, 12, 1, t, "#2e2e34"); planeSide({ fire: 1, engShake: true }); ctx.restore();
  for (let i = 0; i < 16; i++) { const x = -900 + hash(i, 3, 3) * 1800, y = ((i * 300 - t * 3600) % 3400 + 3400) % 3400 - 1700; line([[x, y], [x, y + 300]], { lw: 4, stroke: "#ffffff", alpha: 0.45 }); }
}, { whip: 1 });
// C: ECAM – beide Triebwerke weg
S(T.ecam, T.hands, (t, lt) => { setCam(0, -230, 2.4 + lt * 0.2, 0, 1.5, 2); applyCam(); cockpit({ ...BAD, mode: "sky", alt: ALT(t), noCo: true }); RED = 0.3 * blink(t); }, { whip: -1 });
// C2: Hände am zitternden Steuerhorn
S(T.hands, T.warn, (t, lt) => { cockCam({ x: -500, y: -500, z: 1.0, shake: 3 }); cockpit({ ...BAD, mode: "sky", fall: 900, pitch: -260, alt: ALT(t), yokeShake: 1.5, noCo: true }); pilotHands({ yokeShake: 1.5 }); RED = 0.3 * blink(t); }, { whip: 1 });
// D: Master Warning drücken
S(T.warn, T.co1, (t, lt) => {
  setCam(-820, -800, 2.4, 0, 1.4, 4); applyCam(); cockpit({ ...BAD, mode: "sky", alt: ALT(t), noCo: true });
  const p = toScreen(-820, -820), push = ramp(lt, 0.35, 0.5) * (1 - ramp(lt, 0.7, 0.9));
  screen(); povArm(-1, p[0] + 20, p[1] + 120 - push * 60 + (1 - eout(clamp(lt / 0.35))) * 500, "point", { sleeve: "#1f2a44" }); RED = 0.3 * blink(t);
});
// E: Copilotin panisch
S(T.co1, T.ocean, (t, lt) => { camFace(780, -1200, 1.2, 760, 0, 2, 2); applyCam(); cockpit({ ...BAD, mode: "sky", alt: ALT(t), co: coPanic(t, { x: 780, y: -330, s: 1.65, armL: { a: -2.4, b: -0.4, h: "open" }, armR: { a: 2.4, b: 0.4, h: "open" } }) }); RED = 0.25 * blink(t); }, { whip: -1 });
// F: nur Meer
S(T.ocean, T.alt, (t, lt) => { cockCam({ x: 0, y: -1150, z: 0.95 + lt * 0.05, shake: 2 }); cockpit({ ...BAD, mode: "ocean", h: 900, spd: 700, pitch: 120, bank: 0.06, alt: ALT(t), co: coPanic(t, { look: [0.2, 0.5], mo: 0.2 }) }); pilotHands({ bank: 0.06, yokeShake: 0.6 }); RED = 0.2 * blink(t); }, { whip: 1 });
// G: Höhenmesser rast
S(T.alt, T.ext2, (t, lt) => { setCam(-1010, -450, 3.0, 0, 1.4, 2); applyCam(); cockpit({ ...BAD, mode: "ocean", h: 700, alt: ALT(t), noCo: true }); RED = 0.25 * blink(t); }, { whip: -1 });
// H: außen tief über dem Meer
S(T.ext2, T.insel, (t, lt) => { setCam(lt * 120, -500, 0.5, 0, 1.2, 2); applyCam(); oceanSide({ spd: 600 }); ctx.save(); ctx.translate(-200 + lt * 300, -800 + lt * 120); ctx.scale(0.6, 0.6); ctx.rotate(0.12); smokeTrail(-170, 172, 10, 0.8, t, "#3a3a40"); planeSide({ fire: 0.5 }); ctx.restore(); }, { whip: 1 });
// I: Da! Eine Insel!
S(T.insel, T.co2, (t, lt) => { const z = 1.0 + eio(clamp((lt - 0.2) / 1.2)) * 0.5; cockCam({ x: -480, y: -1250, z, shake: 1.5 }); cockpit({ ...BAD, mode: "ocean", h: 600, spd: 700, pitch: 140, isl: lerp(26000, 15000, lt / 2), alt: ALT(t), noCo: true }); pilotHands({}); RED = 0.15 * blink(t); }, { whip: -1 });
// J: Copilotin zeigt nach vorn
S(T.co2, T.ext3, (t, lt) => { camFace(780, -1200, 1.15, 760, 0, 1.5, 2); applyCam(); cockpit({ ...BAD, mode: "ocean", h: 500, isl: 13000, alt: ALT(t), co: { x: 780, y: -330, s: 1.65, turn: -0.45, mo: 0.5, smile: 0.2, teeth: 1, eyeS: 1.3, browUp: 1, look: [-0.6, 0], armL: { a: -2.0, b: -0.2, h: "point" } } }); RED = 0.15 * blink(t); }, { whip: 1 });
// K: außen – Anflug auf die Insel
S(T.ext3, T.pullup, (t, lt) => { setCam(lt * 160, -350, 0.42, 0, 1.2, 2); applyCam(); oceanSide({ spd: 500 }); islandSide(1500, -60, 0.9, t); ctx.save(); ctx.translate(-700 + lt * 500, -620 + lt * 150); ctx.scale(0.5, 0.5); ctx.rotate(0.1); smokeTrail(-170, 172, 10, 0.7, t, "#3a3a40"); planeSide({}); ctx.restore(); }, { whip: -1 });
// L: PULL UP
S(T.pullup, T.nase, (t, lt) => { setCam(-1010, -450, 2.8 + lt * 0.3, 0, 2, 2); applyCam(); cockpit({ ...BAD, mode: "beach", rush: 0.2, alt: ALT(t), noCo: true }); RED = 0.35 * blink(t, 6); }, { whip: 1 });
// M: Nase hoch – Strand rast heran
S(T.nase, T.crash, (t, lt) => { const u = eio(clamp(lt / 2.6)); cockCam({ x: -250, y: -900, z: 0.9 + u * 0.15, shake: 1 + u * 2 }); cockpit({ ...BAD, mode: "beach", rush: u, pitch: lerp(0, 160, u), yoke: u * 1.6, alt: ALT(t), co: coPanic(t, { look: [0, 0.3], mo: 0.1, armL: { a: -0.4, b: -1.6, h: "fist" } }) }); pilotHands({ yoke: u * 1.6, yokeShake: 0.8 }); RED = 0.2 * blink(t); }, { whip: -1 });
// N: Aufschlag am Strand (außen)
S(T.crash, T.inside, (t, lt) => {
  setCam(120, -260, 0.55, 0, 5, 3); applyCam(); oceanSide({ spd: 0 }); islandSide(300, 0, 1.15, t, { broken: 3 });
  ctx.save(); ctx.translate(lerp(-500, 150, eout(clamp(lt / 1.0))), -80); ctx.scale(0.62, 0.62); ctx.rotate(-0.08 + lt * 0.1); planeSide({ fire: 0.6 }); ctx.restore();
  sandSpray(150, -40, 1.3, lt / 1.1); sandSpray(500, -40, 1.0, (lt - 0.2) / 1.0);
  comic("KRACH!", 0, -900, 150, -0.08, eout(clamp(lt / 0.12)), "#ffd04a");
  screen(); ctx.fillStyle = "#fff6d8"; ctx.globalAlpha = (1 - clamp(lt / 0.15)) * 0.8; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
});
// O: drinnen – Sand knallt gegen die Scheibe, Riss, Schwarz
S(T.inside, T.black, (t, lt) => { cockCam({ x: -100, y: -1000, z: 0.8, shake: 6, r: 0.06 * Math.sin(t * 17) }); cockpit({ ...BAD, mode: "beach", rush: 1, pitch: 160, splash: clamp(lt / 0.4), crack: clamp((lt - 0.3) / 0.1), alt: 0, co: coPanic(t) }); pilotHands({ yokeShake: 3 }); RED = 0.3; });
// P: Schwarz, Piepen
S(T.black, T.wreck, (t, lt) => { screen(); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); BLACK = 0; });
// Q: Wrack-Cockpit – lebe ich?
S(T.wreck, T.ext4, (t, lt) => {
  cockCam({ x: -150, y: -1050, z: 0.82 + lt * 0.02 });
  cockpit({ mode: "wreck", pitch: 60, bank: -0.08, crack: 1, dead: 0.85, alt: 0, smoke: 1, leaves: true, co: { look: [0, 0.6], smile: -0.2, open: 0.15, hdy: 20, tilt: 0.25 } });
  pilotHands({ poseL: "open", poseR: "open" });
  BLACK = 1 - clamp(lt / 1.2);
});
// R: außen – Wrack am Strand, du stehst davor
S(T.ext4, T.wide, (t, lt) => {
  camFace(120, -800, 0.6 + lt * 0.03, 760); applyCam(); oceanSide({ spd: 40 }); islandSide(700, -40, 1.3, t, { broken: 2 });
  ctx.save(); ctx.translate(500, -170); ctx.scale(0.75, 0.75); ctx.rotate(-0.1); planeSide({}); smokeTrail(-170, 100, 8, 0.6, t, "#5a5a60"); ctx.restore();
  ctx.fillStyle = "#e9d39a"; ctx.fillRect(-4000, 60, 8000, 3000);
  pilotChar({ x: -250, y: 260, s: 1.0, turn: 0.45, look: [0.6, -0.1], smile: -0.3, open: 1.1, browUp: 0.6, armL: { a: -0.3, b: -0.2, h: "open" }, armR: { a: 0.6, b: -2.0, h: "open" } });
}, { whip: 1 });
// S: Drohne – winzige Insel mitten im Ozean
S(T.wide, T.ende, (t, lt) => {
  const z = 0.5 - eio(clamp(lt / 4.5)) * 0.32; setCam(0, -200, z); applyCam();
  ctx.fillStyle = "#2f6f9a"; ctx.fillRect(-9000, -9000, 18000, 18000);
  for (let k = 0; k < 60; k++) { const x = (hash(k, 1, 51) - 0.5) * 9000, y = (hash(k, 2, 51) - 0.5) * 9000 + Math.sin(t + k) * 20; line([[x, y], [x + 120, y]], { lw: 4, stroke: "#cfe6f2", alpha: 0.5 }); }
  ell(0, 0, 1100, 640, "#7fc3d6", { lw: 0 }); ell(0, 0, 900, 500, "#e9d39a", { lw: 6 }); ell(-60, -40, 620, 330, "#3f8a42", { lw: 6 });
  for (let k = 0; k < 9; k++) palm(-500 + k * 125, -120 + (k % 3) * 80, 0.45, 0.2, t);
  ctx.save(); ctx.translate(420, 300); ctx.scale(0.3, 0.3); ctx.rotate(-0.4); planeSide({}); ctx.restore();
  for (let k = 0; k < 9; k++) { const u = ((t * 0.3 + k / 9) % 1); ell(470 + u * 200, 260 - u * 1100, 60 + u * 160, 50 + u * 120, "#5a5a60", { lw: 0, alpha: 0.5 * (1 - u) }); }
});

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0; BLACK = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  let sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(255,30,20,0)"); g.addColorStop(1, `rgba(255,30,20,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (BLACK > 0) { ctx.fillStyle = "#000"; ctx.globalAlpha = BLACK; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  main.setTransform(1, 0, 0, 1, 0, 0);
  const wp = sh.whip && lt < 0.14 ? (1 - lt / 0.14) : 0;
  if (wp > 0) { main.globalAlpha = 1; main.drawImage(buf, sh.whip * wp * 180, 0); main.globalAlpha = 0.35; for (let k = 1; k <= 5; k++) main.drawImage(buf, sh.whip * wp * (180 - k * 60), 0); main.globalAlpha = 1; }
  else main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
