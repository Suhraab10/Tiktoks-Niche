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
// ===== Video 21: Low-Poly-3D (Three.js) – Eis bricht ein: zugefrorener See mit Eistextur =====
import * as THREE from "./lib/three.module.min.js";
await document.fonts.load("900 40px Nunito");
const glc = document.createElement("canvas"); glc.width = 1080; glc.height = 1920;
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R3.setPixelRatio(1); R3.setSize(1080, 1920, false); R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.0; R3.outputColorSpace = THREE.SRGBColorSpace;
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const SC = new THREE.Scene();
const CAM = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.03, 20000); SC.add(CAM);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i, s = 1) => { let h = Math.imul(i * 374761393 + s * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MC = new Map();
function MAT(col, o = {}) { const k = col + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, metalness: 0, flatShading: true, ...o })); return MC.get(k); }
const EMI = (col, k = 1) => MAT(col, { emissive: col, emissiveIntensity: k });
function BOX(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.c = c; return t; }
function redraw(tex, draw) { const c = tex.userData.c; draw(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; }
const PLANE = (w, h, m, par, x = 0, y = 0, z = 0, ry = 0, rx = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; if (par) par.add(o); return o; };
// ---------- Licht (bedeckter Wintertag) ----------
const HEMI = new THREE.HemisphereLight("#eef4ff", "#9aa6b4", 1.3); SC.add(HEMI);
const SUNL = new THREE.DirectionalLight("#fff1dc", 1.4); SUNL.castShadow = true; SUNL.shadow.mapSize.set(2048, 2048);
Object.assign(SUNL.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 200 }); SUNL.shadow.bias = -0.0005; SUNL.shadow.normalBias = 0.02; SC.add(SUNL); SC.add(SUNL.target);
// ---------- Himmel ----------
const skyU = { top: { value: new THREE.Color("#8ea6bf") }, hor: { value: new THREE.Color("#e6edf2") }, dark: { value: 0 } };
const skyMat = new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor; uniform float dark; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.6)); if (vP.y < 0.) c = mix(hor, vec3(0.55,0.6,0.66), clamp(-vP.y*3.,0.,1.)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" });
const SKY = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), skyMat); SC.add(SKY);
{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), skyMat)); const pm = new THREE.PMREMGenerator(R3); SC.environment = pm.fromScene(es, 0, 0.1, 100).texture; }
const FOG = new THREE.Fog("#dfe6ec", 30, 260); SC.fog = FOG;
const UFOG = new THREE.Fog("#0a3a44", 0.2, 6.5);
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
function person2(i, o = {}) { const p = person(i, o);
  if (o.hat) { BOX(0.33, 0.13, 0.33, MAT(o.hat), 0, 0.2, 0, p.head); BOX(0.34, 0.06, 0.34, MAT(o.hat2 || "#f4f2ee"), 0, 0.12, 0, p.head); BOX(0.09, 0.09, 0.09, MAT(o.hat2 || "#f4f2ee"), 0, 0.3, 0, p.head); }
  if (o.boots) p.legs.forEach((l) => BOX(0.19, 0.14, 0.3, MAT(o.boots), 0, -0.8, 0.04, l));
  if (o.scarf) BOX(0.36, 0.1, 0.32, MAT(o.scarf), 0, 1.5, 0, p.g);
  return p; }
// ==================== Eistextur (kachelbar, 2048 px ≙ 16 m) ====================
const TILE_M = 16;
function iceCanvas() { const S = 2048, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), b = document.createElement("canvas"); b.width = b.height = 1024; const bg = b.getContext("2d");
  const W9 = (x, y, r, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -r && x + dx < S + r && y + dy > -r && y + dy < S + r) f(x + dx, y + dy); };
  g.fillStyle = "#7ea3b8"; g.fillRect(0, 0, S, S); bg.fillStyle = "#808080"; bg.fillRect(0, 0, 1024, 1024);
  const blob = (x, y, r, col, a) => W9(x, y, r, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, col.replace(")", `,${a})`).replace("rgb", "rgba")); gr.addColorStop(1, col.replace(")", ",0)").replace("rgb", "rgba")); g.fillStyle = gr; g.fillRect(X - r, Y - r, 2 * r, 2 * r); });
  const PAL = ["rgb(86,132,160)", "rgb(160,198,214)", "rgb(58,102,132)", "rgb(190,218,228)", "rgb(40,76,102)", "rgb(120,170,190)"];
  for (let i = 0; i < 90; i++) blob(rnd(i, 11) * S, rnd(i, 12) * S, 120 + rnd(i, 13) * 420, PAL[i % 6], 0.35 + rnd(i, 14) * 0.3);
  // klares, dunkles Schwarzeis
  for (let i = 0; i < 16; i++) blob(rnd(i, 21) * S, rnd(i, 22) * S, 90 + rnd(i, 23) * 260, "rgb(18,44,62)", 0.55);
  // milchige Schlieren
  g.lineCap = "round"; for (let i = 0; i < 40; i++) { let x = rnd(i, 31) * S, y = rnd(i, 32) * S, a = rnd(i, 33) * 6.28; const pts = [[x, y]]; for (let k = 0; k < 14; k++) { a += (rnd(i * 40 + k, 34) - 0.5) * 0.6; x += Math.cos(a) * 40; y += Math.sin(a) * 40; pts.push([x, y]); }
    W9(pts[0][0], pts[0][1], 700, (X, Y) => { const dx = X - pts[0][0], dy = Y - pts[0][1]; g.strokeStyle = `rgba(225,240,248,${0.06 + rnd(i, 35) * 0.08})`; g.lineWidth = 20 + rnd(i, 36) * 50; g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy))); g.stroke(); }); }
  // Körnung
  for (let i = 0; i < 26000; i++) { g.fillStyle = rnd(i, 41) < 0.5 ? `rgba(255,255,255,${0.04 + rnd(i, 42) * 0.12})` : `rgba(10,40,60,${0.04 + rnd(i, 42) * 0.08})`; const s = 1 + rnd(i, 43) * 3; g.fillRect(rnd(i, 44) * S, rnd(i, 45) * S, s, s); }
  // eingeschlossene Luftblasen
  for (let i = 0; i < 70; i++) { const cx = rnd(i, 51) * S, cy = rnd(i, 52) * S, n = 8 + Math.floor(rnd(i, 53) * 40), rr = 30 + rnd(i, 54) * 90;
    for (let k = 0; k < n; k++) { const a = rnd(i * 99 + k, 55) * 6.28, d = Math.sqrt(rnd(i * 99 + k, 56)) * rr, r = 1.5 + rnd(i * 99 + k, 57) * 6, el = 1 + rnd(i * 99 + k, 58) * 1.6;
      W9(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 10, (X, Y) => { g.fillStyle = `rgba(235,248,255,${0.25 + rnd(k, 59) * 0.3})`; g.beginPath(); g.ellipse(X, Y, r, r * el, 0.3, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 1.2; g.stroke(); g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(X - r * 0.4, Y - r * 0.5, Math.max(1, r * 0.4), Math.max(1, r * 0.4)); }); } }
  // Risse / Frostadern (+ Bump)
  const crack = (x, y, a, len, w, depth, seed) => { const pts = [[x, y]]; for (let k = 0; k < len; k++) { a += (rnd(seed * 31 + k, 61) - 0.5) * 0.9; x += Math.cos(a) * 18; y += Math.sin(a) * 18; pts.push([x, y]);
      if (depth < 2 && rnd(seed * 31 + k, 62) < 0.08) crack(x, y, a + (rnd(seed + k, 63) - 0.5) * 2.2, len * 0.45, w * 0.6, depth + 1, seed * 7 + k); }
    W9(pts[0][0], pts[0][1], len * 20, (X, Y) => { const dx = X - pts[0][0], dy = Y - pts[0][1], path = () => { g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy))); };
      path(); g.strokeStyle = "rgba(230,246,255,0.16)"; g.lineWidth = w * 5; g.stroke(); path(); g.strokeStyle = "rgba(250,253,255,0.85)"; g.lineWidth = w; g.stroke(); g.save(); g.translate(1.5, 2); path(); g.strokeStyle = "rgba(10,40,60,0.35)"; g.lineWidth = w * 0.6; g.stroke(); g.restore();
      bg.save(); bg.scale(0.5, 0.5); path(); bg.strokeStyle = "#e8e8e8"; bg.lineWidth = w * 2.2; bg.stroke(); bg.restore(); }); };
  for (let i = 0; i < 26; i++) crack(rnd(i, 71) * S, rnd(i, 72) * S, rnd(i, 73) * 6.28, 20 + rnd(i, 74) * 50, 1.4 + rnd(i, 75) * 2.4, 0, i + 1);
  // feine Froststerne
  for (let i = 0; i < 160; i++) { const x = rnd(i, 81) * S, y = rnd(i, 82) * S, r = 6 + rnd(i, 83) * 22; g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1; for (let k = 0; k < 6; k++) { const a = k * 1.047 + rnd(i, 84); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } }
  // Schneeflecken (weich, mit Fransen) + raue Bump-Struktur
  for (let i = 0; i < 46; i++) { const cx = rnd(i, 91) * S, cy = rnd(i, 92) * S, rr = 40 + rnd(i, 93) * 170;
    for (let k = 0; k < 60; k++) { const a = rnd(i * 77 + k, 94) * 6.28, d = Math.sqrt(rnd(i * 77 + k, 95)) * rr, r = 8 + rnd(i * 77 + k, 96) * rr * 0.35;
      W9(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, "rgba(246,250,253,0.5)"); gr.addColorStop(1, "rgba(246,250,253,0)"); g.fillStyle = gr; g.fillRect(X - r, Y - r, 2 * r, 2 * r);
        bg.fillStyle = `rgba(${rnd(k, 97) < 0.5 ? 200 : 150},${rnd(k, 97) < 0.5 ? 200 : 150},${rnd(k, 97) < 0.5 ? 200 : 150},0.25)`; bg.beginPath(); bg.arc(X / 2, Y / 2, r / 2, 0, 7); bg.fill(); }); } }
  return { c, b }; }
const ICEC = iceCanvas();
const ICETEX = new THREE.CanvasTexture(ICEC.c); ICETEX.colorSpace = THREE.SRGBColorSpace; ICETEX.wrapS = ICETEX.wrapT = THREE.RepeatWrapping; ICETEX.repeat.set(1 / TILE_M, 1 / TILE_M); ICETEX.anisotropy = 16;
const ICEBUMP = new THREE.CanvasTexture(ICEC.b); ICEBUMP.wrapS = ICEBUMP.wrapT = THREE.RepeatWrapping; ICEBUMP.repeat.set(1 / TILE_M, 1 / TILE_M);
const ICEMAT = new THREE.MeshPhysicalMaterial({ map: ICETEX, bumpMap: ICEBUMP, bumpScale: 1.2, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.1, color: "#ffffff" });
const ICEEDGE = new THREE.MeshPhysicalMaterial({ color: "#bfe4f0", roughness: 0.1, transmission: 0, transparent: true, opacity: 0.92, emissive: "#3a8aa8", emissiveIntensity: 0.25, clearcoat: 1 });
const ICEUNDER = new THREE.MeshStandardMaterial({ color: "#2a6a7a", roughness: 0.6, side: THREE.BackSide });
// Hilfen: Shape (sx, sy) ↔ Welt (x, -z); Eisdicke 6 cm
const ICE_D = 0.06;
const shp = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, z], k) => (k ? s.lineTo(x, -z) : s.moveTo(x, -z))); return s; };
function iceGeo(shape, d = ICE_D) { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 48 }); g.rotateX(-Math.PI / 2); g.translate(0, -d, 0); return g; }
// ==================== Welt: See, Ufer, Wald ====================
const LAKE = new THREE.Group(); SC.add(LAKE);
const LC = [-18, -22], LR = 34; // Seemitte (Welt x, z) und Radius
const circ = (cx, cz, r, n = 96, j = 0, s = 1) => Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2, rr = r * (1 + (rnd(k, s) - 0.5) * j); return [cx + Math.cos(a) * rr, cz + Math.sin(a) * rr]; });
// Einbruchstelle B = (0, 0): Loch-Polygon (12 Ecken), Randstücke vorne (−z) in zwei Ringen
const HN = 12, HR = Array.from({ length: HN }, (_, k) => 0.98 + rnd(k, 5) * 0.22);
const hp = (k, dr = 0) => { const a = -(k / HN) * Math.PI * 2 + Math.PI / 2, r = HR[k % HN] + dr; return [Math.cos(a) * r * 1.05, -Math.sin(a) * r]; }; // k=0 → vorne (−z)
// vorne: Ecken 11, 0, 1 bilden die zwei Randstücke (Richtung −z)
const holeOuter = []; for (let k = 1; k <= 11; k++) holeOuter.push(hp(k)); holeOuter.push(hp(11, 0.36)); holeOuter.push(hp(11, 0.74)); holeOuter.push(hp(0, 0.74)); holeOuter.push(hp(1, 0.74)); holeOuter.push(hp(1, 0.36));
{ const s = shp(circ(LC[0], LC[1], LR + 0.4, 128, 0.03, 7)); s.holes.push(new THREE.Path(holeOuter.map(([x, z]) => new THREE.Vector2(x, -z)).reverse())); const m = new THREE.Mesh(iceGeo(s), [ICEMAT, ICEEDGE]); m.receiveShadow = true; LAKE.add(m); }
// Wasser unter dem Eis (groß) + Wasserfläche im Loch (bewegt)
const WATER_Y = -0.035;
const WDEEP = PLANE(140, 140, new THREE.MeshStandardMaterial({ color: "#1a3a30", roughness: 0.9 }), LAKE, LC[0], -5, LC[1], 0, -Math.PI / 2);
const WHOLEG = new THREE.PlaneGeometry(5, 5, 70, 70); WHOLEG.rotateX(-Math.PI / 2);
const WMAT = new THREE.MeshPhysicalMaterial({ color: "#174a56", transparent: true, opacity: 0.7, roughness: 0.04, metalness: 0.1, clearcoat: 1, envMapIntensity: 1.3, flatShading: false });
const WUND = new THREE.MeshBasicMaterial({ color: "#9ad6df", side: THREE.DoubleSide, fog: false });
const WHOLE = new THREE.Mesh(WHOLEG, WMAT); WHOLE.position.set(0, WATER_Y, -0.2); LAKE.add(WHOLE);
const WP0 = Float32Array.from(WHOLEG.attributes.position.array);
function waves(t, cx, cz, amp) { const P = WHOLEG.attributes.position.array; for (let i = 0; i < P.length; i += 3) { const x = WP0[i] + WHOLE.position.x, z = WP0[i + 2] + WHOLE.position.z, d = Math.hypot(x - cx, z - cz);
    P[i + 1] = amp * 0.035 * (Math.sin(d * 9 - t * 7) * 0.6 / (1 + d * 2) + Math.sin(x * 5 + t * 2.1) * 0.12 + Math.cos(z * 6 - t * 1.7) * 0.1); } WHOLEG.attributes.position.needsUpdate = true; WHOLEG.computeVertexNormals(); }
// Eis-Unterseite (unter Wasser sichtbar): dunkles Blaugrün
// Ufer: Schneebank mit Seeloch
const SNOWTEX = ctex(512, 512, (c, w, h) => { c.fillStyle = "#eef3f7"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = rnd(i, 3) < 0.5 ? "rgba(200,214,228,0.35)" : "rgba(255,255,255,0.6)"; const s = 1 + rnd(i, 4) * 4; c.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, s, s); } }); SNOWTEX.wrapS = SNOWTEX.wrapT = THREE.RepeatWrapping; SNOWTEX.repeat.set(0.25, 0.25);
const SNOWM = new THREE.MeshStandardMaterial({ map: SNOWTEX, roughness: 0.95, color: "#ffffff" });
{ const s = shp([[-260, 220], [240, 220], [240, -280], [-260, -280]]); s.holes.push(new THREE.Path(circ(LC[0], LC[1], LR, 128, 0.03, 7).map(([x, z]) => new THREE.Vector2(x, -z)).reverse())); const g = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -0.12, 0); const m = new THREE.Mesh(g, SNOWM); m.receiveShadow = true; LAKE.add(m); }
// Tannen (instanziert): Stamm, 3 Etagen grün + Schneekappen
const TREES = []; { let k = 0; while (TREES.length < 260 && k < 4000) { k++; const a = rnd(k, 1) * 6.283, r = LR + 1.6 + Math.pow(rnd(k, 2), 1.6) * 60, x = LC[0] + Math.cos(a) * r, z = LC[1] + Math.sin(a) * r;
    if (Math.abs(x) < 2.2 && z > 5 && z < 20) continue; TREES.push([x, z, 3.5 + rnd(k, 3) * 4.5, rnd(k, 4)]); } }
{ const n = TREES.length, trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 1, 6), MAT("#5a3e2a"), n), tiers = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), MAT("#1f4a38"), n * 3), caps = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), MAT("#f4f8fb"), n * 3), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  TREES.forEach(([x, z, h, s], i) => { m.compose(V3(x, 0.2 + h * 0.12, z), q, V3(1, h * 0.24, 1)); trunk.setMatrixAt(i, m);
    for (let j = 0; j < 3; j++) { const w = h * (0.34 - j * 0.08), y = 0.2 + h * (0.28 + j * 0.22), th = h * 0.36; q.setFromAxisAngle(V3(0, 1, 0), s * 6 + j); m.compose(V3(x, y + th / 2, z), q, V3(w, th, w)); tiers.setMatrixAt(i * 3 + j, m); m.compose(V3(x, y + th * 0.72, z), q, V3(w * 0.62, th * 0.5, w * 0.62)); caps.setMatrixAt(i * 3 + j, m); } });
  for (const im of [trunk, tiers, caps]) { im.castShadow = true; im.receiveShadow = true; LAKE.add(im); } }
// Hügel am Horizont
for (let i = 0; i < 18; i++) { const a = -2.6 + (i / 18) * 5.2 + rnd(i, 1) * 0.2, r = 260 + rnd(i, 2) * 200, h = 22 + rnd(i, 3) * 45; const hl = new THREE.Mesh(new THREE.ConeGeometry(h * 3.2, h, 7), MAT(i % 2 ? "#d8e2ea" : "#c9d6e0")); hl.position.set(LC[0] + Math.sin(a) * r, h / 2 - 4, LC[1] - Math.cos(a) * r); LAKE.add(hl); }
// Steg am Ufer (Startpunkt)
{ for (let k = 0; k < 6; k++) BOX(1.2, 0.08, 0.28, MAT("#7a5a3e"), -2.6, 0.3, 7.4 + k * 0.32, LAKE); for (const [x, z] of [[-3.15, 7.4], [-2.05, 7.4], [-3.15, 9.0], [-2.05, 9.0]]) BOX(0.12, 0.7, 0.12, MAT("#5a4030"), x, 0.05, z, LAKE);
  const sign = ctex(512, 256, (c, w, h) => { c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c0392b"; c.lineWidth = 22; c.strokeRect(11, 11, w - 22, h - 22); c.fillStyle = "#c0392b"; c.font = "900 62px Nunito"; c.textAlign = "center"; c.fillText("BETRETEN", w / 2, 108); c.fillText("VERBOTEN!", w / 2, 180); });
  const sg = new THREE.Group(); sg.position.set(2.3, 0.2, 7.6); sg.rotation.y = -0.5; LAKE.add(sg); BOX(0.08, 1.6, 0.08, MAT("#5a4030"), 0, 0.8, 0, sg); PLANE(0.9, 0.45, new THREE.MeshStandardMaterial({ map: sign, roughness: 0.8 }), sg, 0, 1.45, 0.05); }
// ---------- Risse um B (dynamische Textur) ----------
const CRK = []; { const add = (x, y, a, len, w, d, seed, d0) => { let dist = d0; for (let k = 0; k < len; k++) { a += (rnd(seed * 13 + k, 3) - 0.5) * 0.7; const nx = x + Math.cos(a) * 0.09, ny = y + Math.sin(a) * 0.09; dist += 0.09; CRK.push([x, y, nx, ny, w, dist]); x = nx; y = ny; if (d < 2 && rnd(seed * 13 + k, 4) < 0.12) add(x, y, a + (rnd(seed + k, 5) < 0.5 ? 1 : -1) * (0.5 + rnd(seed + k, 6)), Math.floor(len * 0.4), w * 0.6, d + 1, seed * 5 + k, dist); } };
  for (let i = 0; i < 9; i++) add(0, 0, i / 9 * 6.283 + rnd(i, 7) * 0.5, 30 + Math.floor(rnd(i, 8) * 12), 5, 0, i + 3, 0);
  // Ring-Riss = spätere Lochkante
  for (let k = 0; k < HN; k++) { const [x0, z0] = hp(k), [x1, z1] = hp(k + 1); CRK.push([x0, -z0, x1, -z1, 4, 2.6 + rnd(k, 9) * 0.3]); } }
const CRKMAX = Math.max(...CRK.map((c) => c[5]));
const CRKTEX = ctex(1024, 1024, () => {}); CRKTEX.colorSpace = THREE.SRGBColorSpace;
const CRKPL = PLANE(7, 7, new THREE.MeshBasicMaterial({ map: CRKTEX, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: true }), LAKE, 0, 0.003, 0, 0, -Math.PI / 2);
let crkP = -1;
function cracks(p, hole = 0) { p = Math.round(clamp(p) * 120) / 120 + hole * 10; if (p === crkP) return; crkP = p; p -= hole * 10; CRKPL.visible = p > 0;
  redraw(CRKTEX, (c, w, h) => { c.clearRect(0, 0, w, h); const S = w / 7, X = (v) => w / 2 + v * S, Y = (v) => h / 2 - v * S, lim = p * CRKMAX; c.lineCap = "round";
    for (const pass of [0, 1, 2]) for (const [x0, y0, x1, y1, wd, d] of CRK) { if (d > lim) continue; c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y1));
      c.strokeStyle = pass === 0 ? "rgba(220,240,255,0.22)" : pass === 1 ? "rgba(255,255,255,0.95)" : "rgba(8,30,45,0.55)"; c.lineWidth = pass === 0 ? wd * 4.5 : pass === 1 ? wd : wd * 0.35; c.stroke(); }
    if (hole > 0) { c.globalCompositeOperation = "destination-out"; const poly = (pts) => { c.beginPath(); pts.forEach(([x, z], k) => (k ? c.lineTo(X(x), Y(-z)) : c.moveTo(X(x), Y(-z)))); c.closePath(); c.fill(); };
      poly(Array.from({ length: HN }, (_, k) => hp(k, 0.03))); if (hole > 1) poly([hp(11), hp(0), hp(1), hp(1, 0.39), hp(0, 0.39), hp(11, 0.39)]); if (hole > 2) poly([hp(11), hp(0), hp(1), hp(1, 0.77), hp(0, 0.77), hp(11, 0.77)]); c.globalCompositeOperation = "source-over"; } }); }
// ---------- Eisschollen im Loch (vor dem Einbruch geschlossen) ----------
const SLABS = []; { const C = [0.08, 0.05]; for (let k = 0; k < HN; k += 2) { const pts = [C, hp(k), hp(k + 1), hp(k + 2)].map(([x, z]) => [x, z]);
    const s = shp(pts), g = iceGeo(s), e0 = hp(k), e1 = hp(k + 2), mid = V3((e0[0] + e1[0]) / 2, 0, (e0[1] + e1[1]) / 2); g.translate(-mid.x, 0, -mid.z);
    const m = new THREE.Mesh(g, [ICEMAT, ICEEDGE]); m.position.copy(mid); m.castShadow = m.receiveShadow = true; LAKE.add(m);
    const ax = V3(e1[0] - e0[0], 0, e1[1] - e0[1]).normalize(); const toC = V3(C[0] - mid.x, 0, C[1] - mid.z); if (ax.clone().cross(toC).y > 0) ax.negate(); // Drehung: Mitte nach unten
    SLABS.push({ m, mid, ax, k }); } }
// Randstücke (brechen beim Festhalten ab)
const RIMS = [0, 1].map((r) => { const d0 = r ? 0.36 : 0, d1 = r ? 0.74 : 0.36; const pts = [hp(11, d0), hp(0, d0), hp(1, d0), hp(1, d1), hp(0, d1), hp(11, d1)];
  const s = shp(pts), g = iceGeo(s), o0 = hp(11, d1), o1 = hp(1, d1), mid = V3((o0[0] + o1[0]) / 2, 0, (o0[1] + o1[1]) / 2); g.translate(-mid.x, 0, -mid.z);
  const m = new THREE.Mesh(g, [ICEMAT, ICEEDGE]); m.position.copy(mid); m.castShadow = m.receiveShadow = true; LAKE.add(m); const ax = V3(o1[0] - o0[0], 0, o1[1] - o0[1]).normalize(); const toC = V3(-mid.x, 0, -mid.z); if (ax.clone().cross(toC).y > 0) ax.negate();
  return { m, mid, ax }; });
// kleine treibende Eisbrocken
const CHUNKS = Array.from({ length: 9 }, (_, i) => { const n = 5, r = 0.08 + rnd(i, 1) * 0.12; const pts = Array.from({ length: n }, (_, k) => { const a = k / n * 6.283, rr = r * (0.7 + rnd(i * 9 + k, 2) * 0.5); return [Math.cos(a) * rr + rnd(i, 7) * 16, Math.sin(a) * rr + rnd(i, 8) * 16]; });
  const g = iceGeo(shp(pts), 0.05); g.computeBoundingBox(); const c = g.boundingBox.getCenter(V3()); g.translate(-c.x, 0, -c.z); const m = new THREE.Mesh(g, [ICEMAT, ICEEDGE]); m.visible = false; LAKE.add(m); return m; });
// nasser Film auf dem Eis vor der Lochkante
const WETM = new THREE.MeshPhysicalMaterial({ color: "#cdeaf4", transparent: true, opacity: 0.4, roughness: 0.0, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
const WET = new THREE.Mesh(new THREE.CircleGeometry(1, 24), WETM); WET.rotation.x = -Math.PI / 2; WET.scale.set(1.6, 1.0, 1); WET.position.set(0, 0.004, -1.75); WET.visible = false; LAKE.add(WET);
// Fußspuren vom Ufer bis B (leuchten bei „Da hat das Eis dich getragen“)
const STEPM = new THREE.MeshStandardMaterial({ color: "#a9c4d4", transparent: true, opacity: 0.55, roughness: 0.9, emissive: "#ffd24a", emissiveIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const STEPS = []; for (let k = 0; k < 18; k++) { const z = 6.7 - k * 0.36; if (z < 1.25) break; const s = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), STEPM); s.scale.set(1, 1.7, 1); s.rotation.x = -Math.PI / 2; s.position.set((k % 2 ? 0.12 : -0.12) + (rnd(k, 3) - 0.5) * 0.04, 0.004, z); LAKE.add(s); STEPS.push(s); }
// Schneefall (Punkte)
const SNOWN = 1400, SNOWG = new THREE.BufferGeometry(); SNOWG.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SNOWN * 3), 3));
const FLAKE = ctex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,0.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const SNOW = new THREE.Points(SNOWG, new THREE.PointsMaterial({ size: 0.05, map: FLAKE, transparent: true, depthWrite: false, color: "#ffffff" })); SNOW.frustumCulled = false; SC.add(SNOW);
function snowfall(t, c, R = 9) { const P = SNOWG.attributes.position.array; for (let i = 0; i < SNOWN; i++) { const ox = (rnd(i, 1) - 0.5) * 2 * R, oz = (rnd(i, 2) - 0.5) * 2 * R, sp = 0.5 + rnd(i, 3) * 0.5, y = (((rnd(i, 4) * 12 - t * sp) % 12) + 12) % 12 - 1.5;
    P[i * 3] = Math.floor(c.x / (2 * R)) * 2 * R + ox + Math.sin(t * 0.8 + i) * 0.15; P[i * 3 + 1] = y; P[i * 3 + 2] = Math.floor(c.z / (2 * R)) * 2 * R + oz + Math.cos(t * 0.6 + i) * 0.15;
    for (const k of [0, 2]) { const cc = k ? c.z : c.x; while (P[i * 3 + k] - cc > R) P[i * 3 + k] -= 2 * R; while (P[i * 3 + k] - cc < -R) P[i * 3 + k] += 2 * R; } } SNOWG.attributes.position.needsUpdate = true; }
// Atemwolken + Blasen (instanziert)
const PUFF = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.1, depthWrite: false }), 40); PUFF.frustumCulled = false; SC.add(PUFF);
const BUB = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#cff6ff", transparent: true, opacity: 0.55, fog: false }), 80); BUB.frustumCulled = false; SC.add(BUB);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(1, 1, 1), _p = V3();
function puffs(t, times) { let k = 0; for (const t0 of times) { const u = (t - t0) / 1.1; if (u < 0 || u > 1) continue; for (let i = 0; i < 6 && k < 40; i++, k++) { _p.set(0.02 + (rnd(i, 1) - 0.5) * 0.06 * (1 + u * 3), -0.06 + u * 0.16 + (rnd(i, 2) - 0.5) * 0.04, -0.3 - u * 0.5 - rnd(i, 3) * 0.1); _p.applyMatrix4(CAM.matrixWorld);
    _s.setScalar((0.02 + u * 0.07) * (0.6 + rnd(i, 4) * 0.6) * Math.sin(Math.min(1, u * 1.4) * Math.PI)); _q.identity(); _m4.compose(_p, _q, _s); PUFF.setMatrixAt(k, _m4); } }
  for (; k < 40; k++) { _m4.makeScale(0, 0, 0); PUFF.setMatrixAt(k, _m4); } PUFF.instanceMatrix.needsUpdate = true; }
function bubbles(t, on, burst = 0) { for (let i = 0; i < 80; i++) { if (!on || (i >= 30 + burst * 50)) { _m4.makeScale(0, 0, 0); BUB.setMatrixAt(i, _m4); continue; } const u = ((t * (0.5 + rnd(i, 1) * 0.6) + rnd(i, 2)) % 1);
    _p.set((rnd(i, 3) - 0.5) * 1.6, -1.2 + u * 2.4, -0.4 - rnd(i, 4) * 1.4); _p.applyMatrix4(CAM.matrixWorld); _p.x += Math.sin(t * 3 + i) * 0.03; _s.setScalar(0.006 + rnd(i, 5) * 0.02); _m4.compose(_p, _q.identity(), _s); BUB.setMatrixAt(i, _m4); } BUB.instanceMatrix.needsUpdate = true; }
// Lichtstrahlen vom Loch (unter Wasser)
const RAYS = []; for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.15 + rnd(i, 1) * 0.2, 0.5 + rnd(i, 2) * 0.4, 5, 8, 1, true), new THREE.MeshBasicMaterial({ color: "#bdf2ff", transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
  r.position.set((rnd(i, 3) - 0.5) * 1.2, -2.5, (rnd(i, 4) - 0.5) * 1.2); r.rotation.z = (rnd(i, 5) - 0.5) * 0.4; r.rotation.x = (rnd(i, 6) - 0.5) * 0.4; r.visible = false; LAKE.add(r); RAYS.push(r); }
// ---------- Figuren ----------
const MEOPT = { top: "#e8742a", pants: "#2a3a5a", hair: "#5a3a22", skin: "#e3b08a", hat: "#2a3440", hat2: "#e8742a", boots: "#3a2a20", scarf: "#2a3440" };
const MUROPT = { top: "#2e6fb0", pants: "#24242c", hair: "#1d1410", skin: "#b07a52", beard: true, hat: "#d23a3a", boots: "#2a2a2a", scarf: "#f4f2ee" };
const MUR = person2(3, MUROPT); LAKE.add(MUR.g);
const PLAYER = person2(1, MEOPT); LAKE.add(PLAYER.g);
const MEBODY = person2(1, MEOPT); MEBODY.head.visible = false; LAKE.add(MEBODY.g);
const BRANCH = new THREE.Group(); { BOX(0.07, 0.07, 2.6, MAT("#6a4a30"), 0, 0, 0, BRANCH); for (let k = 0; k < 4; k++) { const b = BOX(0.04, 0.04, 0.5, MAT("#6a4a30"), 0, 0, -0.9 + k * 0.5, BRANCH); b.rotation.y = (k % 2 ? 1 : -1) * 0.6; b.position.x = (k % 2 ? 1 : -1) * 0.12; } } BRANCH.visible = false; LAKE.add(BRANCH);
// Hände an der Kamera (Ich-Perspektive): orange Jackenärmel, rote kalte Hände
const HANDS = new THREE.Group(); CAM.add(HANDS); HANDS.visible = false;
const SLEEVE = new THREE.MeshStandardMaterial({ color: MEOPT.top, roughness: 0.8, flatShading: true });
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); g.position.set(sd * 0.09, -0.17, -0.45); HANDS.add(g); BOX(0.1, 0.09, 0.34, SLEEVE, 0, 0, 0.2, g); BOX(0.105, 0.095, 0.05, MAT("#2a3440"), 0, 0, 0.04, g);
  BOX(0.085, 0.05, 0.12, MAT("#e39a86"), 0, -0.005, -0.06, g); for (let f = 0; f < 4; f++) BOX(0.018, 0.022, 0.07, MAT("#e08a78"), -0.03 + f * 0.02, -0.01, -0.15, g); BOX(0.02, 0.022, 0.06, MAT("#e08a78"), sd * -0.05, -0.01, -0.08, g).rotation.y = sd * 0.5; return { g }; });
const SETS = { LAKE };
function showSet(n) { for (const k in SETS) SETS[k].visible = k === n; }
function render3D() { R3.render(SC, CAM); return glc; }
// ===== Video 21: 2D-Nachbearbeitung (Tilt-Shift, Grading, Augenlider) + HUD =====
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
// Frost am Bildrand (Kälte)
const FRC = document.createElement("canvas"); FRC.width = W; FRC.height = H; { const g = FRC.getContext("2d"); g.lineCap = "round";
  for (let i = 0; i < 150; i++) { const side = i % 4, u = hash(i, 1), d = Math.pow(hash(i, 2), 3) * 110; let x = side === 0 ? d : side === 1 ? W - d : u * W, y = side === 2 ? d : side === 3 ? H - d : u * H, a = Math.atan2(H / 2 - y, W / 2 - x) + (hash(i, 3) - 0.5) * 1.6;
    g.strokeStyle = `rgba(235,248,255,${0.12 + hash(i, 4) * 0.25})`; g.lineWidth = 1 + hash(i, 5) * 2.5; g.beginPath(); g.moveTo(x, y); const n = 3 + Math.floor(hash(i, 6) * 6);
    for (let k = 0; k < n; k++) { a += (hash(i, 10 + k) - 0.5) * 0.8; const l = 12 + hash(i, 20 + k) * 30; const bx = x, by = y; x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); if (hash(i, 30 + k) < 0.5) { g.moveTo(bx + Math.cos(a) * l * 0.5, by + Math.sin(a) * l * 0.5); g.lineTo(bx + Math.cos(a + 0.8) * l, by + Math.sin(a + 0.8) * l); g.moveTo(x, y); } } g.stroke(); }
  const v = g.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1150); v.addColorStop(0, "rgba(220,240,255,0)"); v.addColorStop(1, "rgba(220,240,255,0.45)"); g.fillStyle = v; g.fillRect(0, 0, W, H); }
function frost(a, t) { screen(); ctx.save(); ctx.globalAlpha = a * (0.85 + 0.15 * Math.sin(t * 2)); ctx.drawImage(FRC, 0, 0); ctx.restore(); }
// HUD
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 48 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function pill(str, y, col, a = 1, w = 520) { screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(540, y); rrect(-w / 2, -36, w, 72, 30, "#0c1420D8", { lw: 5 }); text(str, 0, 3, 34, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function hud(t) {
  if (t < T.k1 + 1.0 || t > T.s12 - 0.1) return;
  if (t < T.ist - 0.4) return;
  if (t < T.spaet + 0.4) { const u = back(clamp((t - T.ist + 0.4) / 0.25)); hudBox("EISDICKE", "4 cm", "#ff5a4a", u * pop(t, T.ist - 0.15)); pill("SICHER ERST AB 15 cm", 385, "#9fe8ff", clamp((t - T.ist - 0.3) / 0.25)); return; }
  if (t < T.s4 + 0.6) return;
  const sec = Math.floor(t - T.spaet), mm = Math.floor(sec / 60), ss = String(sec % 60).padStart(2, "0");
  if (t < T.s11 && !(t > T.s9 + 0.3 && t < T.k3)) { hudBox("IM EISWASSER", `${mm}:${ss}`, "#ffffff", back(clamp((t - T.s4 - 0.6) / 0.25)) * pop(t, Math.floor(t - T.spaet) + T.spaet) ** 0.3); pill("WASSER: 2 °C", 385, "#9fe8ff", clamp((t - T.s4 - 0.9) / 0.25), 380); }
  // 1-10-1-Regel
  if (t > T.s9 + 0.3 && t < T.k3) { const rows = [[T.r1, "1 MIN", "Atmung beruhigt sich", "#9fe8ff"], [T.r10, "10 MIN", "Muskeln versagen", "#ffd24a"], [T.r60, "1 STD", "Bewusstlos", "#ff5a4a"]];
    const u = back(clamp((t - T.s9 - 0.3) / 0.3)); screen(); ctx.save(); ctx.translate(540, 250); ctx.scale(u, u); rrect(-420, -60, 840, 400, 36, "#0c1420E0", { lw: 6 }); text("DIE 1-10-1-REGEL", 0, -8, 40, { font: "Nunito", weight: "900", fill: "#ffffff" });
    rows.forEach(([a, n, d, c], k) => { if (t < a - 0.1) return; const v = back(clamp((t - a + 0.1) / 0.22)); ctx.save(); ctx.translate(0, 85 + k * 92); ctx.scale(v, v); text(n, -250, 4, 56, { font: "Nunito", weight: "900", fill: c }); text(d, 90, 4, 40, { font: "Nunito", weight: "900", fill: "#ffffffe0" }); ctx.restore(); });
    ctx.restore(); }
  // Rettungs-Schritte
  if (t > T.s11 && t < T.k4 + 0.3) { const L = [[T.s11, "ARME FLACH AUFS EIS"], [T.beine, "BEINE STRAMPELN"], [T.roll, "RAUSROLLEN"], [T.nicht, "NICHT AUFSTEHEN"]]; screen(); ctx.save(); ctx.translate(540, 300);
    const u = back(clamp((t - T.s11) / 0.25)); ctx.scale(u, u); rrect(-360, -120, 720, 340, 34, "#0c1420E0", { lw: 6 });
    L.forEach(([a, str], k) => { const on = t > a, y = -62 + k * 74; ctx.save(); ctx.globalAlpha = on ? 1 : 0.35; rrect(-320, y - 26, 52, 52, 12, on ? "#3ad66a" : "#ffffff22", { lw: 4 }); if (on) text("✓", -294, y + 2, 40, { font: "Nunito", weight: "900", fill: "#fff" }); text(str, 40, y + 2, 40, { font: "Nunito", weight: "900", fill: on ? "#fff" : "#ffffffaa" }); ctx.restore(); }); ctx.restore(); }
}
// ===== Video 21: Szenenablauf, Kamera, Rendern =====
let BLACK = 0, WHITE = 0, ROLL = 0;
const SCN = () => [[T.k1, "hook"], [T.s1, "shore"], [T.s2, "ground"], [T.k2, "feet"], [T.s3, "stop"], [T.s4, "fall"], [T.s6, "surface"], [T.s7, "jacket"], [T.s8, "edge"], [T.s9, "slip"], [T.k3, "drone"], [T.s10, "murat"], [T.s11, "turn"], [T.k4, "out"], [1e9, "end"]];
function sceneAt(t) { const L = SCN(); for (let i = 0; i < L.length; i++) if (t < L[i][0]) return { n: L[i][1], a: i ? L[i - 1][0] : 0, b: L[i][0] }; }
function kf(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => lerp(v, B[k], u)); }
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const E = 1.65, EY = 0.12; // Augenhöhe stehend / im Wasser
const HF = () => -HR[0]; // vordere Lochkante (z)
const HB = () => HR[6]; // hintere Lochkante (z, Richtung Ufer)
const pz = (t) => lerp(5.4, 3.2, ramp(t, T.s1, T.s2)); // Spieler beim Laufen (ground)
const fz = (t) => lerp(3.0, 0.3, eio(ramp(t, T.s2, T.risse + 0.9)));
function murPos(t) { // Murat: steht vorne, rennt zum Ufer (k3), kommt mit Ast zurück (k4)
  if (t < T.k3 + 0.5) return [1.4, -4.5, "stand"];
  if (t < T.k3 + 2.6) { const u = ramp(t, T.k3 + 0.5, T.k3 + 2.6); return [lerp(1.4, 8.8, u), lerp(-4.5, -2.4, u), "run"]; }
  if (t < T.k4 - 1.6) return [9.5, -1.5, "stand"];
  if (t < T.k4 + 0.4) { const u = ramp(t, T.k4 - 1.6, T.k4 + 0.4); return [lerp(7.5, 0.35, u), lerp(4.5, HB() + 1.9, u), "run"]; }
  return [0.35, HB() + 1.9, "stand"]; }
function camFor(s, t) {
  switch (s.n) {
    case "hook": return kf([L(0, 11, 15, 22, 0, 0, 1.5, 52), L(s.b, 2.6, 3.0, 10.8, 0.4, 1.0, 1.0, 54)], t);
    case "shore": { const z = lerp(6.6, 5.7, ramp(t, s.a + 0.6, s.b)); return kf([[s.a, 0, E, 6.6, yawTo(0, 6.6, 1.4, -4.5), -0.06, 60], [T.k1 + 1.6, 0, E, 6.6, yawTo(0, 6.6, 1.4, -4.5), -0.04, 58], [s.b, 0, E, 0, 0.05, -0.32, 60]], t).map((v, k) => (k === 3 ? z : v)); }
    case "ground": { const p = pz(t), c = kf([[s.a, 0.9, 0.45, -3.6, 0, 0.8, 0, 58], [T.ist - 0.3, 0.8, 0.3, -3.3, 0, 0.7, 0, 58], [T.ist + 0.4, 0.6, 0.06, -3.0, 0, 0.45, 0, 56], [s.b, 0.55, 0.06, -2.9, 0, 0.4, 0, 56]], t); return L(t, c[1], c[2], p + c[3], 0, c[5], p - 0.1, c[7]); }
    case "feet": return [t, 0, E, fz(t), 0, -1.25 + Math.sin(t * 0.7) * 0.03, 64];
    case "stop": { const y0 = yawTo(0, 0.3, 1.4, -4.5); return kf([[s.a, 0, E, 0.3, 0.0, -1.2, 64], [s.a + 0.6, 0, E, 0.3, y0, -0.06, 58], [T.k2 + 1.4, 0, E, 0.3, y0, -0.04, 56], [s.b, 0, E, 0.3, y0 * 0.5, -0.8, 62]], t); }
    case "fall": { if (t < T.spaet + 0.12) return [t, 0, E, 0.3, 0.07, -0.85, 62]; const u = clamp((t - T.spaet - 0.12) / 0.45);
      if (u < 1) return [t, 0, E - 2.95 * u * u, 0.3 - u * 0.3, 0.07, lerp(-0.85, -0.3, u), 64]; return kf([[T.spaet + 0.57, 0, -1.3, 0, 0.07, -0.3, 66], [T.spaet + 1.0, 0, -1.45, 0.1, 0.15, 1.15, 66], [s.b, 0.05, -1.4, 0.05, 0.3, 1.3, 64]], t); }
    case "surface": { if (t < T.s4 + 0.55) return kf([[s.a, 0.05, -1.4, 0.05, 0.3, 1.3, 64], [T.s4 + 0.55, 0, EY, -0.1, 0.13, 0.05, 62]], t);
      const y0 = yawTo(0, -0.1, 1.4, -4.5), dip = t > T.kopf - 0.1 && t < T.kopf + 1.6 ? Math.sin(clamp((t - T.kopf + 0.1) / 1.7) * Math.PI) : 0;
      return [t, Math.sin(t * 0.8) * 0.05, EY + Math.sin(t * 2.4) * 0.035 - Math.min(1, dip * 1.6) * 0.5, -0.1, y0 + Math.sin(t * 0.9) * 0.3 + Math.sin(t * 2.3) * 0.06, 0.04 + Math.sin(t * 1.7) * 0.04 - dip * 0.2, 62]; }
    case "jacket": { const sink = ramp(t, T.s6 + 1.3, s.b - 0.4); return kf([[s.a, 0, EY, -0.1, 0.2, -0.1, 62], [s.a + 0.6, 0, EY, -0.15, 0.05, -0.55, 64], [s.b, 0, EY, -0.2, -0.05, -0.62, 64]], t).map((v, k) => (k === 2 ? v - sink * 0.07 + Math.sin(t * 2.2) * 0.02 : v)); }
    case "edge": { const z = -0.45 - eout(ramp(t, T.b1 + 0.15, T.b1 + 0.6)) * 0.32 - eout(ramp(t, T.b2 + 0.15, T.b2 + 0.6)) * 0.32, dn = Math.exp(-Math.max(0, t - T.b1 - 0.15) * 5) * (t > T.b1 + 0.15) + Math.exp(-Math.max(0, t - T.b2 - 0.15) * 5) * (t > T.b2 + 0.15);
      return [t, 0, EY - dn * 0.12 + Math.sin(t * 2) * 0.02, z, Math.sin(t * 0.7) * 0.05, -0.32 - dn * 0.15, 60]; }
    case "slip": return [t, 0, EY + Math.sin(t * 2.2) * 0.02, HF() - 0.05, Math.sin(t * 0.6) * 0.06, -0.42, 60];
    case "drone": return kf([L(s.a, 0.2, 9.5, -0.6, 0, 0, -1.05, 50), L(T.r1 + 0.8, -0.4, 7.5, -0.2, 0, 0, -1.05, 50), L(T.r10 - 0.2, 2.6, 4.2, 1.8, 0, 0.2, -1.6, 52), L(T.r60 + 0.2, 3.6, 2.6, -0.2, 0, 0.3, -1.9, 54), L(s.b, 3.2, 1.6, -4.0, 0, 0.4, -1.6, 54)], t);
    case "murat": { const [mx, mz] = murPos(t); return [t, 0, EY + Math.sin(t * 2.4) * 0.03, HF() - 0.05, yawTo(0, HF(), mx, mz), 0.08, 60]; }
    case "turn": { const [mx, mz] = murPos(s.a), y0 = yawTo(0, HF(), mx, mz), u = eio(ramp(t, T.dreh - 0.1, T.dreh + 1.3)), z = lerp(HF() - 0.05, HB() - 0.42, eio(ramp(t, T.dreh + 0.9, s.b)));
      return [t, Math.sin(t * 1.1) * 0.04, EY + Math.sin(t * 2.4) * 0.03, z, lerp(y0, Math.PI, u), lerp(0.05, -0.18, u), 60]; }
    case "out": { const z0 = HB() - 0.42, push = ramp(t, T.beine, T.roll) * 0.45 + ramp(t, s.a, T.beine) * 0.15, kick = t > T.beine && t < T.roll ? Math.abs(Math.sin((t - T.beine) * 6.5)) * 0.05 : 0, ru = ramp(t, T.roll + 0.1, T.roll + 1.0);
      const y = lerp(EY, 0.21, ramp(t, T.beine, T.roll)) + kick, x = -eio(ru) * 1.1, z = z0 + push + eio(ru) * 0.25; ROLL = eio(ru) * Math.PI * 2;
      return [t, x, y + Math.sin(ru * Math.PI) * 0.12, z, Math.PI + (t > T.nicht ? Math.sin((t - T.nicht) * 0.6) * 0.06 : 0), lerp(-0.25, -0.05, ru), 60]; }
    case "end": { const z1 = HB() + 0.38, [mx, mz] = murPos(t), yM = yawTo(-1.1, z1, mx, mz);
      if (t < T.s12) return kf([[s.a, -1.1, 0.21, z1, Math.PI, -0.05, 60], [s.a + 0.9, -1.1, 0.21, z1, yM, 0.42, 58], [s.b, -1.1, 0.21, z1, yM, 0.45, 56]], t);
      return kf([[T.s12, -1.1, 0.21, z1, yM, 0.45, 56], L(T.s12 + 2.4, 3.5, 6.5, 7.5, -0.4, 0, 1.0, 54), L(T.ende, 4.2, 8.5, 9.0, -0.4, 0, 0.8, 54)], t); }
  }
}
function setupCamera(t, s) {
  ROLL = 0; const [, x, y, z, yaw, pitch, fov] = camFor(s, t);
  const walk = s.n === "shore" ? ramp(t, s.a + 0.6, s.a + 1.0) : s.n === "feet" ? 1 - ramp(t, T.risse + 0.6, T.risse + 0.9) : 0, bob = walk * Math.sin(t * 9) * 0.04;
  const shk = (s.n === "fall" && t > T.spaet - 0.1 && t < T.spaet + 0.6 ? 0.035 : 0) + (s.n === "feet" && Math.abs(t - T.risse) < 0.3 ? 0.012 : 0) + (s.n === "edge" && (Math.abs(t - T.b1 - 0.2) < 0.25 || Math.abs(t - T.b2 - 0.2) < 0.25) ? 0.02 : 0);
  CAM.position.set(x + (noise(t * 30, 1)) * shk, y + bob + (noise(t * 30, 2)) * shk, z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 25, 3) * shk, -yaw, Math.sin(t * 0.45) * 0.008 + walk * Math.sin(t * 4.5) * 0.01 + ROLL); CAM.updateMatrixWorld(true);
}
// ---------- Szene pro Zeitpunkt ----------
const _col = new THREE.Color(), _v = V3(), _q2 = new THREE.Quaternion(), _e2 = new THREE.Euler();
const UNDER = () => CAM.position.y < WATER_Y - 0.03;
function lightsFor(t) {
  SC.background = null; SKY.visible = true; SC.fog = FOG; R3.toneMappingExposure = 1.0; WHOLE.material = WMAT; RAYS.forEach((r) => (r.visible = false)); SNOW.visible = true;
  SUNL.position.set(CAM.position.x + 24, 30, CAM.position.z + 14); SUNL.target.position.set(CAM.position.x, 0, CAM.position.z - 3);
  if (UNDER()) { SC.fog = UFOG; SC.background = _col.set("#062a32"); SKY.visible = false; SNOW.visible = false; WHOLE.material = WUND; RAYS.forEach((r) => (r.visible = true)); }
}
// Hand an Weltposition legen (flach, Blick-Gier der Kamera)
function handAt(h, wx, wy, wz, yaw, rx = 0, rz = 0) { h.g.visible = true; _v.set(wx, wy, wz); CAM.worldToLocal(_v); h.g.position.copy(_v); _e2.set(rx, -yaw, rz, "YXZ"); _q2.setFromEuler(_e2); h.g.quaternion.copy(CAM.quaternion).invert().multiply(_q2); }
function handCam(h, x, y, z, rx = 0.15, ry = 0, rz = 0) { h.g.visible = true; h.g.position.set(x, y, z); h.g.rotation.set(rx, ry, rz); }
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function placeP(p, x, z, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.rotation.x = 0; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
function slabAt(o, ang, y) { o.m.quaternion.setFromAxisAngle(o.ax, ang); o.m.position.set(o.mid.x, y, o.mid.z); o.m.visible = y > -3; }
function updateScene(t, s) {
  showSet("LAKE"); lightsFor(t); HANDS.visible = false; HAND.forEach((h) => (h.g.visible = false)); PLAYER.g.visible = MEBODY.g.visible = BRANCH.visible = false; puffs(t, []); bubbles(t, false); WET.visible = false;
  const cx = CAM.position.x, cz = CAM.position.z, sp = T.spaet;
  snowfall(t, CAM.position);
  // Risse + Einbruch
  const crp = t < T.s2 ? 0 : t < T.risse ? ramp(t, T.s2 + 0.8, T.s2 + 1.0) * 0.08 : t < T.k2 ? 0.08 + ramp(t, T.risse, T.risse + 1.4) * 0.32 : t < sp ? 0.4 + ramp(t, T.k2 + 0.6, sp) * 0.6 : 1;
  cracks(crp, t < sp + 0.1 ? 0 : t < T.b1 + 0.15 ? 1 : t < T.b2 + 0.15 ? 2 : 3);
  SLABS.forEach((o, i) => { const t0 = sp + 0.08 + i * 0.03, u = ramp(t, t0, t0 + 0.45); const dr = eout(ramp(t, t0 + 0.3, t0 + 1.6)) * 0.7; slabAt(o, eout(u) * (1.35 + rnd(i, 4) * 0.3), -0.05 - ramp(t, t0 + 0.3, t0 + 1.6) * 0.35); const d = Math.hypot(o.mid.x, o.mid.z) || 1; o.m.position.x += o.mid.x / d * dr; o.m.position.z += o.mid.z / d * dr; });
  RIMS.forEach((o, i) => { const t0 = (i ? T.b2 : T.b1) + 0.15, u = ramp(t, t0, t0 + 0.4); slabAt(o, eout(u) * 1.35, -ramp(t, t0 + 0.3, t0 + 2.5) * 3.2); });
  CHUNKS.forEach((m, i) => { m.visible = t > sp + 0.35; if (!m.visible) return; const a = rnd(i, 3) * 6.283 + t * 0.05 * (i % 2 ? 1 : -1), r = 0.55 + rnd(i, 4) * 0.35; let x = Math.cos(a) * r, z = Math.sin(a) * r * 0.95 - 0.1;
    if (Math.hypot(x - cx, z - cz) < 0.35) { const d = Math.hypot(x - cx, z - cz) || 1; x = cx + (x - cx) / d * 0.35; z = cz + (z - cz) / d * 0.35; } m.position.set(x, WATER_Y + 0.025 + Math.sin(t * 2 + i) * 0.01, z); m.rotation.set(Math.sin(t * 1.3 + i) * 0.08, a, Math.cos(t * 1.1 + i) * 0.08); });
  WHOLE.visible = t > sp + 0.1; if (WHOLE.visible) waves(t, cx, cz, t < sp + 2 ? 2.2 - ramp(t, sp, sp + 2) * 1.5 : 0.7 + (s.n === "out" && t < T.roll ? 0.6 : 0));
  STEPM.emissiveIntensity = t > T.da - 0.2 ? 0.9 * Math.exp(-Math.max(0, t - T.da - 0.6) * 0.9) * (0.75 + 0.25 * Math.sin(t * 8)) : 0; STEPM.opacity = 0.55 + STEPM.emissiveIntensity * 0.4;
  // Murat
  const [mx, mz, mm] = murPos(t); placeP(MUR, mx, mz, mm, t); MUR.mouth.scale.y = 1;
  if (mm === "stand") face(MUR, cx, cz); else face(MUR, mx + (mm === "run" && t > T.k4 - 2 ? -1 : 1), mz + (t > T.k4 - 2 ? 1 : 0.3));
  if (t < T.s1) { MUR.mouth.scale.y = talkM(t, T.k1, T.s1, 2.5); MUR.arms[1].rotation.x = -2.6 + Math.sin(t * 9) * 0.35; MUR.arms[1].rotation.z = 0.3; if (t > T.k1) MUR.arms[0].rotation.x = -0.6; }
  else if (t < sp) { if (t > T.k2 - 0.3) { MUR.arms.forEach((a, k) => { a.rotation.x = -1.45; a.rotation.z = (k ? 1 : -1) * 0.15; }); MUR.mouth.scale.y = talkM(t, T.k2, T.s3, 3); MUR.g.rotation.x = -0.08; } }
  else if (t < T.k3 + 0.5) { MUR.arms.forEach((a, k) => { a.rotation.x = -2.9; a.rotation.z = (k ? 1 : -1) * 0.5; }); MUR.mouth.scale.y = t < T.s4 + 2 ? 3 : 1.6; MUR.head.rotation.x = Math.sin(t * 3) * 0.08; MUR.mouth.scale.y = Math.max(MUR.mouth.scale.y, talkM(t, T.k3, T.s10, 3));
    if (t > sp + 0.5 && t < T.k3) { MUR.g.rotation.x = 0.0; } }
  else if (t < T.k4 - 1.6) { MUR.mouth.scale.y = talkM(t, T.k3, T.s10, 3); }
  if (t > T.k3 + 2.4) { BRANCH.visible = true; MUR.arms[1].rotation.x = mm === "run" ? -1.0 : -0.9; MUR.arms[1].updateMatrixWorld(true); _v.set(0, -0.5, 0); MUR.arms[1].localToWorld(_v); BRANCH.position.copy(_v); BRANCH.rotation.set(0.9, MUR.g.rotation.y, 0); }
  if (t > T.k4 + 0.4) { MUR.mouth.scale.y = talkM(t, T.k4, T.s12, 2.5); if (t > T.nie) { MUR.g.position.y = Math.abs(Math.sin(t * 5)) * 0.08; MUR.arms[0].rotation.x = -2.8; MUR.arms[0].rotation.z = -0.4; } }
  // Spieler (Außensicht)
  if (s.n === "hook") { placeP(PLAYER, 0, 6.4, "stand", t); PLAYER.g.rotation.y = Math.PI; }
  if (s.n === "ground") { placeP(PLAYER, 0, pz(t), "walk", t); PLAYER.g.rotation.y = Math.PI; PLAYER.head.rotation.x = 0.3; }
  if (s.n === "drone") { placeP(PLAYER, 0, HF() - 0.05, "stand", t); PLAYER.g.position.y = -1.18 + Math.sin(t * 2.4) * 0.03; PLAYER.g.rotation.y = Math.PI + Math.sin(t * 0.5) * 0.2; PLAYER.arms.forEach((a, k) => { a.rotation.x = -1.35 + Math.sin(t * 3 + k * 2) * 0.12; a.rotation.z = (k ? 1 : -1) * 0.25; }); PLAYER.head.rotation.x = -0.2; }
  if (s.n === "end" && t > T.s12) { const z1 = HB() + 0.38; PLAYER.g.visible = true; posePerson(PLAYER, t, "stand"); PLAYER.g.position.set(-1.1, 0.15, z1 - 0.8); PLAYER.g.rotation.set(-Math.PI / 2, 0, 0); PLAYER.arms[0].rotation.z = -0.5; PLAYER.arms[1].rotation.z = 0.5; }
  // eigener Körper beim Runterschauen
  if (s.n === "feet" || s.n === "stop" || (s.n === "fall" && t < sp + 0.12)) { MEBODY.g.visible = true; posePerson(MEBODY, t, s.n === "feet" && t < T.risse + 0.9 ? "walk" : "stand"); MEBODY.g.position.set(cx, 0, cz + 0.24); MEBODY.g.rotation.y = Math.PI; MEBODY.arms.forEach((a) => (a.rotation.x = 0)); if (s.n === "stop" && t > T.k2 + 1.4) MEBODY.arms.forEach((a, k) => { a.rotation.z = (k ? 1 : -1) * 0.6; }); }
  // Hände (Ich-Perspektive)
  const wetU = t < T.s6 ? 0 : ramp(t, T.s6 + 0.3, T.s6 + 2.0); SLEEVE.color.set(MEOPT.top).lerp(_col.set("#7a3410"), wetU); MAT(MEOPT.top).color.set(MEOPT.top).lerp(_col.set("#7a3410"), wetU);
  if (s.n === "jacket" || s.n === "surface" && t > T.s4 + 0.55) { MEBODY.g.visible = true; posePerson(MEBODY, t, "stand"); MEBODY.g.position.set(cx, CAM.position.y - 1.62 - (s.n === "jacket" ? ramp(t, T.s6 + 1.3, s.b) * 0.08 : 0), cz + 0.12); MEBODY.g.rotation.set(0.15, Math.PI, 0); MEBODY.legs.forEach((l, k) => (l.rotation.x = Math.sin(t * 3 + k * 3) * 0.4)); MEBODY.arms.forEach((a, k) => { a.rotation.x = -0.7 + Math.sin(t * 3 + k) * 0.2; a.rotation.z = (k ? 1 : -1) * 0.5; }); }
  const yaw = -CAM.rotation.y;
  if (s.n === "surface" && t > T.s4 + 0.55) { HANDS.visible = true; HAND.forEach((h, k) => { const ph = Math.sin(t * 5 + k * 2); handCam(h, (k ? 1 : -1) * (0.1 + ph * 0.015), -0.2 + ph * 0.03, -0.62, 0.4, (k ? -1 : 1) * 0.3, (k ? 1 : -1) * 0.4); }); }
  if (s.n === "jacket") { HANDS.visible = true; HAND.forEach((h, k) => { const ph = Math.sin(t * 2 + k * 2); handAt(h, cx + (k ? 0.16 : -0.16), WATER_Y + 0.005 + ph * 0.012, cz - 0.5, yaw, 0.1, (k ? 1 : -1) * 0.3); }); }
  if (s.n === "edge") { HANDS.visible = true; const r1 = t < T.b1 + 0.15, reach = r1 ? ramp(t, s.a + 0.1, s.a + 0.6) : ramp(t, T.g2, T.g2 + 0.45), drop = r1 ? 0 : t < T.g2 ? 1 : 0;
    const zE = r1 ? HF() - 0.12 : HF() - 0.5, falling = (t > T.b1 + 0.15 && t < T.g2) || t > T.b2 + 0.15;
    HAND.forEach((h, k) => { const x = cx + (k ? 0.16 : -0.16), zr = lerp(cz - 0.3, zE, eout(reach)), yr = falling ? WATER_Y - 0.08 : lerp(WATER_Y - 0.05, 0.02, eout(reach)); handAt(h, x, yr, falling ? cz - 0.35 : zr, yaw, falling ? 0.4 : -0.05, 0); }); }
  if (s.n === "slip") { HANDS.visible = true; WET.visible = true; WET.position.z = HF() - 0.75 - 0.3; HAND.forEach((h, k) => { const ph = ((t - s.a + k * 0.15) % 1.3) / 1.3, u = ph < 0.25 ? eout(ph / 0.25) : 1 - eio((ph - 0.25) / 0.75);
      handAt(h, cx + (k ? 0.15 : -0.15), 0.015 + (ph < 0.25 ? Math.sin(ph / 0.25 * Math.PI) * 0.05 : 0), lerp(HF() - 0.8 + 0.05, HF() - 0.8 - 0.4, u), yaw, -0.05, (k ? 1 : -1) * 0.1); }); }
  if (s.n === "murat" || (s.n === "turn" && t < T.dreh + 0.6)) { HANDS.visible = true; HAND.forEach((h, k) => handAt(h, cx + (k ? 0.15 : -0.15) * Math.cos(yaw) , 0.015, cz - 0.3 * Math.cos(yaw), yaw, -0.05, 0)); }
  if (s.n === "out" && t < T.roll + 0.1) { HANDS.visible = t > T.s11 + 0.25; const reach = eout(ramp(t, T.s11 + 0.25, T.s11 + 0.9)); HAND.forEach((h, k) => { const sw = t > T.beine ? Math.sin((t - T.beine) * 6.5 + k * Math.PI) * 0.02 : 0;
      handAt(h, cx + (k ? -0.19 : 0.19), lerp(WATER_Y - 0.05, 0.02, reach), cz + lerp(0.25, 0.42, reach) + sw, yaw, -0.08, 0); }); }
  // Atem + Blasen
  if (!UNDER()) { if (s.n === "surface" || s.n === "jacket" || s.n === "edge" || s.n === "slip" || s.n === "murat" || s.n === "turn") { const P = []; const st = t > T.luft - 0.2 && t < T.s5 + 0.6 ? 0.45 : 1.1; for (let x = T.s4 + 0.6; x < t + 0.01; x += st) if (t - x < 1.1) P.push(x); puffs(t, P); }
    if (s.n === "shore" || s.n === "feet" || s.n === "stop") puffs(t, [Math.floor(t / 1.6) * 1.6, Math.floor(t / 1.6) * 1.6 - 1.6]); }
  else bubbles(t, true, s.n === "fall" ? 1 - ramp(t, sp + 0.6, sp + 1.3) * 0.7 : t < T.kopf + 0.4 ? 0.8 : 0.3);
}
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0;
  const s = sceneAt(t); setupCamera(t, s); updateScene(t, s); CAM.updateMatrixWorld(true);
  const src = render3D(); const under = UNDER();
  composite(src, { tint: under ? "rgba(30,150,160,0.4)" : "rgba(150,195,235,0.2)", vig: under ? 0.65 : 0.32, soft: under ? 0.55 : 0, blur: under ? 7 : 9, mid0: s.n === "drone" || s.n === "hook" ? 0.3 : 0.26, mid1: 0.78 });
  screen();
  const cold = clamp((t > T.s4 && t < T.k4 ? 1 : 0) * (0.5 + ramp(t, T.s4, T.k3) * 0.5)) * (s.n === "drone" ? 0 : 1); if (cold > 0 && !under) frost(cold, t);
  for (const c of [[T.s1, 0.25], [T.s2, 0.2], [T.s9, 0.3], [T.k3, 0.25], [T.k4, 0.25]]) if (t > c[0] - c[1] && t < c[0] + c[1]) BLACK = Math.max(BLACK, 1 - Math.abs(t - c[0]) / c[1]);
  if (t > T.spaet + 0.5 && t < T.spaet + 0.85) WHITE = 0.7 * (1 - (t - T.spaet - 0.5) / 0.35);
  if (t > T.s4 + 0.5 && t < T.s4 + 0.75) WHITE = Math.max(WHITE, 0.45 * (1 - (t - T.s4 - 0.5) / 0.25));
  if (t > T.s12 + 0.2) BLACK = Math.max(BLACK, 0.5 * ramp(t, T.s12 + 0.2, T.s12 + 0.8));
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
