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
// ===== Video 15: Fentanyl – Bus, Körper, Gehirn, Infografiken =====
CAST.mann = { skin: "#e6bf9f", hair: "#4a3a2e", style: "short", top: "#5d6470", topStyle: "hoodie", pants: "#3a3d44", shoes: "#2a2a2a", bw: 1.05, hw: 70, stache: true };
CAST.teen = { skin: "#a8714a", hair: "#2a1d18", style: "curly", top: "#c84b3a", topStyle: "hoodie", pants: "#2f3b55", shoes: "#ece4d6", bw: 1.0, hw: 70 };
CAST.freund = { skin: SKIN, hair: "#d8a85a", style: "cap", cap: "#3a6ab0", top: "#e0b03a", topStyle: "tee", pants: "#3f4f78", shoes: "#2a2a2a", bw: 1.0, hw: 70 };
let GREY = 0;
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const FLOOR = 0;

// ---------- Bus (Innenansicht, Blick auf die Fensterseite) ----------
function bgBus(t, o = {}) {
  const spd = o.speed ?? 900, dark = o.dark || 0;
  // draußen: Himmel + vorbeiziehende Stadt
  sky("#9cc0d8", "#e3e6dc", -1700, -700);
  for (let i = -8; i < 14; i++) {
    const x = ((i * 520 - t * spd) % 9360 + 9360) % 9360 - 3600, h = 500 + hash(i + 40, 1, 9) * 600;
    const col = ["#c9a98a", "#b9c2b0", "#d6b9a0", "#a9b6c2", "#cdbb9a"][Math.abs(i) % 5];
    rect(x, -720 - h, 470, h + 40, col, { lw: 5 });
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) rect(x + 50 + q * 140, -680 - h + 70 + r * 130, 80, 80, "#e9eef0", { lw: 3.5 });
  }
  for (let i = 0; i < 8; i++) { const x = ((i * 1300 - t * spd * 1.6) % 10400 + 10400) % 10400 - 4000; tree(x, -650, 0.8); }
  // Buswand mit Fenstern
  const wall = "#e7e1d3";
  ctx.fillStyle = wall; ctx.fillRect(-4000, -2400, 8000, 700); ctx.fillRect(-4000, -760, 8000, 800);
  for (let i = -4; i <= 4; i++) { rect(i * 900 - 70, -1720, 140, 980, wall, { lw: 6 }); }
  rect(-4000, -1745, 8000, 40, "#c9c1b0", { lw: 5 }); rect(-4000, -770, 8000, 40, "#c9c1b0", { lw: 5 });
  flat([[-4000, -1705], [4000, -1705], [4000, -770], [-4000, -770]], "#bfe0f0", 0.12);
  // Werbestreifen + Haltestangen
  for (let i = -3; i <= 3; i++) { rrect(i * 900 + 160, -2060, 580, 170, 18, ["#f2c94a", "#7fb3d8", "#e88a7a"][Math.abs(i) % 3], { lw: 5 }); text(["NÄCHSTER HALT", "BITTE FESTHALTEN", "LINIE 42"][Math.abs(i) % 3], i * 900 + 450, -1975, 54, { font: "Nunito", weight: "900", fill: "#2a1d18" }); }
  rect(-4000, -2160, 8000, 26, "#d8b440", { lw: 5 });
  for (let i = -4; i <= 4; i++) { const x = i * 900 + 450 + Math.sin(t * 2 + i) * 6; line([[x - 4, -2134], [x, -1990]], { lw: 5 }); ell(x, -1965, 30, 36, null, { lw: 7 }); }
  for (let i = -4; i <= 4; i++) rect(i * 900 - 15, -2140, 30, 2140, "#e8c440", { lw: 5 });
  // Boden
  ctx.fillStyle = "#6f7378"; ctx.fillRect(-4000, 0, 8000, 2000);
  for (let k = -40; k < 40; k++) flatEll(k * 110, 60 + (k % 3) * 40, 14, 6, "#000", 0.12);
  if (dark) { ctx.fillStyle = `rgba(20,24,40,${dark})`; ctx.fillRect(-4000, -3000, 8000, 6000); }
}
function busSeat(x, s = 1, col = "#3f62a8") {
  ctx.save(); ctx.translate(x, FLOOR); ctx.scale(s, s);
  rect(-20, -110, 40, 110, "#8a8f96", { lw: 5 });
  rrect(-150, -560, 70, 460, 24, col, { lw: 6, inner: () => { for (let k = 0; k < 8; k++) flatEll(-115, -520 + k * 55, 12, 8, "#f2c94a", 0.7); } });
  rrect(-160, -170, 330, 70, 22, col, { lw: 6, inner: () => { for (let k = 0; k < 6; k++) flatEll(-120 + k * 55, -135, 12, 8, "#f2c94a", 0.7); } });
  ctx.restore();
}
// Sitzende Figur im Profil (turn > 0 = schaut nach rechts). fold 0..1 = zusammengeklappt
function sitter(sp, o) {
  const c = pose({ x: o.x, y: FLOOR + 55, s: o.s || 1, turn: 0.75, noShadow: true, shin: 1.45, ...o.face });
  c.legL = { a: 1.45, b: -1.5 }; c.legR = { a: 1.35, b: -1.4 };
  const f = o.fold || 0, br = Math.sin(TNOW * (o.breath ?? 1.6)) * (1 - f * 0.7);
  c.lean = lerp(0.05, 0.95, f) + br * 0.015; c.tilt = lerp(0, 0.55, f); c.hdx = f * 30; c.hdy = f * 30;
  c.armL = { a: lerp(0.4, 0.15, f), b: lerp(-1.2, 0, f), h: "open" }; c.armR = { a: lerp(0.5, 0.25, f), b: lerp(-1.1, 0.1, f), h: "open" };
  if (o.arms) Object.assign(c, o.arms);
  Object.assign(c, o.face || {});
  drawChar(c, sp); return c;
}
const manFace = (f, extra = {}) => ({ open: lerp(1, 0.12, f), look: [0.3, 0.9], smile: -0.1, mo: f * 0.12, eyeS: 0.95, pupil: 0.45, ...extra });

// ---------- Röntgen / Infografik-Hintergrund ----------
function bgInfo(t, col = "#10203a", grid = "#2a4a70") {
  ctx.fillStyle = col; ctx.fillRect(-4000, -4000, 8000, 8000);
  ctx.save(); ctx.globalAlpha = 0.35; for (let x = -2000; x <= 2000; x += 120) line([[x, -2000], [x, 2000]], { lw: 2, stroke: grid, wob: 0.6 }); for (let y = -2000; y <= 2000; y += 120) line([[-2000, y], [2000, y]], { lw: 2, stroke: grid, wob: 0.6 }); ctx.restore();
  for (let k = 0; k < 26; k++) { const x = (hash(k, 1, 4) - 0.5) * 1400, y = ((hash(k, 2, 4) * 2400 - t * 40 * (0.5 + hash(k, 3, 4))) % 2400 + 2400) % 2400 - 1200; flatEll(x, y, 4, 4, "#8fd0ff", 0.4); }
}
// Gehirn (Seitenansicht). o.glow: Belohnungszentrum, o.stem: Hirnstamm rot, o.face
function brain(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // Hirnstamm + Kleinhirn
  tube([[40, 120], [60, 260], [70, 380]], 90, 70, o.stem ? `hsl(0,75%,${55 + 10 * Math.sin(TNOW * 8)}%)` : "#e8a0a8", { lw: 6 });
  ell(170, 160, 120, 80, "#e48f9c", { lw: 6, inner: () => { for (let k = 0; k < 5; k++) line([[90, 120 + k * 20], [250, 125 + k * 20]], { lw: 3, stroke: "#b8606e" }); } });
  // Großhirn
  const P = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, r = 1 + 0.04 * Math.sin(a * 7); P.push([Math.cos(a) * 330 * r, Math.sin(a) * 230 * r - 20 - (Math.sin(a) > 0 ? Math.sin(a) * 40 : 0)]); }
  shape(P, o.col || "#f2a7b4", { lw: 7, inner: () => {
    for (let k = 0; k < 9; k++) { const yy = -200 + k * 50; line([[-300, yy], [-200, yy + 20 * Math.sin(k)], [-80, yy - 15], [40, yy + 20], [160, yy - 10], [300, yy + 15]], { lw: 4, stroke: "#c66a7c" }); }
    if (o.glow) { const g = o.glow; ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let r = 0; r < 4; r++) flatEll(-30, 40, 90 + r * 55 * g, 70 + r * 45 * g, "#ffd84a", 0.25 * g); ctx.restore(); }
  } });
  if (o.face) { const f = o.face; for (const sd of [-1, 1]) { if (f.heart) heart(sd * 95, -40, 46 + 6 * Math.sin(TNOW * 10), "#e8323e"); else { ell(sd * 95, -40, 34, 38, "#fbf8f2", { lw: 5 }); flatEll(sd * 95, -34, 14, 14, "#1c1210"); } } line([[-60, 60], [0, 90 + (f.smile || 0) * 30], [60, 60]], { lw: 7 }); }
  ctx.restore();
}
function heart(x, y, r, col) { const P = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, X = 16 * Math.pow(Math.sin(a), 3), Y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); P.push([x + X * r / 16, y + Y * r / 16]); } shape(P, col, { lw: 5 }); }
// Synapse: oben Nervenende, unten Membran mit Rezeptoren
function synapse(t, o = {}) {
  const nR = o.nRec ?? 8, alive = o.alive ?? nR;
  shape([[-700, -1200], [700, -1200], [520, -480], [300, -360], [0, -330], [-300, -360], [-520, -480]], "#d98fd0", { lw: 7, inner: () => { for (let k = 0; k < 9; k++) ell(-380 + k * 95, -480 + (k % 2) * 40, 34, 34, "#f2c6ea", { lw: 4 }); } });
  shape([[-700, 1200], [-700, 320], [-350, 290], [0, 280], [350, 290], [700, 320], [700, 1200]], "#7fb0e0", { lw: 7 });
  const recX = (k) => -560 + k * (1120 / (nR - 1));
  for (let k = 0; k < nR; k++) { const vis = clamp(alive - k, 0, 1); if (vis <= 0) continue; ctx.save(); ctx.globalAlpha *= vis; const x = recX(k), y = 300 + (1 - vis) * 60; shape([[x - 50, y + 60], [x - 50, y - 30], [x - 30, y - 30], [x - 22, y + 20], [x + 22, y + 20], [x + 30, y - 30], [x + 50, y - 30], [x + 50, y + 60]], o.recCol || "#4a7ac4", { lw: 5 }); ctx.restore(); }
  // Opioid-Moleküle fallen in die Rezeptoren
  if (o.drug) { for (let k = 0; k < nR; k++) { if (k >= alive) continue; const u = eio(clamp((o.drug - k * 0.06) / 0.7)); const x = lerp(recX(k) + (hash(k, 1, 2) - 0.5) * 300, recX(k), u), y = lerp(-280 - hash(k, 2, 2) * 300, 300, u); molecule(x, y, 0.8, t + k); } }
  // Dopamin
  if (o.dopa) { const n = Math.floor(160 * o.dopa); for (let k = 0; k < n; k++) { const a = hash(k, 3, 3) * Math.PI * 2, sp = 200 + hash(k, 4, 3) * 900, u = ((t * 0.6 + hash(k, 5, 3)) % 1); const x = Math.cos(a) * sp * u * 1.2, y = -330 + Math.abs(Math.sin(a)) * sp * u; ctx.save(); ctx.globalCompositeOperation = "lighter"; flatEll(x, y, 18, 18, "#ffd84a", 0.9 * (1 - u * 0.5)); flatEll(x, y, 34, 34, "#ffb020", 0.25); ctx.restore(); } }
}
function molecule(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2) * 0.4); for (const [dx, dy] of [[0, 0], [38, -22], [38, 22], [-38, -22], [-38, 22], [0, -44]]) ell(dx, dy, 22, 22, "#e8423e", { lw: 4.5 }); ctx.restore(); }
// Lunge, b = Atemphase 0..1
function lungs(x, y, s, b, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tube([[0, -330], [0, -140]], 46, 46, "#e9d2c4", { lw: 6 }); line([[0, -140], [-90, -60]], { lw: 22, stroke: "#e9d2c4" }); line([[0, -140], [90, -60]], { lw: 22, stroke: "#e9d2c4" });
  const k = 1 + b * 0.16, col = o.col || "#ef8f8f";
  for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd * k, k); shape([[30, -200], [120, -230], [220, -150], [260, 40], [240, 200], [150, 240], [60, 200], [30, 60]], col, { lw: 7, inner: () => { for (let q = 0; q < 6; q++) line([[60, -120 + q * 50], [140, -100 + q * 55], [200, -60 + q * 50]], { lw: 3, stroke: "#c45a62" }); } }); ctx.restore(); }
  ctx.restore();
}
// Zahl-/Balken-Anzeige
function meter(x, y, w, label, val, max, col, unit = "") {
  rrect(x, y, w, 120, 26, "#1a2a44", { lw: 6 });
  rrect(x + 14, y + 66, (w - 28) * clamp(val / max), 38, 14, col, { lw: 0 });
  text(label, x + 24, y + 36, 46, { font: "Nunito", weight: "900", fill: "#fff", align: "left" });
  text(Math.round(val) + unit, x + w - 24, y + 36, 50, { font: "Nunito", weight: "900", fill: col, align: "right" });
}
// Atemkurve (Monitor)
function monitor(t, x, y, w, h, rate, amp, col = "#5ef08a", t0 = 0) {
  rrect(x, y, w, h, 30, "#0c1418", { lw: 7 });
  ctx.save(); ctx.beginPath(); ctx.rect(x + 20, y + 20, w - 40, h - 40); ctx.clip();
  const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120, tt = t - (1 - u) * 6; const r = rate(tt), a = amp(tt); pts.push([x + 20 + u * (w - 40), y + h / 2 - Math.sin(Math.max(0, tt - t0) * r * Math.PI * 2 / 60) * a * h * 0.35]); }
  line(pts, { lw: 8, stroke: col, wob: 0.5 }); ctx.restore();
}
// Sprühflasche Naloxon + Handy mit 112
function naloxon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-60, -60, 120, 260, 30, "#f4f2ee", { lw: 6 }); rect(-34, -150, 68, 90, "#f4f2ee", { lw: 6 }); rrect(-22, -230, 44, 90, 18, "#e9e4da", { lw: 5 }); rect(-60, 10, 120, 90, "#e8423e", { lw: 5 }); text("NALOXON", 0, 55, 30, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore(); }
function phone(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  rrect(-110, -210, 220, 420, 34, "#1c1c22", { lw: 6 }); rect(-92, -180, 184, 360, o.scr || "#2a3a50", { lw: 0 });
  if (o.call) { text("112", 0, -80, 86, { font: "Nunito", weight: "900", fill: "#fff" }); text("Notruf …", 0, -10, 34, { font: "Nunito", weight: "900", fill: "#bfe3f5" }); ell(0, 110, 44, 44, "#e8423e", { lw: 5 }); }
  if (o.rec) { ell(-60, -150, 12, 12, "#e8423e", { lw: 0 }); text("REC", -10, -150, 28, { font: "Nunito", weight: "900", fill: "#fff" }); }
  ctx.restore();
}
// ===== Shots Video 15: Was passiert, wenn man Fentanyl nimmt? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, RED = 0;
// Bus-Szene: Mann zusammengeklappt, Teens lachen/filmen
function busScene(t, o = {}) {
  bgBus(t, { speed: o.speed ?? 900, dark: o.dark || 0 });
  busSeat(0); busSeat(-900, 1, "#3f62a8");
  sitter(CAST.mann, { x: 30, fold: o.fold ?? 1, breath: o.breath, face: manFace(o.fold ?? 1, { blue: o.blue || 0, open: o.eyes ?? lerp(1, 0.12, o.fold ?? 1) }) });
  if (o.teens !== false) {
    const k = talk("K", t), laugh = o.laugh ?? 1;
    const tc = pose({ x: 590, y: FLOOR, turn: -0.55, smile: laugh ? 0.9 : -0.3, mo: laugh ? Math.max(k, 0.25 + 0.2 * Math.sin(t * 16)) : 0, teeth: laugh, open: laugh ? 0.55 : 1.1, eyeS: laugh ? 1 : 1.2, look: [-0.7, 0.3], browUp: laugh ? 0 : 1,
      armL: { a: -2.05, b: 0.35, h: "fist" }, armR: { a: 0.3 + 0.1 * Math.sin(t * 9), b: -0.9, h: "open" } });
    tc.hop = laugh ? Math.abs(Math.sin(t * 9)) * 6 : 0; tc.extra = (R, AL) => phone(AL.w[0] - 10, AL.w[1] - 70, 0.42, { rec: true, rot: -0.1 });
    if (o.teenPose) Object.assign(tc, o.teenPose(tc));
    drawChar(tc, CAST.teen);
    if (o.friend !== false) {
      const fc = pose({ x: 860, y: FLOOR, turn: -0.35, smile: laugh ? 0.85 : -0.3, mo: laugh ? 0.4 + 0.25 * Math.sin(t * 14) : 0, teeth: laugh, open: laugh ? 0.5 : 1.1, look: [-0.8, 0.3],
        armL: { a: -1.7, b: -0.1, h: "point" }, armR: { a: 0.4, b: -1.6, h: "fist" } });
      fc.hop = laugh ? Math.abs(Math.sin(t * 8 + 1)) * 6 : 0; if (o.friendPose) Object.assign(fc, o.friendPose(fc)); drawChar(fc, CAST.freund);
    }
  }
}
const info = (t) => { setCam(0, 0, 1); applyCam(); bgInfo(t); };
const label = (str, x, y, size, a, col = "#fff") => comic(str, x, y, size, 0, a, col);

// A: Bus – „Haha, guck mal!“
S(0, T.s1, (t, lt) => { setCam(lerp(420, 390, lt / 4), -480, 0.86 + lt * 0.015); applyCam(); busScene(t); });
// B: Freeze – „Lustig? Ganz und gar nicht.“
S(T.s1, T.s2, (t, lt) => { const u = eio(clamp(lt / 1.6)); setCam(lerp(390, 200, u), lerp(-480, -380, u), lerp(0.92, 1.4, u), 0, lt < 0.25 ? 3 : 0); applyCam(); busScene(T.s1 - 0.05); GREY = clamp(lt / 0.3); });
// C: Nahaufnahme Fold → Röntgen
S(T.s2, T.s3, (t, lt) => {
  const xr = ramp(t, T.koerper, T.koerper + 0.5);
  setCam(150, -330, 1.05 + lt * 0.04); applyCam(); busScene(t, { teens: false, speed: 500 });
  if (xr < 1) { const a = clamp((lt - 0.4) / 0.3) * (1 - xr); line([[200, -550], [260, -420]], { lw: 9, stroke: "#f2c94a", alpha: a }); label("FENTANYL-FOLD", 150, -610, 84, a, "#f2c94a"); }
  if (xr > 0) {
    screen(); ctx.fillStyle = `rgba(12,28,60,${0.88 * xr})`; ctx.fillRect(0, 0, W, H); applyCam();
    ctx.save(); ctx.globalAlpha = xr; ctx.translate(180, -330); ctx.rotate(0.9); brain(0, -20, 0.2, { glow: 0.4 * Math.sin(t * 6) + 0.6 }); ctx.restore();
    ctx.save(); ctx.globalAlpha = xr; lungs(300, -170, 0.38, (Math.sin(t * 2) + 1) / 2); heart(250, -140, 40 + 4 * Math.sin(t * 9), "#e8423e"); ctx.restore();
  }
});
// D: Opioid, 50×, 2 mg
S(T.s3, T.j1, (t, lt) => {
  info(t);
  const a1 = pop(t, T.s3 + 0.1), p50 = pop(t, T.fuenfzig, 0.3), mg = ramp(t, T.mg - 0.1, T.mg + 0.3);
  if (mg < 1) {
    ctx.save(); ctx.globalAlpha = 1 - mg;
    const mf = 1 - ramp(t, T.fuenfzig - 0.2, T.fuenfzig + 0.1); ctx.save(); ctx.globalAlpha *= mf; ctx.translate(0, -150); ctx.scale(a1, a1); molecule(0, 0, 3.2, t); ctx.restore(); label("OPIOID", 0, -520, 140, a1 * mf, "#ff6a5a");
    if (p50 > 0) {
      rrect(-420, 260 - 120, 240, 120, 20, "#cfd8e2", { lw: 6 }); label("Heroin", -300, 330, 60, 1);
      const hb = 120 + 900 * eout(clamp((t - T.fuenfzig) / 0.6)); rrect(160, 260 - hb * 0.6, 240, hb * 0.6, 20, "#e8423e", { lw: 6 }); label("Fentanyl", 280, 330, 60, 1);
      comic("×50", 0, -640, 200, -0.08, p50, "#ffd84a");
    }
    ctx.restore();
  }
  if (mg > 0) {
    const z = 1 + eio(ramp(t, T.koern, T.koern + 0.8)) * 1.8, zc = (z - 1) / 1.8; ctx.save(); ctx.globalAlpha = mg; ctx.translate(-170 * zc * z, -330 * zc * z + 200 * zc); ctx.scale(z, z);
    ell(-170, 120, 260, 260, "#c9874a", { lw: 7, inner: () => ell(-170, 120, 215, 215, "#b87a40", { lw: 4 }) }); text("1", -170, 120, 220, { font: "Nunito", weight: "900", fill: "#a86a34" });
    for (let k = 0; k < 6; k++) ell(170 + (hash(k, 1, 9) - 0.5) * 50, 330 + (hash(k, 2, 9) - 0.5) * 24, 6, 5, "#f4f2ee", { lw: 2.5 });
    line([[230, 280], [330, 150]], { lw: 6, stroke: "#fff" });
    ctx.restore();
    label("2 mg", 0, -560, 170, pop(t, T.mg), "#fff"); label("= TÖDLICH", 0, -400, 120, pop(t, T.mg + 0.5), "#ff4a3a");
    label("1-Cent-Münze", -170, 540, 50, mg * (1 - ramp(t, T.koern, T.koern + 0.3)), "#cfd8e2");
  }
});
// E: Gehirn → Synapse → Dopamin
S(T.s4, T.s5, (t, lt) => {
  info(t, "#160f2a"); const zi = eio(ramp(t, T.s4 + 1.4, T.s4 + 2.2));
  if (zi < 1) { ctx.save(); ctx.globalAlpha = 1 - zi; const z = 1 + zi * 3; ctx.scale(z, z); brain(0, -100, 1.15, {}); ell(-40, -60, 60, 60, null, { lw: 8, stroke: "#ffd84a" }); ctx.restore(); label("GEHIRN", 0, -620, 110, pop(t, T.s4 + 0.1) * (1 - zi)); }
  if (zi > 0) {
    ctx.save(); ctx.globalAlpha = zi; ctx.scale(0.75, 0.75);
    synapse(t, { drug: Math.max(0, t - T.s4 - 2.0), dopa: ramp(t, T.dopa, T.dopa + 0.8) });
    ctx.restore();
    label("Rezeptoren", 0, 520, 70, zi * (1 - ramp(t, T.dopa, T.dopa + 0.3)), "#9fd0ff");
    label("DOPAMIN", 0, -720, 140, pop(t, T.dopa + 0.2), "#ffd84a");
  }
});
// F: Balken – Essen, Zocken, Liebe, Fentanyl
S(T.s5, T.j2, (t, lt) => {
  const den = t > T.denkt - 0.05 ? 1 : 0;
  info(t, "#1a1430");
  if (den < 1) {
    ctx.save(); ctx.globalAlpha = 1 - den;
    const items = [["Essen", 260, "#7fd35a"], ["Zocken", 330, "#3aa0ff"], ["Liebe", 400, "#ff6aa8"], ["Fentanyl", 2600, "#e8423e"]];
    const ts = [T.s5 + 0.05, T.s5 + 0.6, T.s5 + 1.3, T.s5 + 2.0];
    label("DOPAMIN", 0, -760, 110, 1, "#ffd84a");
    line([[-460, 560], [460, 560]], { lw: 8, stroke: "#fff" });
    items.forEach(([n, h, c], i) => {
      const u = eout(clamp((t - ts[i]) / (i === 3 ? 1.2 : 0.4))), x = -345 + i * 230, hh = h * u;
      if (u <= 0) return; rrect(x - 85, 560 - hh, 170, hh, 18, c, { lw: 6 }); label(n, x, 630, 52, 1);
      if (i === 0) { ell(x, 560 - hh - 60, 60, 24, "#c9874a", { lw: 4 }); rect(x - 60, 560 - hh - 52, 120, 16, "#7fd35a", { lw: 3 }); ell(x, 560 - hh - 30, 60, 20, "#c9874a", { lw: 4 }); }
      if (i === 1) { rrect(x - 60, 560 - hh - 90, 120, 64, 26, "#2a2d33", { lw: 4 }); ell(x - 28, 560 - hh - 58, 10, 10, "#3aa0ff", { lw: 0 }); ell(x + 28, 560 - hh - 58, 10, 10, "#e8423e", { lw: 0 }); }
      if (i === 2) heart(x, 560 - hh - 60, 50, "#ff6aa8");
    });
    if (t > ts[3] + 0.5) { comic("KEIN VERGLEICH", 60, -460, 96, -0.1, pop(t, ts[3] + 0.5), "#ff4a3a"); RED = 0.25 * clamp(1 - (t - ts[3] - 0.5)); }
    ctx.restore();
  }
  if (den > 0) { ctx.save(); ctx.globalAlpha = den; brain(0, 150, 1.0, { face: { heart: true, smile: 1 }, glow: 1 }); ctx.restore(); thought(0, -560, 820, 300, "Das Wichtigste der Welt!", 78, den); }
});
// G: Toleranz – Rezeptoren verschwinden, Dosis wächst
S(T.s6, T.s7, (t, lt) => {
  info(t, "#160f2a");
  const alive = lerp(8, 3, eio(ramp(t, T.s6 + 0.8, T.mehr)));
  ctx.save(); ctx.translate(0, -250); ctx.scale(0.6, 0.6); synapse(t, { alive, dopa: lerp(0.8, 0.2, ramp(t, T.s6 + 0.8, T.mehr)), drug: 2 }); ctx.restore();
  label("Gehirn stumpft ab", 0, -780, 92, pop(t, T.s6 + 0.9), "#9fd0ff");
  const ds = [[T.mehr, "1×", 0.5], [T.mehr + 0.6, "2×", 0.8], [T.noch, "4×", 1.2], [T.noch + 0.5, "8×", 1.8]];
  ds.forEach(([t0, s, sz], i) => { const p = pop(t, t0); if (p <= 0) return; const x = -390 + i * 260, y = 600; for (let k = 0; k < 5 * sz * sz; k++) ell(x + (hash(k, i, 5) - 0.5) * 100 * sz, y - hash(k, i + 9, 5) * 70 * sz, 14, 11, "#f4f2ee", { lw: 2.5, alpha: p }); label(s, x, y + 110, 90 * Math.min(1.4, p), 1, i === 3 ? "#ff4a3a" : "#fff"); });
  if (t > T.noch + 0.5) RED = 0.2 * clamp(1 - (t - T.noch - 0.5) * 2);
});
// H: Entzug – grau, zittern
S(T.s7, T.s8, (t, lt) => {
  const sh = t > T.entzug ? 1 : 0.2;
  setCam(-170 + noise(t * 20, 3) * 6 * sh, -560, 1.25 + lt * 0.02, 0, sh * 0.6); applyCam(); bgBedroom({});
  const c = pose({ x: -180 + noise(t * 30, 1) * 8 * sh, y: -160 + 118, turn: 0.2, noShadow: true, smile: -0.9, mo: 0.15 + 0.1 * Math.sin(t * 20), teeth: 1, brow: -1, eyeS: 1.1, open: 0.8, look: [0, 0.4], sweat: t > T.schweiss ? 1 : 0.3, blush: 0 });
  c.legL = { a: -1.4, b: 1.5 }; c.legR = { a: -1.3, b: 1.4 }; c.lean = 0.25; c.armL = { a: 1.2, b: 1.3, h: "fist" }; c.armR = { a: -1.2, b: -1.3, h: "fist" }; c.tilt = 0.1 + noise(t * 25, 4) * 0.05 * sh;
  drawChar(c, CAST.mann);
  GREY = 0.85;
  const W4 = [[T.schmerz, "SCHMERZEN", -170, -1080, -0.06], [T.zittern, "ZITTERN", -170, -960, 0.05], [T.schweiss, "SCHWEISS", -170, -300, 0.04], [T.panik, "PANIK", -170, -180, -0.05]];
  for (const [t0, s, x, y, r] of W4) comic(s, x, y, 104, r, pop(t, t0), "#e8423e");
  label("ENTZUG", -170, -1100, 130, pop(t, T.entzug) * (t < T.schmerz + 0.1 ? 1 : 0), "#fff");
});
// I: Graph – Hochs werden kleiner, Normal sinkt
S(T.s8, T.j3, (t, lt) => {
  info(t, "#12182a");
  const x0 = -440, x1 = 440, y0 = 180, prog = clamp((t - T.s8 - 0.2) / 3.6);
  line([[x0, -640], [x0, 560], [x1, 560]], { lw: 8, stroke: "#fff" }); label("Gefühl", x0 + 120, -690, 58, 1, "#cfd8e2"); label("Zeit", x1 - 40, 620, 52, 1, "#cfd8e2");
  ctx.save(); ctx.setLineDash([22, 18]); line([[x0, y0], [x1, y0]], { lw: 5, stroke: "#7fd35a", wob: 0 }); ctx.restore(); label("normal", x1 - 90, y0 - 44, 48, 1, "#7fd35a");
  const f = (u) => { const base = y0 + u * 300, k = u * 4, ph = k % 1, peak = 600 * Math.pow(1 - u, 1.6); return base - peak * Math.exp(-Math.pow((ph - 0.25) * 9, 2)); };
  const pts = []; for (let i = 0; i <= 160 * prog; i++) { const u = i / 160; pts.push([lerp(x0, x1, u), f(u)]); }
  if (pts.length > 1) line(pts, { lw: 10, stroke: "#ffd84a", wob: 0.8 });
  comic("high", -320, -380, 64, -0.1, pop(t, T.s8 + 0.8), "#ffd84a");
  label("nur noch „normal“?", 160, -220, 64, pop(t, T.normal), "#fff");
  if (t > T.sucht) { screen(); ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, W, H); applyCam(); comic("SUCHT", 0, 0, 230, -0.05, pop(t, T.sucht, 0.25), "#ff4a3a"); for (let k = 0; k < 9; k++) ell(-480 + k * 120, 170 + Math.sin(k) * 10, 44, 28, null, { lw: 12, stroke: "#9aa3ad", rot: k % 2 ? 1.2 : 0, alpha: pop(t, T.sucht + 0.2) }); RED = 0.25; }
});
// J: Röntgen-Kopf – Hirnstamm = Atemzentrum
S(T.s9, T.s10, (t, lt) => {
  const z = 1 + eio(ramp(t, T.atmung - 0.4, T.atmung + 0.6)) * 0.3;
  setCam(0, -480 - (z - 1) * 900, 0.78 * z); applyCam(); bgInfo(t, "#0e1a30");
  // Kopf + Körper als Röntgen-Umriss
  shape([[-160, -1260], [120, -1300], [300, -1150], [330, -950], [380, -860], [320, -820], [330, -720], [260, -640], [120, -620], [90, -520], [360, -420], [420, 300], [-420, 300], [-380, -420], [-90, -520], [-90, -640], [-260, -760], [-300, -1000]], "rgba(140,200,255,0.12)", { lw: 6, stroke: "#8fd0ff" });
  brain(10, -1010, 0.52, { stem: t > T.atmung, glow: 0.6 });
  lungs(0, -90, 0.95, (Math.sin(t * 2.2) + 1) / 2, {}); heart(70, -30, 60 + 5 * Math.sin(t * 9), "#e8423e");
  if (t > T.atmung) { line([[60, -830], [300, -760]], { lw: 7, stroke: "#ff6a5a" }); label("Atemzentrum", 250, -700, 64, pop(t, T.atmung), "#ff6a5a"); }
  label("Hirnstamm", -230, -1350, 70, pop(t, T.s9 + 1.4) * (t < T.atmung ? 1 : 0), "#ffd84a");
});
// K: Atmung verlangsamt, Sauerstoff sinkt, Lippen blau
const RATE = (tt) => lerp(16, 3, clamp((tt - T.s10) / (T.s11 - T.s10)));
S(T.s10, T.s11, (t, lt) => {
  if (t < T.lippen) {
    info(t, "#0e1a30");
    const ph = (t - T.s10) * RATE(t) / 60 * Math.PI * 2 + (T.s10 * 2.2); lungs(0, -620, 1.0, (Math.sin(ph) + 1) / 2, { col: t > T.sauer ? "#c88aa8" : "#ef8f8f" });
    meter(-440, -150, 880, "Atemzüge / min", RATE(t), 16, "#5ef08a");
    meter(-440, 10, 880, "Sauerstoff", lerp(98, 74, ramp(t, T.sauer, T.lippen)), 100, t > T.sauer ? "#ff6a5a" : "#5ef08a", " %");
  } else {
    const u = ramp(t, T.lippen, T.lippen + 0.8);
    setCam(220, -320, 2.5 + u * 0.3); applyCam(); busScene(t, { teens: false, speed: 300, fold: 0.55, blue: u, eyes: 0.18 });
  }
});
// L: zurück im Bus – kein Goonen, Gehirn schaltet ab
S(T.s11, T.s12, (t, lt) => {
  setCam(390, -560, 0.86 + lt * 0.015); applyCam(); busScene(t, { fold: 1, blue: 1, laugh: 0, dark: 0.15, speed: 700, teenPose: () => ({ armL: { a: -0.6, b: -0.4, h: "fist" } }), friendPose: () => ({ armL: { a: -0.3, b: 0.1, h: "open" } }) });
  const g = ramp(t, T.goonen, T.goonen + 0.3); if (g > 0 && t < T.abschalt) { comic("GOONEN", 200, -1200, 120, -0.06, g, "#fff"); line([[-60, -1150], [460, -1250]], { lw: 18, stroke: "#e8423e", alpha: g }); }
  if (t > T.abschalt) { const u = ramp(t, T.abschalt, T.s12); ctx.save(); ctx.translate(250, -1150); brain(0, 0, 0.42, { col: `hsl(350,${lerp(70, 5, u)}%,${lerp(80, 45, u)}%)` }); rrect(-150, 260, 300, 70, 16, "#1a2a44", { lw: 5 }); rrect(-140, 270, 280 * (1 - u * 0.9), 50, 12, u > 0.6 ? "#e8423e" : "#f2c94a", { lw: 0 }); ctx.restore(); }
});
// M: Monitor – Atmung hört auf
S(T.s12, T.s13, (t, lt) => {
  setCam(0, 0, 1); applyCam(); ctx.fillStyle = "#05070a"; ctx.fillRect(-2000, -2000, 4000, 4000);
  const stop = T.stopp + 0.3;
  monitor(t, -470, -380, 940, 520, (tt) => 25, (tt) => (tt < stop ? 1 : 0.0), t > stop ? "#e8423e" : "#5ef08a", 0);
  label(t > stop ? "0" : "3", 330, 260, 130, 1, t > stop ? "#e8423e" : "#5ef08a"); label("Atemzüge / min", -100, 260, 56, 1, "#9aa3ad");
  if (t > stop) RED = 0.15 + 0.1 * Math.sin(t * 6);
});
// N: Hilfe – 112 + Naloxon
S(T.s13, T.j4, (t, lt) => {
  const call = t > T.notruf - 0.2, nal = t > T.naloxon - 0.3;
  setCam(lerp(400, 440, lt / 6), -560, 0.82); applyCam();
  busScene(t, { fold: 1, blue: 0.7, laugh: 0, speed: 0, dark: 0.05,
    teenPose: (c) => ({ x: 520, armL: { a: call ? -2.6 : -1.2, b: call ? 1.3 : 0.3, h: "fist" }, extra: (R, AL) => phone(AL.w[0] - 10, AL.w[1] - 60, 0.42, { call, scr: call ? "#2a6a3a" : "#2a3a50", rot: 0.1 }), look: [-0.4, 0.4], smile: -0.4, mo: 0, browUp: 1 }),
    friendPose: () => ({ x: lerp(860, 760, ramp(t, T.naloxon - 0.6, T.naloxon)), armL: { a: -1.4, b: 0, h: "fist" }, smile: -0.3, mo: 0, browUp: 1, extra: (R, AL) => { if (nal) naloxon(AL.w[0] - 20, AL.w[1] - 50, 0.4); } }) });
  if (call) comic("112", 470, -1180, 160, -0.08, pop(t, T.notruf - 0.2), "#ff4a3a");
  if (nal) comic("NALOXON", 620, -1000, 96, 0.06, pop(t, T.naloxon), "#fff");
  comic("NICHT FILMEN", 330, -1250, 90, -0.04, pop(t, T.s13 + 1.0) * (call ? 0 : 1), "#ffd84a");
});
// O: Ende – Hilfe-Nummer (Karte in info.html)
S(T.s14, T.ende + 1, (t, lt) => { setCam(400, -560, 0.82); applyCam(); busScene(t, { fold: 0.8, blue: 0.4, laugh: 0, speed: 0, dark: 0.45, teenPose: () => ({ x: 520, armL: { a: -2.6, b: 1.3, h: "fist" } }), friendPose: () => ({ x: 760, armL: { a: -1.4, b: 0, h: "fist" }, smile: -0.3, mo: 0 }) }); });

// ===== Gags (schwarzer Humor, auf Kosten der Droge) =====
function sadBar(x, base, h, col, t, o = {}) {
  rrect(x - 110, base - h, 220, h, 20, col, { lw: 6 });
  const fy = base - h * 0.55;
  for (const sd of [-1, 1]) { ell(x + sd * 42, fy, 24, 28, "#fbf8f2", { lw: 4.5 }); flatEll(x + sd * 42 + (o.lookX || 0) * 8, fy + 8, 10, 10, "#1c1210"); line([[x + sd * 62, fy - 40 - (o.angry ? 0 : 10)], [x + sd * 22, fy - 40 + (o.angry ? 14 : -4)]], { lw: 6 }); }
  const m = o.mo || 0; if (m > 0.07) ell(x, fy + 70, 26, 10 + m * 22, MOUTHC, { lw: 5 }); else line([[x - 34, fy + 80], [x, fy + 64 + (o.angry ? 0 : 0)], [x + 34, fy + 80]], { lw: 6 });
}
function skull(x, y, r) { ell(x, y, r, r * 0.95, "#f4f2ee", { lw: 5 }); rect(x - r * 0.5, y + r * 0.6, r, r * 0.45, "#f4f2ee", { lw: 5 }); flatEll(x - r * 0.38, y, r * 0.26, r * 0.3, "#1c1210"); flatEll(x + r * 0.38, y, r * 0.26, r * 0.3, "#1c1210"); for (let k = -1; k <= 1; k++) line([[x + k * r * 0.22, y + r * 0.62], [x + k * r * 0.22, y + r * 1.0]], { lw: 4 }); }
// J1: Heroin, der Ex-Endgegner
S(T.j1, T.s4, (t, lt) => {
  info(t);
  const k = talk("R", t);
  rrect(160, 560 - 900, 260, 900, 22, "#e8423e", { lw: 6 }); label("Fentanyl", 290, 630, 60, 1);
  sadBar(-260, 560, 360 + Math.sin(t * 2) * 4, "#cfd8e2", t, { mo: k, lookX: 1 }); label("Heroin", -260, 630, 60, 1);
  const fall = eio(clamp(lt / 1.0)); ctx.save(); ctx.translate(-260 - fall * 120, 560 - 360 - 50 + fall * 380); ctx.rotate(-fall * 2.6);
  shape([[-70, 40], [-80, -40], [-40, 0], [0, -60], [40, 0], [80, -40], [70, 40]], "#f2c94a", { lw: 5 }); ctx.restore();
  comic("EX-ENDGEGNER", 0, -560, 110, -0.08, pop(t, T.j1 + 0.9), "#cfd8e2");
});
// J2: Sorry an deine Freundin
S(T.j2, T.s6, (t, lt) => {
  info(t, "#1a1430");
  line([[-460, 560], [460, 560]], { lw: 8, stroke: "#fff" });
  rrect(-345 - 85, 560 - 260, 170, 260, 18, "#7fd35a", { lw: 6 }); rrect(-115 - 85, 560 - 330, 170, 330, 18, "#3aa0ff", { lw: 6 });
  rrect(115 - 85, 560 - 400, 170, 400, 18, "#ff6aa8", { lw: 6 }); rrect(345 - 85, -1200, 170, 1760, 18, "#e8423e", { lw: 6 });
  const br = eout(clamp((lt - 0.5) / 0.6));
  ctx.save(); ctx.beginPath(); ctx.rect(-2000, -2000, 2115, 4000); ctx.clip(); ctx.translate(-br * 40, br * 30); ctx.rotate(-br * 0.3); heart(115, 100, 80, "#ff6aa8"); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(115, -2000, 2000, 4000); ctx.clip(); ctx.translate(br * 40, br * 50); ctx.rotate(br * 0.3); heart(115, 100, 80, "#ff6aa8"); ctx.restore();
  ["Essen", "Zocken", "Liebe", "Fentanyl"].forEach((n, i) => label(n, -345 + i * 230, 630, 52, 1));
  comic("SORRY.", 0, -520, 150, -0.06, pop(t, T.j2 + 0.2), "#ff6aa8");
});
// J3: die treuesten Kunden der Welt
S(T.j3, T.s9, (t, lt) => {
  info(t, "#12182a");
  ctx.save(); ctx.rotate(-0.05);
  rrect(-450, -420, 900, 560, 40, "#f6efe0", { lw: 7 });
  rect(-450, -420, 900, 130, "#e8423e", { lw: 0 }); text("FENTANYL", 0, -380, 76, { font: "Nunito", weight: "900", fill: "#fff" });
  text("TREUEKARTE", 0, -230, 64, { font: "Nunito", weight: "900", fill: "#3b1d16" });
  for (let k = 0; k < 10; k++) {
    const x = -340 + (k % 5) * 170, y = -100 + Math.floor(k / 5) * 160; ell(x, y, 58, 58, null, { lw: 5, stroke: "#9a8a78" });
    if (k < 9 && t > T.j3 + 0.25 + k * 0.18) { ctx.save(); ctx.translate(x, y); ctx.rotate(hash(k, 1, 7) - 0.5); ell(0, 0, 50, 50, "#e8423e", { lw: 0, alpha: 0.85 }); text("✔", 0, 4, 60, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore(); }
    if (k === 9 && t > T.j3b) { const p = pop(t, T.j3b, 0.25); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); skull(0, -8, 46); ctx.restore(); }
  }
  ctx.restore();
  comic("100 % Kundenbindung", 0, 360, 80, 0.04, pop(t, T.j3 + 0.6), "#ffd84a");
});
// J4: Naloxon, der Türsteher
S(T.j4, T.s14, (t, lt) => {
  info(t, "#160f2a");
  ctx.save(); ctx.translate(0, -200); ctx.scale(0.7, 0.7); synapse(t, {});
  for (let k = 0; k < 8; k++) {
    const x = -560 + k * 160, kick = T.j4 + 0.4 + k * 0.12, u = clamp((t - kick) / 1.2);
    if (u <= 0) molecule(x, 300, 0.8, t + k);
    else { molecule(x + (hash(k, 3, 1) - 0.5) * 900 * u, 300 - 1600 * u + 900 * u * u, 0.8, t * 6 + k); }
    const v = eout(clamp((t - kick + 0.25) / 0.35)); if (v > 0) { const bx = lerp(x + 300, x, v), by = lerp(-100, 300, v); ctx.save(); ctx.translate(bx, by); ctx.scale(1.1, 1.1); for (const [dx, dy] of [[0, 0], [38, -22], [-38, -22], [0, -44]]) ell(dx, dy, 24, 24, "#3aa0ff", { lw: 4.5 }); rect(-40, -34, 34, 16, "#111", { lw: 0 }); rect(6, -34, 34, 16, "#111", { lw: 0 }); line([[-6, -28], [6, -28]], { lw: 4 }); ctx.restore(); }
  }
  ctx.restore();
  comic("NALOXON", 0, -760, 130, -0.05, pop(t, T.j4 + 0.1), "#3aa0ff");
  comic("TÜRSTEHER-MODUS", 0, 520, 90, 0.05, pop(t, T.j4b + 0.3), "#fff");
});

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0; BLACK = 0; GREY = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(255,30,20,0)"); g.addColorStop(1, `rgba(255,30,20,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (BLACK > 0) { ctx.fillStyle = "#000"; ctx.globalAlpha = BLACK; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = GREY > 0 ? `grayscale(${GREY})` : "none";
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  main.drawImage(buf, 0, 0);
  if (cut > 0) { main.filter = "none"; main.globalAlpha = 0.5 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
  main.filter = "none";
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.ready; ready = true; renderAt(pending); })();
