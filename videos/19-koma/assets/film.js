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
// ===== Video 19: Low-Poly-3D (Three.js) – Koma: Dachparty, Intensivstation, MRT, Tennis-Traum =====
// Stil wie Video 18: flach schattierte Low-Poly-Formen, Klötzchen-Menschen mit einfachem Gesicht, Tilt-Shift + Grading in 2D.
import * as THREE from "./lib/three.module.min.js";
await document.fonts.load("900 40px Nunito");
const glc = document.createElement("canvas"); glc.width = 1080; glc.height = 1920;
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R3.setPixelRatio(1); R3.setSize(1080, 1920, false); R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.2; R3.outputColorSpace = THREE.SRGBColorSpace;
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const SC = new THREE.Scene();
const CAM = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.05, 20000); SC.add(CAM);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i, s = 1) => { let h = Math.imul(i * 374761393 + s * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MC = new Map();
function MAT(col, o = {}) { const k = col + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, metalness: 0, flatShading: true, ...o })); return MC.get(k); }
const EMI = (col, k = 1) => MAT(col, { emissive: col, emissiveIntensity: k });
function BOX(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.c = c; return t; }
function redraw(tex, draw) { const c = tex.userData.c; draw(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; }
const PLANE = (w, h, m, par, x = 0, y = 0, z = 0, ry = 0, rx = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; if (par) par.add(o); return o; };
// ---------- Licht ----------
const HEMI = new THREE.HemisphereLight("#cfe2ff", "#a07a58", 1.0); SC.add(HEMI);
const SUNL = new THREE.DirectionalLight("#ffe0b0", 2.0); SUNL.castShadow = true; SUNL.shadow.mapSize.set(2048, 2048);
Object.assign(SUNL.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 300 }); SUNL.shadow.bias = -0.0006; SUNL.shadow.normalBias = 0.03; SC.add(SUNL); SC.add(SUNL.target);
// ---------- Himmel ----------
const skyU = { top: { value: new THREE.Color("#0b1433") }, hor: { value: new THREE.Color("#6a4a8a") }, dark: { value: 0 } };
const SKY = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor; uniform float dark; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.5)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" }));
SC.add(SKY);
const STARS = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 4, 3), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), 260);
{ const m = new THREE.Matrix4(); for (let i = 0; i < 260; i++) { const a = rnd(i, 1) * 6.283, e = 0.12 + rnd(i, 2) * 1.3; m.compose(V3(Math.cos(a) * Math.cos(e) * 8000, Math.sin(e) * 8000, Math.sin(a) * Math.cos(e) * 8000), new THREE.Quaternion(), V3(1, 1, 1).multiplyScalar(6 + rnd(i, 3) * 10)); STARS.setMatrixAt(i, m); } }
SC.add(STARS);
const FOG = new THREE.Fog("#2a2450", 120, 1600); SC.fog = FOG;
// ---------- Skyline (Fenster-Textur) ----------
function skyTex(night) { return ctex(256, 512, (c, w, h) => { c.fillStyle = night ? "#1c2238" : "#a9b6c6"; c.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 18) for (let x = 6; x < w; x += 14) { const on = night ? rnd(x * 31 + y, 5) < 0.42 : rnd(x * 31 + y, 5) < 0.9; c.fillStyle = night ? (on ? (rnd(x + y, 6) < 0.7 ? "#ffd58a" : "#bfe2ff") : "#141a2c") : on ? "#7e93ab" : "#c8d2de"; c.fillRect(x, y, 8, 10); } }); }
const TEXN = skyTex(true), TEXD = skyTex(false); TEXN.wrapS = TEXN.wrapT = TEXD.wrapS = TEXD.wrapT = THREE.RepeatWrapping;
function skyline(par, cx, cz, r0, r1, n, night, seed) { const g = new THREE.Group(); g.position.set(cx, 0, cz); par.add(g);
  for (let i = 0; i < n; i++) { const a = -Math.PI * 0.95 + (i / n) * Math.PI * 0.9 + rnd(i, seed) * 0.03, d = r0 + rnd(i, seed + 1) * (r1 - r0), hh = 60 + Math.pow(rnd(i, seed + 2), 2) * 320, ww = 30 + rnd(i, seed + 3) * 50;
    const t = (night ? TEXN : TEXD).clone(); t.needsUpdate = true; t.repeat.set(ww / 70, hh / 140);
    const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, ww), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, emissive: night ? "#ffffff" : "#000000", emissiveMap: night ? t : null, emissiveIntensity: night ? 0.55 : 0 }));
    b.position.set(Math.cos(a) * d, hh / 2 - 4, Math.sin(a) * d); g.add(b); if (rnd(i, seed + 4) < 0.2 && night) { const l = new THREE.Mesh(new THREE.SphereGeometry(1.4, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3030" })); l.position.set(b.position.x, hh - 2, b.position.z); g.add(l); } }
  return g; }
// ---------- Menschen (Low-Poly mit einfachem Gesicht) ----------
const SKINS = ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"], CLO = ["#d94a3a", "#2e7fc2", "#2aa36b", "#e6b23a", "#8a5ab0", "#f4f2ee", "#e86a9a", "#2b8a80", "#f08a3a", "#1d1d24"], PANTS = ["#2a3a5a", "#3a3a40", "#c8b89a", "#4a6a8a", "#5a4a3a"], HAIR = ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580"];
function person(i, o = {}) { const g = new THREE.Group(), sk = MAT(o.skin || SKINS[i % 6]), top = MAT(o.top || CLO[Math.floor(rnd(i, 2) * 10)]), pa = MAT(o.pants || PANTS[Math.floor(rnd(i, 3) * 5)]), hc = MAT(o.hair || HAIR[Math.floor(rnd(i, 4) * 5)]);
  const legs = [-0.11, 0.11].map((x) => { const p = new THREE.Group(); p.position.set(x, 0.85, 0); BOX(0.17, 0.85, 0.2, pa, 0, -0.42, 0, p); g.add(p); return p; });
  BOX(0.48, 0.62, 0.26, top, 0, 1.16, 0, g); if (o.coat) { BOX(0.52, 0.95, 0.3, MAT("#f4f6f8"), 0, 1.0, 0, g); BOX(0.08, 0.3, 0.02, MAT("#3a4a5a"), 0.12, 1.25, 0.16, g); }
  const arms = [-0.31, 0.31].map((x) => { const p = new THREE.Group(); p.position.set(x, 1.42, 0); BOX(0.13, 0.42, 0.14, o.coat ? MAT("#f4f6f8") : top, 0, -0.2, 0, p); BOX(0.12, 0.2, 0.13, sk, 0, -0.5, 0, p); g.add(p); return p; });
  const head = new THREE.Group(); head.position.set(0, 1.66, 0); g.add(head);
  BOX(0.3, 0.3, 0.3, sk, 0, 0, 0, head);
  const eyes = []; for (const ex of [-0.07, 0.07]) { const e = new THREE.Group(); e.position.set(ex, 0.04, 0.152); head.add(e); BOX(0.08, 0.08, 0.02, MAT("#ffffff"), 0, 0, 0, e); BOX(0.04, 0.05, 0.02, MAT("#1a1414"), 0, -0.005, 0.011, e); eyes.push(e); BOX(0.09, 0.02, 0.02, hc, ex, 0.11, 0.155, head); }
  const mouth = BOX(0.1, 0.025, 0.02, MAT("#6a2a2a"), 0, -0.08, 0.152, head);
  BOX(0.32, 0.1, 0.32, hc, 0, 0.18, 0, head); BOX(0.32, 0.18, 0.06, hc, 0, 0.06, -0.14, head);
  if (o.bun) BOX(0.14, 0.14, 0.14, hc, 0, 0.28, -0.06, head);
  if (o.long) BOX(0.34, 0.36, 0.08, hc, 0, -0.08, -0.15, head);
  if (o.beard) { BOX(0.31, 0.12, 0.04, hc, 0, -0.1, 0.145, head); BOX(0.31, 0.06, 0.04, hc, 0, -0.17, 0.14, head); }
  const tears = []; if (o.tears) for (const ex of [-0.07, 0.07]) { const tr = BOX(0.025, 0.08, 0.01, MAT("#9fd8ff", { emissive: "#6ab8ff", emissiveIntensity: 0.6 }), ex, -0.04, 0.162, head); tr.visible = false; tears.push(tr); }
  return { g, legs, arms, head, eyes, mouth, tears, i }; }
function posePerson(p, t, mode, k = 1) {
  const g = p.g; g.rotation.x = g.rotation.z = 0; p.legs.forEach((l) => l.rotation.set(0, 0, 0)); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0);
  const ph = t * 6 + p.i * 1.7;
  if (mode === "dance") { const b = Math.abs(Math.sin(ph * 0.7)); g.position.y = b * 0.12; p.arms[0].rotation.x = -2.6 - Math.sin(ph) * 0.4; p.arms[1].rotation.x = -2.6 + Math.sin(ph) * 0.4; p.arms[0].rotation.z = -0.3; p.arms[1].rotation.z = 0.3; p.legs[0].rotation.x = b * 0.3; p.head.rotation.x = Math.sin(ph * 0.7) * 0.15; return; }
  if (mode === "swim") { g.position.y = -1.25 + Math.sin(ph * 0.5) * 0.05; p.arms[0].rotation.x = -1.4 + Math.sin(ph) * 0.6; p.arms[1].rotation.x = -1.4 - Math.sin(ph) * 0.6; return; }
  if (mode === "walk" || mode === "run") { const f = mode === "run" ? 1.8 : 1, a = Math.sin(ph * f) * (mode === "run" ? 0.9 : 0.45) * k; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; g.position.y = Math.abs(Math.cos(ph * f)) * 0.05; return; }
  if (mode === "sit") { p.legs.forEach((l) => (l.rotation.x = -1.5)); g.position.y = -0.4; return; }
  g.position.y = 0; p.arms[0].rotation.z = -0.08 + Math.sin(t * 1.3 + p.i) * 0.04; p.arms[1].rotation.z = 0.08;
}
// ---------- Bett (Ich-Perspektive: Decke, Hände, Fußteil mit Lämpchen) ----------
function makeBed(par, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g);
  BOX(1.1, 0.5, 2.3, MAT("#d8dde2"), 0, 0.35, 0, g); BOX(1.2, 0.08, 2.4, MAT("#9aa4ae"), 0, 0.62, 0, g);
  // Decke mit Falten
  const dg = new THREE.PlaneGeometry(1.25, 1.9, 14, 18); dg.rotateX(-Math.PI / 2); const p = dg.attributes.position;
  for (let i = 0; i < p.count; i++) { const xx = p.getX(i), zz = p.getZ(i); let y = 0.16 * Math.exp(-Math.pow(xx / 0.32, 2)) + 0.05 * Math.sin(zz * 9 + xx * 4) * (rnd(i, 3) * 0.5 + 0.5) + (rnd(i, 4) - 0.5) * 0.025; if (Math.abs(xx) > 0.55) y -= (Math.abs(xx) - 0.55) * 1.6; p.setY(i, y); } dg.computeVertexNormals();
  const dk = new THREE.Mesh(dg, MAT("#a9c3e2")); dk.position.set(0, 0.74, 0.12); dk.castShadow = dk.receiveShadow = true; g.add(dk);
  BOX(1.0, 0.18, 0.5, MAT("#f2f4f6"), 0, 0.82, -1.0, g);
  // Hände auf der Decke
  for (const sx of [-0.32, 0.3]) { const h = BOX(0.13, 0.07, 0.2, MAT("#c98f68"), sx, 0.92, 0.12, g); h.rotation.y = sx * 0.6; BOX(0.15, 0.08, 0.18, MAT("#a9c3e2"), sx * 1.05, 0.9, -0.05, g); }
  // Fußteil + Lämpchen
  BOX(1.1, 0.42, 0.08, MAT("#e6e9ec"), 0, 0.84, 1.18, g); BOX(0.5, 0.12, 0.02, MAT("#1a2228"), 0, 0.95, 1.135, g);
  for (let k = 0; k < 4; k++) BOX(0.08, 0.06, 0.02, EMI("#7dffb0", 1.4), -0.15 + k * 0.1, 0.95, 1.125, g);
  // Seitengitter
  for (const sx of [0.62]) { BOX(0.04, 0.04, 1.1, MAT("#c8ced4"), sx, 1.05, -0.3, g); for (let k = 1; k < 4; k++) BOX(0.03, 0.3, 0.03, MAT("#c8ced4"), sx, 0.9, -0.8 + k * 0.33, g); }
  return g; }
// Monitor mit EKG (Canvas wird pro Frame neu gezeichnet)
const ECG = ctex(320, 240, () => {});
function drawECG(t, bpm = 78, red = 0) { redraw(ECG, (c, w, h) => { c.fillStyle = "#06120e"; c.fillRect(0, 0, w, h); c.lineWidth = 3;
  const rows = [["#4dff7a", bpm, 0.8], ["#3ad6ff", 97, 0.4], ["#ffe14a", 14, 0.25]];
  rows.forEach(([col, val, amp], r) => { const y0 = 40 + r * 70; c.strokeStyle = col; c.beginPath();
    for (let x = 0; x < 220; x += 2) { const ph = ((x / 220) * 3 + t * (bpm / 60)) % 1; let y = 0; if (r === 0) y = ph > 0.42 && ph < 0.46 ? -1 : ph > 0.46 && ph < 0.5 ? 0.5 : Math.sin(ph * 30) * 0.03; else y = Math.sin(ph * 6.283) * 0.6; x ? c.lineTo(x + 6, y0 - y * 26 * amp * 2) : c.moveTo(x + 6, y0 - y * 26 * amp * 2); }
    c.stroke(); c.fillStyle = col; c.font = "900 44px Nunito"; c.textAlign = "right"; c.fillText(String(Math.round(val)), w - 10, y0 + 16); });
  if (red > 0) { c.fillStyle = `rgba(255,40,40,${red * 0.5})`; c.fillRect(0, 0, w, h); } }); }
function makeMonitor(par, x, y, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g);
  BOX(0.06, y, 0.06, MAT("#b8c0c8"), 0, y / 2, 0, g); BOX(0.6, 0.48, 0.12, MAT("#d8dde2"), 0, y + 0.2, 0, g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.39), new THREE.MeshBasicMaterial({ map: ECG, toneMapped: false })); s.position.set(0, y + 0.2, 0.065); g.add(s); return g; }

// ==================== SET 1: Dachparty (Nacht) ====================
const ROOF = new THREE.Group(); SC.add(ROOF);
{ const tile = ctex(256, 256, (c, w, h) => { c.fillStyle = "#cfc6b6"; c.fillRect(0, 0, w, h); c.fillStyle = "#b8ae9c"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 2, h); c.fillRect(0, k, w, 2); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(16, 16);
  const fm = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.7 }); PLANE(70, 32, fm, ROOF, 0, 0, 13, 0, -Math.PI / 2); PLANE(70, 20, fm, ROOF, 0, 0, -31, 0, -Math.PI / 2); PLANE(31, 18, fm, ROOF, -19.5, 0, -12, 0, -Math.PI / 2); PLANE(31, 18, fm, ROOF, 19.5, 0, -12, 0, -Math.PI / 2);
  PLANE(8, 18, MAT("#2a8aa8"), ROOF, 0, -1.8, -12, 0, -Math.PI / 2); BOX(0.1, 1.8, 18, MAT("#3ab8d0"), -4, -0.9, -12, ROOF); BOX(0.1, 1.8, 18, MAT("#3ab8d0"), 4, -0.9, -12, ROOF); }
// Pool (Wasser leicht unter dem Rand)
const POOLW = PLANE(8, 18, new THREE.MeshStandardMaterial({ color: "#2fd2e6", roughness: 0.1, emissive: "#18a8c8", emissiveIntensity: 0.45, flatShading: true }), ROOF, 0, -0.25, -12, 0, -Math.PI / 2);
{ const pg = POOLW.geometry; const n = pg.attributes.position.count; POOLW.userData.n = n; }
BOX(9, 0.18, 0.5, MAT("#f2efe8"), 0, 0.02, -2.75, ROOF); BOX(9, 0.18, 0.5, MAT("#f2efe8"), 0, 0.02, -21.25, ROOF); BOX(0.5, 0.18, 19, MAT("#f2efe8"), -4.25, 0.02, -12, ROOF); BOX(0.5, 0.18, 19, MAT("#f2efe8"), 4.25, 0.02, -12, ROOF);
BOX(8, 1.6, 0.1, MAT("#3ab8d0"), 0, -1, -3.0, ROOF); BOX(8, 1.6, 0.1, MAT("#3ab8d0"), 0, -1, -21, ROOF);
// Pool-Licht von unten
const POOLLIGHT = new THREE.PointLight("#3ad6ff", 18, 30, 1.6); const GROUNDL = new THREE.PointLight("#ffd8b0", 0, 8, 1.4); GROUNDL.position.set(0.3, 2.6, -1.4); ROOF.add(GROUNDL); POOLLIGHT.position.set(0, 0.5, -12); ROOF.add(POOLLIGHT);
// Flamingo + Ring
{ const fl = new THREE.Group(); fl.position.set(2, -0.15, -9); const r = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.25, 6, 14), MAT("#ff7ab8")); r.rotation.x = Math.PI / 2; fl.add(r); BOX(0.18, 1.0, 0.18, MAT("#ff7ab8"), 0.5, 0.5, 0, fl); BOX(0.4, 0.2, 0.2, MAT("#ff7ab8"), 0.65, 1.0, 0, fl); ROOF.add(fl); ROOF.userData.fl = fl;
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.2, 6, 14), MAT("#ffe14a")); r2.rotation.x = Math.PI / 2; r2.position.set(-2, -0.15, -15); ROOF.add(r2); }
// Balkon (Startpunkt): Plattform 6 m hoch hinter dem Pool, Glasreling
const BALC = new THREE.Group(); ROOF.add(BALC);
BOX(8, 0.3, 4, MAT("#e8e4dc"), 0, 5.85, 5.2, BALC); BOX(8, 6, 0.4, MAT("#d6d0c4"), 0, 3, 7.4, BALC);
for (const px of [-3.8, 3.8]) BOX(0.3, 5.9, 0.3, MAT("#e8e4dc"), px, 2.95, 3.4, BALC);
BOX(8, 0.08, 0.08, MAT("#f4f2ee"), 0, 7.0, 3.3, BALC); { const gl = new THREE.Mesh(new THREE.BoxGeometry(8, 1.0, 0.04), new THREE.MeshStandardMaterial({ color: "#cfe9ee", transparent: true, opacity: 0.18, roughness: 0.1 })); gl.position.set(0, 6.5, 3.3); BALC.add(gl); }
// Palmen
function palm(par, x, z, h, s) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); let px = 0, py = 0; for (let k = 0; k < 7; k++) { const sg = BOX(0.32 - k * 0.02, h / 7, 0.32 - k * 0.02, MAT(k % 2 ? "#7a5a3a" : "#8a6a48"), px, py + h / 14, 0, g); sg.rotation.z = -k * 0.03; px += Math.sin(k * 0.03) * h / 7 * 0.5; py += h / 7; }
  for (let k = 0; k < 8; k++) { const l = new THREE.Group(); l.position.set(px, py, 0); l.rotation.y = k / 8 * 6.283 + s; const lf = BOX(2.6, 0.04, 0.5, MAT(k % 2 ? "#2f7a46" : "#3a8a52"), 1.3, -0.3, 0, l); lf.rotation.z = -0.35; g.add(l); } return g; }
[[-8, -6, 7], [8, -8, 8], [-9, -18, 6.5], [9, -20, 7.5], [-7, 2, 6], [7.5, 1, 6.8]].forEach(([x, z, h], i) => palm(ROOF, x, z, h, i));
// Lichterketten
const BULBS = []; { const m = new THREE.MeshBasicMaterial({ color: "#ffe0a0" }); const lines = [[[-9, 5, -4], [9, 5, -4]], [[-9, 5.2, -12], [9, 5.2, -12]], [[-9, 5, -20], [9, 5, -20]], [[-8, 5.5, -4], [-8, 5.5, -22]], [[8, 5.5, -4], [8, 5.5, -22]]];
  lines.forEach(([a, b], li) => { for (let k = 0; k <= 24; k++) { const u = k / 24, s = Math.sin(u * Math.PI); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), m); bl.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - s * 0.8, lerp(a[2], b[2], u)); ROOF.add(bl); BULBS.push(bl); } });
  for (const [x, z] of [[-9, -4], [9, -4], [-9, -12], [9, -12], [-9, -20], [9, -20]]) BOX(0.12, 5.6, 0.12, MAT("#3a3a44"), x, 2.8, z, ROOF);
  for (const [x, z] of [[-4, -8], [4, -16], [0, -4]]) { const l = new THREE.PointLight("#ffc880", 14, 16, 1.6); l.position.set(x, 4.5, z); ROOF.add(l); } }
// DJ-Pult + Laser + Lounge
{ BOX(3, 1.1, 1, MAT("#1a1a22"), 0, 0.55, -24, ROOF); BOX(3.1, 0.12, 1.1, EMI("#ff3aa0", 1.6), 0, 1.12, -24, ROOF); BOX(4, 3, 0.2, EMI("#ff5ab4", 0.6), 0, 2.4, -25.2, ROOF); }
const LASERS = []; for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 60, 0.08), new THREE.MeshBasicMaterial({ color: k % 2 ? "#7a6aff" : "#ff5ab4", transparent: true, opacity: 0.55, fog: false })); l.geometry.translate(0, 30, 0); l.position.set(-1.5 + k, 1.2, -24.5); ROOF.add(l); LASERS.push(l); }
for (let k = 0; k < 6; k++) { const x = k < 3 ? -6.5 : 6.5, z = -6 - (k % 3) * 5; BOX(0.9, 0.35, 1.9, MAT("#f2efe8"), x, 0.3, z, ROOF); BOX(0.85, 0.12, 1.3, MAT(k % 2 ? "#2c4b8c" : "#e86a9a"), x, 0.53, z + 0.2, ROOF); }
// Partyvolk
const CROWD = []; for (let i = 0; i < 46; i++) { const p = person(i + 10); let x, z, mode;
  if (i < 9) { x = -3 + rnd(i, 1) * 6; z = -5 - rnd(i, 2) * 14; mode = "swim"; } else { const side = i % 2 ? 1 : -1; x = side * (5.2 + rnd(i, 3) * 3.5); z = -3 - rnd(i, 4) * 20; mode = rnd(i, 5) < 0.75 ? "dance" : "stand"; if (i > 38) { x = -4 + rnd(i, 6) * 8; z = -22.5 - rnd(i, 7) * 1.2; mode = "dance"; } }
  p.g.position.set(x, 0, z); p.g.rotation.y = Math.atan2(-x, 4 - z) + (rnd(i, 8) - 0.5); p.mode = mode; ROOF.add(p.g); CROWD.push(p); }
// Kumpel auf dem Balkon (Bart, grinst)
const BRO = person(3, { top: "#f4f2ee", pants: "#2a3a5a", hair: "#1d1410", skin: "#b07a52", beard: true }); BRO.g.position.set(-1.1, 6.0, 4.6); BRO.g.rotation.y = 0.9; ROOF.add(BRO.g);
const BRO2 = person(7, { top: "#d94a3a" }); BRO2.g.position.set(1.4, 6.0, 4.9); BRO2.g.rotation.y = -0.7; ROOF.add(BRO2.g);
// Gesichter, die von oben auf dich schauen (nach dem Sturz)
const LOOKERS = []; for (let i = 0; i < 4; i++) { const p = person(30 + i, i === 0 ? { top: "#f4f2ee", hair: "#1d1410", skin: "#b07a52", beard: true } : {}); p.g.visible = false; ROOF.add(p.g); LOOKERS.push(p); }
const ROOFSKY = skyline(ROOF, 0, -20, 650, 1500, 80, true, 11);
// Traum-Bett am Pool
const DBED = makeBed(ROOF, -5.6, 2.5, Math.PI); const DMON = makeMonitor(ROOF, -4.6, 1.3, 1.6, Math.PI + 0.5);

// ==================== SET 2: Intensivstation (x = 1000) ====================
const HOSP = new THREE.Group(); HOSP.position.set(1000, 0, 0); SC.add(HOSP);
{ const flo = ctex(256, 256, (c, w, h) => { c.fillStyle = "#c4c9cc"; c.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(120,130,140,${0.08 + rnd(k, 2) * 0.08})`; c.fillRect(rnd(k, 3) * w, rnd(k, 4) * h, 4 + rnd(k, 5) * 20, 3); } c.fillStyle = "#b0b6ba"; c.fillRect(0, 0, w, 2); c.fillRect(0, 0, 2, h); }); flo.wrapS = flo.wrapT = THREE.RepeatWrapping; flo.repeat.set(5, 5);
  PLANE(8, 9, new THREE.MeshStandardMaterial({ map: flo, roughness: 0.5 }), HOSP, 0, 0, 0, 0, -Math.PI / 2);
  const ceil = ctex(256, 256, (c, w, h) => { c.fillStyle = "#eceef0"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8ccd0"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 3, h); c.fillRect(0, k, w, 3); } for (let k = 0; k < 300; k++) { c.fillStyle = "#d8dce0"; c.fillRect(rnd(k, 1) * w, rnd(k, 2) * h, 2, 2); } }); ceil.wrapS = ceil.wrapT = THREE.RepeatWrapping; ceil.repeat.set(4, 4);
  PLANE(8, 9, new THREE.MeshStandardMaterial({ map: ceil, roughness: 0.9 }), HOSP, 0, 3.0, 0, 0, Math.PI / 2);
  const wm = MAT("#c9d4de"); PLANE(8, 3, wm, HOSP, 0, 1.5, -4.5); PLANE(8, 3, wm, HOSP, 0, 1.5, 4.5, Math.PI); PLANE(9, 3, wm, HOSP, -4, 1.5, 0, Math.PI / 2); PLANE(9, 3, wm, HOSP, 4, 1.5, 0, -Math.PI / 2);
  BOX(8, 0.15, 0.04, MAT("#8a98a8"), 0, 0.08, -4.48, HOSP); BOX(0.04, 0.15, 9, MAT("#8a98a8"), -3.98, 0.08, 0, HOSP); BOX(0.04, 0.15, 9, MAT("#8a98a8"), 3.98, 0.08, 0, HOSP); }
// Deckenlicht
const CEIL_L = BOX(1.2, 0.04, 0.6, EMI("#ffffff", 1.2), 0, 2.97, -0.6, HOSP); const ROOML = new THREE.PointLight("#f4f8ff", 22, 14, 1.4); ROOML.position.set(0, 2.6, 0); HOSP.add(ROOML);
// Fenster mit Skyline (vor dem Bett)
const WINSKY = new THREE.Group(); HOSP.add(WINSKY);
BOX(3.2, 0.12, 0.2, MAT("#e8ecf0"), 0.4, 0.95, -4.42, HOSP); BOX(3.2, 0.12, 0.2, MAT("#e8ecf0"), 0.4, 2.65, -4.42, HOSP); for (const x of [-1.2, 0.4, 2.0]) BOX(0.1, 1.8, 0.16, MAT("#e8ecf0"), x, 1.8, -4.42, HOSP);
const WINHOLE = PLANE(3.0, 1.6, new THREE.MeshBasicMaterial({ color: "#000000" }), HOSP, 0.4, 1.8, -4.49); WINHOLE.visible = false;
// Fenster: die Wand bekommt ein Loch durch eine eigene Wandstückelung
{ HOSP.children.filter((o) => o.geometry && o.geometry.type === "PlaneGeometry" && Math.abs(o.position.z + 4.5) < 0.01 && o.position.y === 1.5).forEach((o) => HOSP.remove(o));
  const wm = MAT("#c9d4de"); PLANE(2.9, 3, wm, HOSP, -2.55, 1.5, -4.5); PLANE(1.6, 3, wm, HOSP, 3.2, 1.5, -4.5); PLANE(3.2, 1.0, wm, HOSP, 0.4, 0.5, -4.5); PLANE(3.2, 0.35, wm, HOSP, 0.4, 2.82, -4.5); }
const HSKY_N = skyline(HOSP, 0, -4.5, 400, 1000, 60, true, 21), HSKY_D = skyline(HOSP, 0, -4.5, 400, 1000, 60, false, 21);
// Uhr, Tafel
{ const ck = ctex(128, 128, () => {}); HOSP.userData.clock = ck; const cm = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ map: ck })); cm.position.set(-2.2, 2.4, -4.47); HOSP.add(cm);
  const bd = ctex(512, 320, (c, w, h) => { c.fillStyle = "#f6f8fa"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a5aa8"; c.fillRect(0, 0, w, 54); c.fillStyle = "#fff"; c.font = "900 30px Nunito"; c.fillText("INTENSIV · ZIMMER 4", 18, 38); c.fillStyle = "#3a4a5a"; c.font = "700 26px Nunito"; ["Pflege: Sandra", "Arzt: Dr. Kaya", "Besuch: 14–18 Uhr", "Ziel: Atmung stabil"].forEach((s, k) => c.fillText(s, 20, 100 + k * 50)); });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.75), new THREE.MeshBasicMaterial({ map: bd })); b.position.set(-3.95, 1.7, -1.6); b.rotation.y = Math.PI / 2; HOSP.add(b); }
const HBED = makeBed(HOSP, 0, 0.6, Math.PI); const HMON = makeMonitor(HOSP, 1.15, 1.4, -0.1, Math.PI + 0.6);
// Infusionsständer
{ BOX(0.04, 2.0, 0.04, MAT("#c0c6cc"), -0.8, 1.0, 1.8, HOSP); const bag = BOX(0.18, 0.28, 0.06, MAT("#dff0ff", { transparent: true, opacity: 0.8 }), -0.8, 1.9, 1.8, HOSP); }
// Nachttisch + Handy
BOX(0.55, 0.7, 0.45, MAT("#8a6a4a"), 1.05, 0.35, 0.85, HOSP); BOX(0.6, 0.05, 0.5, MAT("#6a4e36"), 1.05, 0.72, 0.85, HOSP);
const PHONETEX = ctex(360, 720, () => {});
const PHONE = new THREE.Group(); PHONE.position.set(1.02, 0.76, 0.85); PHONE.rotation.set(-Math.PI / 2, 0, -1.0); HOSP.add(PHONE);
BOX(0.16, 0.32, 0.015, MAT("#111"), 0, 0, 0, PHONE); { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.3), new THREE.MeshBasicMaterial({ map: PHONETEX, toneMapped: false })); s.position.z = 0.009; PHONE.add(s); }
// Stuhl
{ BOX(0.5, 0.08, 0.5, MAT("#3a6a8a"), -1.25, 0.48, 0.3, HOSP); BOX(0.5, 0.55, 0.08, MAT("#3a6a8a"), -1.25, 0.8, 0.55, HOSP); for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) BOX(0.04, 0.46, 0.04, MAT("#8a9098"), -1.25 + dx, 0.23, 0.3 + dz, HOSP); }
// Figuren: Mama, Arzt, Kumpel
const MOM = person(40, { top: "#e8c8e8", pants: "#4a4a5a", hair: "#2a1d18", skin: "#e3b08a", bun: true, tears: true }); HOSP.add(MOM.g);
const DOC = person(41, { coat: true, top: "#5a8ab0", pants: "#3a4a6a", hair: "#3a2a20", skin: "#c98f68" }); HOSP.add(DOC.g);
const BROH = person(3, { top: "#1d1d24", pants: "#2a3a5a", hair: "#1d1410", skin: "#b07a52", beard: true, tears: true }); HOSP.add(BROH.g);
const PEN = new THREE.PointLight("#fff6e0", 0, 3, 1.5); HOSP.add(PEN);
const PENTIP = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: "#fffbe8" })); HOSP.add(PENTIP);

// ==================== SET 3: MRT (x = 2000) ====================
const MRI = new THREE.Group(); MRI.position.set(2000, 0, 0); SC.add(MRI);
{ const wm = MAT("#dfe3e8"); PLANE(10, 10, MAT("#b8bec4"), MRI, 0, 0, 0, 0, -Math.PI / 2); PLANE(10, 3.2, wm, MRI, 0, 1.6, -5); PLANE(10, 3.2, wm, MRI, 0, 1.6, 5, Math.PI); PLANE(10, 3.2, wm, MRI, -5, 1.6, 0, Math.PI / 2); PLANE(10, 3.2, wm, MRI, 5, 1.6, 0, -Math.PI / 2); PLANE(10, 10, MAT("#f0f2f4"), MRI, 0, 3.2, 0, 0, Math.PI / 2); }
// Röhre: Ring entlang z, Patient liegt auf der Liege, Kopf in der Röhre
const TUBE = new THREE.Group(); TUBE.position.set(0, 1.2, -1.5); MRI.add(TUBE);
{ const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.8, 40, 1, true), MAT("#f4f6f8", { side: THREE.DoubleSide })); outer.rotation.x = Math.PI / 2; TUBE.add(outer);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.82, 40, 1, true), MAT("#aab2bc", { side: THREE.BackSide, emissive: "#6a7a8a", emissiveIntensity: 0.1 })); inner.rotation.x = Math.PI / 2; TUBE.add(inner);
  for (const z of [-0.9, 0.9]) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.4, 1.4, 40), MAT("#eef0f2", { side: THREE.DoubleSide })); ring.position.z = z; TUBE.add(ring); const led = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.012, 6, 40), new THREE.MeshBasicMaterial({ color: "#6ad8ff" })); led.position.z = z * 1.002; TUBE.add(led); }
  BOX(0.7, 0.1, 3.2, MAT("#d8dde2"), 0, 0.72, 1.0, MRI); BOX(0.6, 0.7, 1.6, MAT("#c8ced4"), 0, 0.35, 1.8, MRI); }
const TUBEL = new THREE.PointLight("#e8f4ff", 1.2, 3, 1.6); TUBEL.position.set(0, 1.45, -1.5); MRI.add(TUBEL);
// Kontrollraum hinter Glas (z = -5 Wand → dahinter Raum)
const CTRL = new THREE.Group(); CTRL.position.set(0, 0, -8.5); MRI.add(CTRL);
{ PLANE(10, 7, MAT("#9aa2aa"), CTRL, 0, 0, 0, 0, -Math.PI / 2); PLANE(10, 3.2, MAT("#5a646e"), CTRL, 0, 1.6, -3.4); PLANE(10, 7, MAT("#6a747e"), CTRL, 0, 3.2, 0, 0, Math.PI / 2);
  BOX(5, 0.9, 1.0, MAT("#cdd2d8"), 0, 0.45, -1.4, CTRL); }
const BRAIN = ctex(512, 320, () => {});
function drawBrain(act, t) { redraw(BRAIN, (c, w, h) => { c.fillStyle = "#050608"; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 2; k++) { const cx = 128 + k * 256, cy = 150; c.save(); c.translate(cx, cy);
    c.fillStyle = "#3a3e44"; c.beginPath(); c.ellipse(0, 0, 92, 118, 0, 0, 7); c.fill(); c.fillStyle = "#5a5e66"; c.beginPath(); c.ellipse(0, 0, 80, 104, 0, 0, 7); c.fill();
    c.strokeStyle = "#2a2e34"; c.lineWidth = 4; for (let q = 0; q < 9; q++) { c.beginPath(); c.moveTo(-70 + q * 17, -90 + (q % 3) * 10); c.bezierCurveTo(-60 + q * 17, -30, -80 + q * 17, 30, -66 + q * 17, 90 - (q % 2) * 15); c.stroke(); }
    c.fillStyle = "#1a1c20"; c.beginPath(); c.ellipse(0, 0, 10, 40, 0, 0, 7); c.fill();
    if (act > 0) { const pulse = 0.85 + 0.15 * Math.sin(t * 8); for (const [bx, by, br] of [[-34, -56, 30], [30, -60, 26], [-8, -78, 22]]) { const g = c.createRadialGradient(bx, by, 0, bx, by, br * 1.6 * act); g.addColorStop(0, `rgba(255,240,120,${act * pulse})`); g.addColorStop(0.4, `rgba(255,140,30,${act * 0.9 * pulse})`); g.addColorStop(1, "rgba(255,60,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(bx, by, br * 1.6 * act + 1, 0, 7); c.fill(); } }
    c.restore(); }
  c.fillStyle = "#7a8a9a"; c.font = "700 18px Nunito"; c.fillText("fMRT · MOTORISCHE VORSTELLUNG", 14, 304); }); }
const SCREENS = []; for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.set(-1.6 + k * 1.6, 1.45, -1.55); g.rotation.x = -0.08; CTRL.add(g); BOX(1.4, 0.88, 0.06, MAT("#22262c"), 0, 0, 0, g); BOX(0.08, 0.5, 0.08, MAT("#3a3e44"), 0, -0.6, 0, g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.8), new THREE.MeshBasicMaterial({ map: k === 1 ? BRAIN : ECG, toneMapped: false })); s.position.z = 0.035; g.add(s); SCREENS.push(s); }
const CTRLL = new THREE.PointLight("#bcd8ff", 10, 10, 1.4); CTRLL.position.set(0, 2.6, 0); CTRL.add(CTRLL);
const DOC2 = person(41, { coat: true, top: "#5a8ab0", pants: "#3a4a6a", hair: "#3a2a20", skin: "#c98f68" }); DOC2.g.position.set(-0.6, 0, -0.6); CTRL.add(DOC2.g);
const MOM2 = person(40, { top: "#e8c8e8", pants: "#4a4a5a", hair: "#2a1d18", skin: "#e3b08a", bun: true, tears: true }); MOM2.g.position.set(0.9, 0, -0.2); CTRL.add(MOM2.g);
// Glasscheibe (Wand mit Fenster)
{ const wm = MAT("#dfe3e8"); PLANE(3, 3.2, wm, MRI, -3.5, 1.6, -5.02); PLANE(3, 3.2, wm, MRI, 3.5, 1.6, -5.02); PLANE(4, 1.0, wm, MRI, 0, 0.5, -5.02); PLANE(4, 0.7, wm, MRI, 0, 2.85, -5.02);
  MRI.children.filter((o) => o.geometry && o.geometry.type === "PlaneGeometry" && Math.abs(o.position.z + 5) < 0.001 && o.position.y === 1.6).forEach((o) => MRI.remove(o));
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.5), new THREE.MeshStandardMaterial({ color: "#bcd8e8", transparent: true, opacity: 0.12, roughness: 0.05 })); gl.position.set(0, 1.75, -5.0); MRI.add(gl); }

// ==================== SET 4: Tennis-Traum (x = 3000) ====================
const TEN = new THREE.Group(); TEN.position.set(3000, 0, 0); SC.add(TEN);
{ const ct = ctex(512, 1024, (c, w, h) => { c.fillStyle = "#3f9a5a"; c.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { c.fillStyle = k % 2 ? "#3a9054" : "#44a260"; c.fillRect(0, k * 64, w, 64); } c.strokeStyle = "#f4f6f2"; c.lineWidth = 8; const L = 80, R = w - 80, T0 = 60, B = h - 60; c.strokeRect(L, T0, R - L, B - T0); c.beginPath(); c.moveTo(L + 60, T0); c.lineTo(L + 60, B); c.moveTo(R - 60, T0); c.lineTo(R - 60, B); const s1 = T0 + (B - T0) * 0.25, s2 = T0 + (B - T0) * 0.75; c.moveTo(L + 60, s1); c.lineTo(R - 60, s1); c.moveTo(L + 60, s2); c.lineTo(R - 60, s2); c.moveTo(w / 2, s1); c.lineTo(w / 2, s2); c.stroke(); });
  PLANE(60, 90, MAT("#3a8a50"), TEN, 0, -0.01, 0, 0, -Math.PI / 2); PLANE(11, 24, new THREE.MeshStandardMaterial({ map: ct, roughness: 0.9 }), TEN, 0, 0, 0, 0, -Math.PI / 2);
  BOX(12.8, 0.9, 0.04, MAT("#f4f6f2", { transparent: true, opacity: 0.85 }), 0, 0.45, 0, TEN); BOX(12.8, 0.08, 0.06, MAT("#ffffff"), 0, 0.92, 0, TEN); for (const x of [-6.4, 6.4]) BOX(0.1, 1.07, 0.1, MAT("#2a3a2a"), x, 0.53, 0, TEN); }
// Tribünen + Zuschauer (instanziert)
{ const n = 2600, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.75, 0.4), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), n), m = new THREE.Matrix4(), col = new THREE.Color(); let k = 0;
  const stand = (cx, cz, ry, len, rows) => { const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; TEN.add(g); for (let r = 0; r < rows; r++) BOX(len, 0.6, 1.0, MAT(r % 2 ? "#5a6a7a" : "#4a5a6a"), 0, 1.4 + r * 0.6, -r * 1.0, g);
    BOX(len, 1.4, 0.3, MAT("#1f4a32"), 0, 0.7, 0.6, g); g.updateMatrixWorld(true);
    for (let r = 0; r < rows; r++) for (let x = -len / 2 + 0.4; x < len / 2 - 0.3 && k < n; x += 0.62) { if (rnd(k, 9) < 0.08) { k++; continue; } const p = V3(x, 1.4 + r * 0.6 + 0.65, -r * 1.0); p.applyMatrix4(g.matrix); m.makeRotationY(ry); m.setPosition(p.x, p.y, p.z); im.setMatrixAt(k, m); col.set(CLO[Math.floor(rnd(k, 3) * 10)]); im.setColorAt(k, col); k++; } };
  stand(0, -22, 0, 30, 14); stand(-14, 0, Math.PI / 2, 40, 12); stand(14, 0, -Math.PI / 2, 40, 12); stand(0, 22, Math.PI, 30, 14); im.count = k; im.castShadow = false; TEN.add(im);
  const sb = ctex(512, 200, (c, w, h) => { c.fillStyle = "#101418"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe14a"; c.font = "900 46px Nunito"; c.fillText("DU", 30, 80); c.fillText("GEGNER", 30, 160); c.fillStyle = "#ffffff"; c.textAlign = "right"; c.fillText("6  4  5", w - 30, 80); c.fillText("3  6  5", w - 30, 160); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.3), new THREE.MeshBasicMaterial({ map: sb, toneMapped: false })); s.position.set(0, 13, -30.5); TEN.add(s); BOX(6.4, 2.6, 0.3, MAT("#22262c"), 0, 13, -30.7, TEN); }
const OPP = person(55, { top: "#2e7fc2", pants: "#f4f2ee" }); OPP.g.position.set(1.5, 0, -11); TEN.add(OPP.g);
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), MAT("#e8ff3a", { emissive: "#a8c020", emissiveIntensity: 0.5 })); TEN.add(BALL);
// Schläger + Arm an der Kamera
const RACK = new THREE.Group(); CAM.add(RACK); RACK.scale.setScalar(0.8); { const arm = BOX(0.1, 0.1, 0.55, MAT("#c98f68"), 0, 0, 0.15, RACK); BOX(0.11, 0.11, 0.2, MAT("#f4f2ee"), 0, 0, 0.42, RACK); BOX(0.035, 0.035, 0.35, MAT("#1a1a1a"), 0, 0, -0.25, RACK);
  const fr = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.015, 6, 20), MAT("#e8452a")); fr.scale.set(1, 1.3, 1); fr.position.set(0, 0, -0.6); fr.rotation.x = Math.PI / 2; RACK.add(fr);
  const net = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), MAT("#f4f2ee", { transparent: true, opacity: 0.35, side: THREE.DoubleSide })); net.scale.set(1, 1.3, 1); net.position.copy(fr.position); net.rotation.x = Math.PI / 2; RACK.add(net); }
RACK.visible = false;
const TENSUN = new THREE.DirectionalLight("#fff2dc", 0); TENSUN.position.set(3010, 30, 12); TENSUN.target.position.set(3000, 0, 0); SC.add(TENSUN); SC.add(TENSUN.target);
const SETS = { ROOF, HOSP, MRI, TEN };
function showSet(n) { for (const k in SETS) SETS[k].visible = k === n; }
function render3D() { R3.render(SC, CAM); return glc; }
// ===== Video 19: 2D-Nachbearbeitung (Tilt-Shift, Grading, Augenlider) + HUD =====
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
const lidC = document.createElement("canvas"); lidC.width = W; lidC.height = H; const lctx = lidC.getContext("2d");
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(src, 0, 0, W, H);
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(src, 0, 0, W, H); bctx.filter = "none";
  if ((o.soft ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.soft; ctx.drawImage(blurC, 0, 0); ctx.restore(); }
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.3, a1 = o.mid1 ?? 0.74; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 480, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(10,8,12,0)"); v.addColorStop(1, `rgba(10,8,12,${o.vig ?? 0.3})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Augenlider: open 0 = zu (schwarz), 1 = ganz offen
function lids(open) { if (open >= 0.999) return; screen(); lctx.globalCompositeOperation = "source-over"; lctx.clearRect(0, 0, W, H); lctx.fillStyle = "#000"; lctx.fillRect(0, 0, W, H);
  if (open > 0.005) { lctx.globalCompositeOperation = "destination-out"; lctx.save(); lctx.translate(W / 2, H * 0.48); const ry = Math.max(0.02, open) * 1.25; lctx.scale(1, ry);
    const g = lctx.createRadialGradient(0, 0, 0, 0, 0, 1000); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.72, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); lctx.fillStyle = g; lctx.beginPath(); lctx.arc(0, 0, 1000, 0, 7); lctx.fill(); lctx.restore(); }
  ctx.drawImage(lidC, 0, 0); }
// HUD (oben mittig, wie Video 18)
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 48 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c0a12D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function hud(t) {
  if (t < T.k1 + 1.25 || (t > T.bonk && t < T.a1) || t > T.s13 + 2.85) return;
  if (t < T.bonk) return hudBox("DACHPARTY · HAMBURG", "23:" + String(48 + Math.floor((t - T.k1) / 30)).padStart(2, "0"));
  const P = [[T.a1, "TAG 1"], [T.s5, "TAG 2"], [T.a2, "TAG 3"], [T.s7, "WOCHE 3"], [T.k3, "WOCHE 4"], [T.a3, "WOCHE 5"], [T.s10, "WOCHE 6"]];
  let v = P[0][1], t0 = P[0][0]; for (const [a, b] of P) if (t >= a) { v = b; t0 = a; }
  const pp = 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
  hudBox("IM KOMA", v, "#ffffff", pp);
  // Glasgow-Koma-Skala
  if (t > T.a1 + 3.6 && t < T.m1) { const u = back(clamp((t - T.a1 - 3.6) / 0.25)); screen(); ctx.save(); ctx.translate(540, 760); ctx.scale(u, u); rrect(-260, -120, 520, 240, 36, "#1a0a0cE0", { lw: 6 });
    text("KOMA-SKALA", 0, -62, 34, { font: "Nunito", weight: "900", fill: "#ffffffb0" }); text("3 / 15", 0, 34, 120, { font: "Nunito", weight: "900", fill: "#ff5a4a" }); ctx.restore(); }
  if (t > T.macht + 0.3 && t < T.k4) { const u = back(clamp((t - T.macht - 0.3) / 0.25)); screen(); ctx.save(); ctx.translate(540, 470); ctx.scale(u, u); rrect(-300, -55, 600, 110, 30, "#06180cE0", { lw: 6 }); text("REAKTION ERKANNT", 0, 4, 54, { font: "Nunito", weight: "900", fill: "#5dff8a" }); ctx.restore(); }
}
// ===== Video 19: Szenenablauf, Kamera (Ich-Perspektive), Rendern =====
let BLACK = 0, WHITE = 0, REDF = 0;
const SCN = () => [[T.bonk, "party"], [T.a1, "ground"], [T.s5, "day1"], [T.a2, "dream"], [T.s7, "day3"], [T.k3, "week3"], [T.a3, "phone"], [T.s10, "week5"], [T.a4, "tube"], [T.s11, "ctrl"], [T.a5, "tennis"], [T.k4, "ctrl2"], [1e9, "week6"]];
function sceneAt(t) { const L = SCN(); for (let i = 0; i < L.length; i++) if (t < L[i][0]) return { n: L[i][1], a: i ? L[i - 1][0] : 0, b: L[i][0] }; }
// Keyframes je Szene: [t, x, y, z, yaw, pitch, fov] in Set-Koordinaten
function kf(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => lerp(v, B[k], u)); }
const BEDCAM = [0, 1.3, 1.5];
function camFor(s, t) {
  const E = 7.65;
  switch (s.n) {
    case "party": {
      if (t < T.jump) return kf([[0, 0, E, 5.0, -0.97, -0.16, 58], [T.k1 + 1.6, 0, E, 4.9, -0.9, -0.14, 56], [T.s1 + 0.2, 0, E, 4.6, -0.1, -0.45, 64], [T.s1 + 1.6, 0.4, E, 4.2, 0.35, -0.3, 64], [T.s2 - 0.3, 0, E, 3.7, 0, -0.5, 64], [T.jump, 0, E + 0.1, 3.55, 0, -0.45, 66]], t);
      const u = clamp((t - T.jump) / (T.bonk - T.jump)); return [0, 0, E + 0.1 + 1.2 * u - 8.6 * u * u, lerp(3.55, -2.35, eout(u)), Math.sin(u * 3) * 0.08, lerp(-0.4, -1.25, u * u), 66]; }
    case "ground": return kf([[s.a, 0.3, 0.32, -1.4, 0.1, 1.05, 78], [s.b, 0.3, 0.3, -1.4, 0.25, 1.15, 74]], t);
    case "day1": return kf([[s.a, ...BEDCAM, 0.62, 0.12, 60], [T.s4, ...BEDCAM, 0.6, 0.1, 60], [T.m1 - 0.2, ...BEDCAM, -0.95, 0.18, 60], [s.b, ...BEDCAM, -0.98, 0.16, 58]], t);
    case "dream": return kf([[s.a, -5.6, 1.3, 3.42, 0.0, -0.14, 62], [T.kippt, -5.6, 1.3, 3.42, 0.25, -0.08, 62], [s.b, -5.6, 1.3, 3.42, 0.1, -0.1, 54]], t);
    case "day3": return kf([[s.a, ...BEDCAM, 0.05, 0.1, 60], [T.s6, ...BEDCAM, 0.1, 0.05, 56], [s.b, ...BEDCAM, 0.55, -0.08, 44]], t);
    case "week3": return kf([[s.a, ...BEDCAM, 0.0, -0.25, 62], [T.open + 1.0, ...BEDCAM, -0.1, -0.2, 62], [s.b - 0.6, ...BEDCAM, -0.75, -0.25, 60], [s.b, ...BEDCAM, -0.7, -0.25, 60]], t);
    case "phone": return kf([[s.a, ...BEDCAM, 0.7, -0.4, 52], [s.a + 1.2, ...BEDCAM, 0.98, -0.46, 34], [s.b, ...BEDCAM, 0.98, -0.47, 30]], t);
    case "week5": return kf([[s.a, ...BEDCAM, 0.15, -0.2, 58], [T.m2, ...BEDCAM, -0.3, -0.05, 58], [T.s9, ...BEDCAM, -0.4, -0.02, 54], [s.b, ...BEDCAM, 0.0, -0.18, 48]], t);
    case "tube": return kf([[s.a, 0, 0.98, -1.25, 0, 0.0, 70], [s.b, 0, 0.98, -1.25, 0.15, 0.0, 70]], t);
    case "ctrl": return kf([[s.a, 1.3, 1.5, -2.6, -0.25, 0.0, 52], [s.b, 1.0, 1.5, -3.2, -0.18, 0.0, 44]], t);
    case "tennis": return kf([[s.a, 0.6, 1.65, 11.5, 0, -0.04, 64], [s.b, 0.3, 1.65, 11.2, -0.05, -0.02, 64]], t);
    case "ctrl2": return kf([[s.a, 0.5, 1.65, -6.9, -0.08, -0.05, 56], [T.s12, 0.1, 1.6, -7.5, 0, -0.02, 46], [s.b, 0, 1.5, -8.6, 0, -0.02, 34]], t);
    case "week6": return kf([[s.a, ...BEDCAM, 0.68, 0.1, 60], [T.m3 - 0.3, ...BEDCAM, 0.6, 0.08, 60], [T.m3 + 0.4, ...BEDCAM, -0.72, 0.1, 60], [T.s13 + 1.6, ...BEDCAM, -0.6, 0.02, 60], [s.b, ...BEDCAM, 0.1, -0.05, 54]], t);
  }
}
const SETOF = { party: "ROOF", ground: "ROOF", dream: "ROOF", tube: "MRI", ctrl: "MRI", ctrl2: "MRI", tennis: "TEN" };
function setupCamera(t, s) {
  const [, x, y, z, yaw, pitch, fov] = camFor(s, t), set = SETS[SETOF[s.n] || "HOSP"];
  const bed = !SETOF[s.n] || s.n === "dream", breath = bed ? Math.sin(t * 1.4) * 0.006 : 0;
  const shake = s.n === "party" && t > T.k1 - 0.2 && t < T.jump ? Math.sin(t * 5) * 0.004 : 0;
  CAM.position.set(set.position.x + x, y + breath, set.position.z + z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + breath * 2 + shake, -yaw, Math.sin(t * 0.45) * 0.008);
}
// Augen auf/zu pro Zeitpunkt
function eyeOpen(s, t) {
  const blink = (t0) => 1 - Math.max(0, 1 - Math.abs(t - t0) / 0.12);
  switch (s.n) {
    case "ground": return 1 - ramp(t, T.s3 + 0.6, T.a1 - 0.3) * 1 + (t > T.s3 + 1.2 && t < T.s3 + 1.6 ? 0.25 * Math.sin((t - T.s3 - 1.2) / 0.4 * Math.PI) : 0);
    case "day1": if (t < T.s4) return 0.34 + 0.06 * Math.sin(t * 3); if (t < T.m1) return 0; return 0.32 * ramp(t, T.m1, T.m1 + 0.6);
    case "dream": return ramp(t, s.a, s.a + 0.5) * blink(T.kippt - 0.05);
    case "day3": return 0.5;
    case "week3": return t < T.open ? 0 : Math.min(ramp(t, T.open, T.open + 0.25), blink(T.open + 0.6), blink(T.open + 1.1));
    case "tube": return ramp(t, s.a, s.a + 0.4);
    default: return 1;
  }
}
// ---------- Szene pro Zeitpunkt ----------
const _col = new THREE.Color();
function lightsFor(s, t) {
  SC.background = null; SKY.visible = STARS.visible = true; SC.fog = FOG; R3.toneMappingExposure = 1.15; TENSUN.intensity = 0; SUNL.intensity = 0; HEMI.intensity = 0.5;
  if (s.n === "party" || s.n === "ground" || s.n === "dream") { skyU.top.value.set("#0b1433"); skyU.hor.value.set("#6a4a8a"); FOG.color.set("#2a2450"); FOG.near = 120; FOG.far = 1600; HEMI.color.set("#8a9aff"); HEMI.groundColor.set("#3a2a40"); HEMI.intensity = 0.9;
    SUNL.intensity = 0.7; SUNL.color.set("#b8c4ff"); SUNL.position.set(CAM.position.x + 20, 40, CAM.position.z + 10); SUNL.target.position.set(CAM.position.x, 0, CAM.position.z - 10); R3.toneMappingExposure = 1.3; return; }
  if (s.n === "tennis") { skyU.top.value.set("#6aa8f0"); skyU.hor.value.set("#fff6ea"); FOG.color.set("#f0f0f4"); FOG.near = 60; FOG.far = 900; STARS.visible = false; HEMI.color.set("#e8f0ff"); HEMI.groundColor.set("#6a8a60"); HEMI.intensity = 1.1; TENSUN.intensity = 2.6; R3.toneMappingExposure = 1.25; return; }
  if (SETOF[s.n] === "MRI") { SKY.visible = STARS.visible = false; SC.background = _col.set("#20242a"); FOG.near = 100; FOG.far = 400; HEMI.color.set("#e8f0ff"); HEMI.groundColor.set("#5a6068"); HEMI.intensity = 0.9; return; }
  // Krankenhaus
  STARS.visible = false; SC.background = null; const night = s.n === "day3" || s.n === "day1", sunset = s.n === "week6";
  skyU.top.value.set(night ? "#0b1433" : sunset ? "#6a7ab8" : "#8ab4e8"); skyU.hor.value.set(night ? "#3a3a6a" : sunset ? "#ffb070" : "#f4f0ea"); FOG.color.set(night ? "#1a2040" : sunset ? "#e8a070" : "#dfe6ee"); FOG.near = 150; FOG.far = 1200;
  HSKY_N.visible = night; HSKY_D.visible = !night; STARS.visible = night;
  HEMI.color.set(night ? "#7a8ac8" : "#f0f4ff"); HEMI.groundColor.set("#6a6a70"); HEMI.intensity = night ? 0.45 : 0.85; ROOML.intensity = night ? 4 : 18; CEIL_L.material.emissiveIntensity = night ? 0.1 : 1.2;
  SUNL.intensity = night ? 0 : sunset ? 2.2 : 1.2; SUNL.color.set(sunset ? "#ffb070" : "#fff4e0"); SUNL.position.set(HOSP.position.x + 4, 6, -30); SUNL.target.position.set(HOSP.position.x, 0, 1);
  R3.toneMappingExposure = night ? 1.0 : 1.15;
}
function drawPhone(t, n) { redraw(PHONETEX, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2a3a7a"); g.addColorStop(1, "#7a3a6a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "700 26px Nunito"; c.fillText("Donnerstag, 14. November", w / 2, 70); c.font = "900 92px Nunito"; c.fillText("15:42", w / 2, 160); c.textAlign = "left";
  const N = [["MURAT", "Sprachnachricht (0:04)"], ["JUNGS (37)", "bro wach auf amk"], ["LENA", "ich vermiss dich"], ["JUNGS (38)", "wir warten auf dich"], ["MAMA", "Bin um 14 Uhr da. Hab dich lieb"]];
  for (let k = 0; k < Math.min(n, N.length); k++) { const y = 210 + k * 96, a = clamp((n - k) * 3); c.globalAlpha = a; c.fillStyle = "rgba(255,255,255,0.88)"; c.beginPath(); c.roundRect(16, y, w - 32, 84, 18); c.fill(); c.fillStyle = "#3ac060"; c.fillRect(30, y + 16, 26, 26); c.fillStyle = "#222"; c.font = "900 22px Nunito"; c.fillText(N[k][0], 66, y + 36); c.font = "700 22px Nunito"; c.fillStyle = "#444"; c.fillText(N[k][1], 30, y + 70); c.globalAlpha = 1; } }); }
function placeP(p, set, x, z, ry, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.rotation.y = ry; p.g.visible = true; }
function facing(p, cx, cz) { return Math.atan2(cx - p.g.position.x, cz - p.g.position.z); }
function updateScene(t, s) {
  showSet(SETOF[s.n] || "HOSP"); lightsFor(s, t); RACK.visible = false;
  // --- Dach ---
  if (SETS.ROOF.visible) { const bad = s.n === "dream" ? ramp(t, T.kippt, T.kippt + 0.6) : 0;
    for (const p of CROWD) { posePerson(p, t, bad > 0.5 && p.mode !== "swim" ? "stand" : p.mode); if (p.mode === "swim") p.g.position.y = -1.25 + Math.sin(t * 2 + p.i) * 0.05; p.mouth.scale.y = p.mode === "dance" ? 2 + Math.sin(t * 8 + p.i) : 1;
      if (bad > 0.5) { const cx = CAM.position.x, cz = CAM.position.z; p.g.rotation.y = Math.atan2(cx - p.g.position.x, cz - p.g.position.z); p.mouth.scale.y = 0.6; } }
    POOLLIGHT.color.set(bad > 0.5 ? "#ff2a2a" : "#3ad6ff"); POOLW.material.emissive.set(bad > 0.5 ? "#a01020" : "#18a8c8"); POOLW.material.color.set(bad > 0.5 ? "#c83040" : "#2fd2e6");
    for (const b of BULBS) b.material.color.set(bad > 0.5 ? "#ff3030" : "#ffe0a0"); skyU.dark.value = 0.5 * bad; if (bad > 0.5) skyU.hor.value.set("#6a1020");
    LASERS.forEach((l, k) => { l.rotation.z = Math.sin(t * 0.8 + k * 1.3) * 0.6; l.rotation.x = -0.3 + Math.cos(t * 0.6 + k) * 0.3; l.visible = bad < 0.5; });
    ROOF.userData.fl.rotation.y = t * 0.2; ROOF.userData.fl.position.y = -0.15 + Math.sin(t * 1.5) * 0.04;
    // Kumpel
    posePerson(BRO, t, "stand"); BRO.g.rotation.y = 0.97; BRO.g.position.set(-1.6, 6.0, 3.9); BRO.mouth.scale.y = t < T.s1 ? 3 + 1.5 * Math.sin(t * 14) : 1.5; BRO.head.rotation.x = Math.sin(t * 9) * 0.05 * (t < T.s1 ? 1 : 0);
    BRO.arms[1].rotation.x = t > T.k1 && t < T.s1 + 0.5 ? -2.2 + Math.sin(t * 10) * 0.4 : 0; BRO.arms[0].rotation.x = t > T.k1 && t < T.s1 ? -1.0 : 0;
    BRO.g.visible = BRO2.g.visible = s.n === "party"; posePerson(BRO2, t, "dance");
    // nach dem Sturz: Gesichter von oben
    LOOKERS.forEach((p, k) => { p.g.visible = s.n === "ground"; if (!p.g.visible) return; posePerson(p, t, "stand"); const a = -1.0 + k * 0.7, r = 1.7;
      p.g.position.set(0.3 + Math.sin(a) * r, 0, -1.4 - Math.cos(a) * r + 0.2); p.g.rotation.y = facing(p, 0.3, -1.4); p.g.rotation.x = 0.4; p.mouth.scale.y = k === 0 ? 2.5 + Math.sin(t * 12) * 1.5 : 2.5; p.arms[0].rotation.x = -0.8; });
    GROUNDL.intensity = s.n === "ground" ? 10 : 0; DBED.visible = DMON.visible = s.n === "dream"; if (s.n === "dream") drawECG(t, bad > 0.5 ? 140 : 78, bad);
  }
  // --- Krankenhaus ---
  if (SETS.HOSP.visible) {
    drawECG(t, s.n === "day3" ? 62 : 74, 0);
    redraw(HOSP.userData.clock, (c, w, h) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = "#222"; c.lineWidth = 6; c.stroke(); const hh = (t * 0.3) % 12, mm = (t * 3.6) % 60; c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(hh / 12 * 6.283) * 30, 64 - Math.cos(hh / 12 * 6.283) * 30); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(mm / 60 * 6.283) * 48, 64 - Math.cos(mm / 60 * 6.283) * 48); c.stroke(); });
    MOM.g.visible = DOC.g.visible = BROH.g.visible = false; PEN.intensity = 0; PENTIP.visible = false; MOM.tears.forEach((x) => (x.visible = false)); BROH.tears.forEach((x) => (x.visible = false));
    const cx = BEDCAM[0], cz = BEDCAM[2];
    if (s.n === "day1") { placeP(DOC, HOSP, 0.95, 0.35, 0, "stand", t); DOC.g.rotation.y = facing(DOC, cx, cz); DOC.g.rotation.x = 0.2; DOC.arms[1].rotation.x = -1.3; DOC.mouth.scale.y = t < T.s4 ? 1 + Math.abs(Math.sin(t * 11)) * 2 : 1;
      PEN.intensity = t > T.pen - 0.4 && t < T.s4 ? 1.5 : 0; PENTIP.visible = PEN.intensity > 0; PENTIP.position.set(0.45, 1.3, 0.85); PEN.position.copy(PENTIP.position);
      if (t > T.m1 - 0.3) { DOC.g.visible = false; placeP(MOM, HOSP, -1.1, 0.45, 0, "stand", t); MOM.g.rotation.y = facing(MOM, cx, cz); MOM.g.rotation.x = 0.3; MOM.arms[0].rotation.x = -2.3; MOM.tears.forEach((x) => (x.visible = true)); MOM.mouth.scale.y = 1 + Math.abs(Math.sin(t * 9)) * 2; } }
    if (s.n === "day3") { placeP(DOC, HOSP, 0.55, -1.3, 0, "stand", t); placeP(MOM, HOSP, -0.55, -1.25, 0, "stand", t); DOC.g.rotation.y = facing(DOC, -0.55, -1.25); MOM.g.rotation.y = facing(MOM, 0.55, -1.3); DOC.mouth.scale.y = t < T.s6 ? 1 + Math.abs(Math.sin(t * 10)) * 2 : 1; MOM.arms[0].rotation.x = t > T.s6 ? -2.4 : -0.3; MOM.tears.forEach((x) => (x.visible = t > T.s6)); }
    if (s.n === "week3" || s.n === "phone") { placeP(MOM, HOSP, -1.25, 0.25, 0, "sit", t); MOM.g.rotation.y = facing(MOM, 0, -1); MOM.g.position.y = 0.05; MOM.head.rotation.x = 0.4; MOM.eyes.forEach((e) => (e.scale.y = 0.15)); }
    else MOM.eyes.forEach((e) => (e.scale.y = 1));
    if (s.n === "phone") { const n = clamp((t - s.a - 0.6) / 0.7, 0, 5); drawPhone(t, n); const buzz = Math.sin(t * 60) * 0.004 * (Math.sin(t * 3) > 0 ? 1 : 0); PHONE.position.x = 1.02 + buzz; PHONE.rotation.z = -1.0 + buzz * 4; }
    else drawPhone(t, 0);
    if (s.n === "week5") { placeP(DOC, HOSP, 0.45, -1.35, 0, "stand", t); DOC.g.rotation.y = facing(DOC, -0.7, 0.4); DOC.mouth.scale.y = t < T.m2 ? 1 + Math.abs(Math.sin(t * 10)) * 2 : 1; DOC.head.rotation.x = 0.15;
      placeP(MOM, HOSP, -1.0, -0.2, 0, "stand", t); MOM.g.rotation.y = t < T.m2 ? facing(MOM, 0.45, -1.35) : facing(MOM, cx, cz); MOM.tears.forEach((x) => (x.visible = true)); MOM.mouth.scale.y = t > T.m2 && t < T.s9 ? 1 + Math.abs(Math.sin(t * 10)) * 3 : 1; if (t > T.m2) { MOM.g.rotation.x = 0.2; MOM.arms[0].rotation.x = -0.6; } }
    if (s.n === "week6") { placeP(BROH, HOSP, 1.1, 0.0, 0, "stand", t); BROH.g.rotation.y = facing(BROH, cx, cz); BROH.g.rotation.x = 0.25; BROH.mouth.scale.y = t < T.m3 ? 1 + Math.abs(Math.sin(t * 10)) * 2.5 : 1.5; BROH.arms[0].rotation.x = t < T.m3 ? -2.4 : -0.3; BROH.tears.forEach((x) => (x.visible = t > T.m3));
      placeP(MOM, HOSP, -1.15, -0.1, 0, "stand", t); MOM.g.rotation.y = facing(MOM, cx, cz); MOM.g.rotation.x = 0.15; MOM.tears.forEach((x) => (x.visible = true)); const r = ramp(t, T.hand - 0.5, T.hand + 0.4); MOM.arms[0].rotation.x = MOM.arms[1].rotation.x = -0.7 * r; MOM.mouth.scale.y = t > T.m3 && t < T.s13 ? 1 + Math.abs(Math.sin(t * 9)) * 2 : 1.2; }
  }
  // --- MRT ---
  if (SETS.MRI.visible) { const act = s.n === "ctrl2" ? ramp(t, T.macht - 0.6, T.macht + 0.4) : 0; drawBrain(act, t); drawECG(t, 80, 0);
    posePerson(DOC2, t, "stand"); posePerson(MOM2, t, "stand"); DOC2.g.position.set(-0.6, 0, -0.6); MOM2.g.position.set(0.9, 0, -0.2);
    if (s.n === "ctrl") { DOC2.g.rotation.y = 0.15; MOM2.g.rotation.y = -0.1; DOC2.g.rotation.x = 0.25; DOC2.arms[1].rotation.x = -1.4; DOC2.mouth.scale.y = 1 + Math.abs(Math.sin(t * 10)) * 2; }
    else { DOC2.g.rotation.y = Math.PI + 0.2; MOM2.g.rotation.y = Math.PI - 0.3; DOC2.arms[1].rotation.x = t > T.macht ? -1.5 : -0.4; MOM2.arms[0].rotation.x = t > T.macht + 0.5 ? -2.5 : 0; MOM2.arms[1].rotation.x = t > T.macht + 0.5 ? -2.5 : 0; DOC2.mouth.scale.y = t < T.s12 ? 1 + Math.abs(Math.sin(t * 10)) * 2 : 1; }
    MOM2.tears.forEach((x) => (x.visible = s.n === "ctrl2")); }
  // --- Tennis ---
  if (SETS.TEN.visible) { RACK.visible = true; const u = t - s.a, per = 1.15, k = Math.floor(u / per), f = (u % per) / per;
    // Ball fliegt vom Gegner zu dir, du schlägst zurück
    const A = V3(1.5, 1.2, -11), B = V3(0.75, 1.15, 10.6); const back2 = f > 0.55; const g = back2 ? (f - 0.55) / 0.45 : f / 0.55;
    if (!back2) BALL.position.set(lerp(A.x, B.x, g), lerp(A.y, B.y, g) + Math.sin(g * Math.PI) * 2.2 - (g > 0.75 ? (g - 0.75) * 2.5 : 0), lerp(A.z, B.z, g)); else BALL.position.set(lerp(B.x, A.x - 1 + k % 2 * 2, g), lerp(B.y, 1.0, g) + Math.sin(g * Math.PI) * 2.6, lerp(B.z, A.z - 2, g));
    const sw = clamp((f - 0.42) / 0.2); RACK.position.set(0.3 - sw * 0.55, -0.24 + Math.sin(sw * Math.PI) * 0.1, -0.5); RACK.rotation.set(0.5, 0.7 - sw * 2.0, -0.4 - sw * 0.5);
    posePerson(OPP, t, f > 0.8 || f < 0.1 ? "run" : "stand"); OPP.g.position.x = 1.5 + Math.sin(t * 1.3) * 1.2; OPP.g.rotation.y = 0; OPP.arms[1].rotation.x = f < 0.08 ? -2.0 : -0.6; }
}
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; REDF = 0;
  const s = sceneAt(t); setupCamera(t, s); updateScene(t, s); CAM.updateMatrixWorld(true);
  const src = render3D();
  const dreamy = s.n === "dream" || s.n === "tennis", night = s.n === "day1" || s.n === "day3";
  composite(src, { soft: s.n === "day1" ? 0.8 : s.n === "ground" ? 0.5 : dreamy ? 0.35 : s.n === "day3" ? 0.25 : 0, tint: s.n === "dream" && t > T.kippt ? "rgba(255,40,40,0.35)" : night ? "rgba(90,120,255,0.2)" : s.n === "week6" ? "rgba(255,170,90,0.3)" : s.n === "tennis" ? "rgba(255,255,240,0.3)" : undefined, vig: night ? 0.6 : s.n === "ground" ? 0.7 : 0.32 });
  lids(eyeOpen(s, t));
  screen();
  if (t > T.bonk - 0.02 && t < T.bonk + 0.35) WHITE = 0.95 * (1 - clamp((t - T.bonk) / 0.35));
  if (s.n === "ground") REDF = 0.05 + 0.03 * Math.sin(t * 7);
  for (const c of [[T.a1, 0.4], [T.s5, 0.35], [T.a2, 0.35], [T.s10, 0.3], [T.a5, 0.3], [T.k4, 0.3], [T.s11, 0.3], [T.a4, 0.25], [T.k3, 0.2], [T.s7, 0.25], [T.a3, 0.2]]) if (t > c[0] - c[1] && t < c[0] + c[1]) BLACK = Math.max(BLACK, 1 - Math.abs(t - c[0]) / c[1]);
  if (s.n === "tennis" || (s.n === "dream" && t < T.s5 + 0.4)) WHITE = Math.max(WHITE, 0.6 * (1 - clamp((t - s.a) / 0.5)));
  if (t > T.s13 + 2.6) BLACK = Math.max(BLACK, 0.55 * ramp(t, T.s13 + 2.6, T.s13 + 3.4));
  if (REDF > 0) { ctx.fillStyle = `rgba(160,0,0,${REDF})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
