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
// ===== Video 22b: Low-Poly-3D (Three.js) – 1 Milliarde Kopfgeld: durchgehende Verfolgungsjagd durch Berlin =====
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
// ---------- Hilfen ----------
const ENV = SC.environment;
const ME_OPT = { top: "#2f5fd0", pants: "#24242c", hair: "#5a3a22", skin: "#e3b08a", boots: "#f4f4f4" };
const MUROPT = { top: "#f4f2ee", pants: "#2a3a5a", hair: "#1d1410", skin: "#b07a52", beard: true, boots: "#1a1a1a" };
const HUNTC = ["#3a3a40", "#5a3a2a", "#2a3a2a", "#4a2a2a", "#1d1d24", "#6a5a3a", "#2a3a5a", "#8a2a2a"];
function withPhone(p, k = 1, glow = "#bfe6ff") { const ph = BOX(0.06, 0.11, 0.015, MAT("#141418"), 0, -0.6, 0.06, p.arms[k]); const sc = BOX(0.05, 0.095, 0.004, MAT(glow, { emissive: glow, emissiveIntensity: 1.3 }), 0, 0, 0.009, ph); p.phone = ph; p.phoneScr = sc; return p; }
// Gesucht-Plakat (Canvas): dein Gesicht + Summe
function wantedDraw(c, w, h, amount = "1.000.000.000 €", flash = 0) {
  c.fillStyle = flash ? "#3a0608" : "#14060a"; c.fillRect(0, 0, w, h); const s = w / 512;
  c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 92 * s); c.fillStyle = "#fff"; c.font = `900 ${70 * s}px Nunito`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GESUCHT", w / 2, 50 * s);
  // Gesicht
  c.save(); c.translate(w / 2, h * 0.46); const f = 150 * s; c.fillStyle = "#e3b08a"; c.fillRect(-f, -f, 2 * f, 2 * f); c.fillStyle = "#5a3a22"; c.fillRect(-f * 1.04, -f * 1.08, 2.08 * f, f * 0.55); c.fillRect(-f * 1.04, -f * 0.6, f * 0.22, f * 0.6);
  for (const ex of [-0.45, 0.45]) { c.fillStyle = "#fff"; c.fillRect(ex * f - f * 0.25, -f * 0.12, f * 0.5, f * 0.45); c.fillStyle = "#1a1414"; c.fillRect(ex * f - f * 0.12, -f * 0.02, f * 0.24, f * 0.3); c.fillStyle = "#5a3a22"; c.fillRect(ex * f - f * 0.3, -f * 0.32, f * 0.6, f * 0.12); }
  c.fillStyle = "#6a2a2a"; c.fillRect(-f * 0.3, f * 0.55, f * 0.6, f * 0.12); c.restore();
  c.fillStyle = "#ffd21a"; c.font = `900 ${58 * s}px Nunito`; c.fillText(amount, w / 2, h - 105 * s); c.fillStyle = "#ffffffd0"; c.font = `900 ${34 * s}px Nunito`; c.fillText("TOT ODER LEBENDIG", w / 2, h - 50 * s);
  c.strokeStyle = flash ? "#ff3a3a" : "#e3262b"; c.lineWidth = 14 * s; c.strokeRect(7 * s, 7 * s, w - 14 * s, h - 14 * s); }
function adDraw(c, w, h, i) { const A = [["SALE", "-70%", "#ff3a8a", "#2a0a3a"], ["KINO", "HEUTE 20 UHR", "#3ad6ff", "#0a1a3a"], ["BURGER", "2 FÜR 1", "#ffd21a", "#3a1a0a"]][i % 3]; const s = w / 512;
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, A[3]); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = A[2]; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${120 * s}px Nunito`; c.fillText(A[0], w / 2, h * 0.42); c.fillStyle = "#fff"; c.font = `900 ${50 * s}px Nunito`; c.fillText(A[1], w / 2, h * 0.62); }
const SCREENS = [];
function screenAt(par, w, h, x, y, z, ry, i) { const tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => adDraw(c, cw, ch, i)); const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; par.add(g); BOX(w + 0.6, h + 0.6, 0.4, MAT("#16161c"), 0, 0, -0.25, g); const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); g.add(pl);
  const L = new THREE.PointLight("#ffffff", 0, 30, 1.6); L.position.set(0, 0, 4); g.add(L); const S = { tex, i, state: -1, L, g }; SCREENS.push(S); return S; }
function noiseDraw(c, w, h, t) { const im = c.createImageData(w / 8, h / 8); for (let k = 0; k < im.data.length; k += 4) { const v = rnd(k + Math.floor(t * 30) * 7919, 3) * 255; im.data[k] = v; im.data[k + 1] = v * (rnd(k, 5) < 0.1 ? 0.3 : 1); im.data[k + 2] = v; im.data[k + 3] = 255; } const tmp = document.createElement("canvas"); tmp.width = w / 8; tmp.height = h / 8; tmp.getContext("2d").putImageData(im, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(tmp, 0, 0, w, h); c.fillStyle = "#ff2a2a"; c.fillRect(0, h * ((t * 3) % 1), w, h * 0.06); }
function setScreens(mode, flash, t = 0, list = SCREENS) { for (const S of list) { const st = mode === 3 ? 100 + Math.floor(t * 15) : mode * 2 + (flash ? 1 : 0); if (S.state === st) continue; S.state = st; redraw(S.tex, (c, w, h) => (mode === 3 ? noiseDraw(c, w, h, t + S.i) : mode === 0 ? adDraw(c, w, h, S.i) : wantedDraw(c, w, h, mode === 2 ? "2.000.000.000 €" : "1.000.000.000 €", flash))); if (S.L) S.L.color.set(mode ? "#ff4a3a" : ["#ff3a8a", "#3ad6ff", "#ffd21a"][S.i % 3]); } }
// Fassaden-Textur
function facadeTex(base, lit) { return ctex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) { const on = rnd(x * 7 + y, 9) < lit; c.fillStyle = on ? (rnd(x + y, 3) < 0.6 ? "#ffcf7a" : "#ffe9c0") : "#2a3040"; c.fillRect(x, y, 24, 22); c.fillStyle = "#00000030"; c.fillRect(x, y + 22, 24, 3); } }); }
const FAC = ["#b8846a", "#8a9ab0", "#c8b89a", "#9a6a5a", "#7a8a7a", "#a89aba", "#c8a07a"].map((b) => { const t = facadeTex(b, 0.55); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
function bldg(par, x, z, w, d, h, k, ry = 0) { const t = FAC[k % FAC.length].clone(); t.needsUpdate = true; t.repeat.set(w / 8, h / 16); const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: 0.22, roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, h / 2, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; par.add(b); BOX(w + 0.4, 0.5, d + 0.4, MAT("#4a4a52"), x, h + 0.25, z, par); return b; }
function lampPost(par, x, z, side) { BOX(0.12, 5, 0.12, MAT("#2a2a30"), x, 2.5, z, par); BOX(1.0, 0.1, 0.1, MAT("#2a2a30"), x - side * 0.5, 5, z, par); const b = BOX(0.4, 0.12, 0.25, EMI("#ffe0a0", 2), x - side * 0.95, 4.92, z, par); const l = new THREE.PointLight("#ffcf8a", 6, 14, 1.8); l.position.set(x - side * 0.95, 4.6, z); par.add(l); return l; }
function car(par, x, z, col, ry = 0, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); par.add(g); BOX(1.8, 0.7, 4.2, MAT(col, { roughness: 0.4, metalness: 0.3 }), 0, 0.55, 0, g); BOX(1.6, 0.6, 2.2, MAT("#1a2230", { roughness: 0.1, metalness: 0.5 }), 0, 1.15, -0.2, g);
  for (const [wx, wz] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]]) BOX(0.25, 0.6, 0.6, MAT("#111"), wx, 0.3, wz, g); BOX(1.5, 0.15, 0.05, EMI("#fff4d0", 2), 0, 0.65, -2.11, g); BOX(1.5, 0.12, 0.05, EMI("#ff2a2a", 1.5), 0, 0.7, 2.11, g); return g; }
const pineGeo = new THREE.ConeGeometry(1, 1, 7);
function pines(par, list, col = "#1f4a38", snow = null) { const n = list.length, trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 1, 6), MAT("#4a3424"), n), tiers = new THREE.InstancedMesh(pineGeo, MAT(col), n * 3), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  list.forEach(([x, z, h, s], i) => { m.compose(V3(x, h * 0.12, z), q, V3(1, h * 0.24, 1)); trunk.setMatrixAt(i, m); for (let j = 0; j < 3; j++) { const w = h * (0.32 - j * 0.08), y = h * (0.22 + j * 0.24), th = h * 0.38; q.setFromAxisAngle(V3(0, 1, 0), s * 6 + j); m.compose(V3(x, y + th / 2, z), q, V3(w, th, w)); tiers.setMatrixAt(i * 3 + j, m); } });
  for (const im of [trunk, tiers]) { im.castShadow = true; im.receiveShadow = true; par.add(im); } return { trunk, tiers }; }
// ==================== Welt: Platz → Trichter → Gasse → Dach 1 → Lücke → Dach 2 → Hochbahn (eine durchgehende Strecke) ====================
const CITY = new THREE.Group(); SC.add(CITY);
const R1H = 10, R2H = 8.5, TRH = 7.5, TZ = -122.2; // Dachhöhen, Zugdach, Gleismitte
const GRAVEL = (() => { const t = ctex(256, 256, (c, w, h) => { c.fillStyle = "#77716a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#8a847a", "#66605a", "#9a9488", "#55504a"][i % 4]; c.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 2 + rnd(i, 3) * 3, 2 + rnd(i, 4) * 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); })();
const ROOFM = MAT("#4e4a52");
function facade2(base, seed) { const win = (c, x, y, emiOnly) => { const on = rnd(x * 7 + y + seed, 9) < 0.5, warm = rnd(x + y + seed, 3) < 0.6; if (emiOnly) { if (on) { c.fillStyle = warm ? "#ffae5a" : "#ffd8a0"; c.fillRect(x, y, 24, 22); } return; } c.fillStyle = on ? (warm ? "#ffc070" : "#ffe2b0") : "#1c1e26"; c.fillRect(x, y, 24, 22); c.fillStyle = "#0000004a"; c.fillRect(x - 2, y + 22, 28, 4); c.fillStyle = "#ffffff1c"; c.fillRect(x - 2, y - 3, 28, 3); };
  const map = ctex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = rnd(i + seed, 1) < 0.5 ? "#00000016" : "#ffffff0d"; c.fillRect(rnd(i + seed, 2) * w, rnd(i + seed, 3) * h, 10, 4); } for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y, false); });
  const emi = ctex(256, 512, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y, true); });
  for (const t of [map, emi]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map, emi }; }
const FAC2 = ["#8a4e3c", "#a0664a", "#6e4a3e", "#94704f", "#7a5a52", "#5e4a4a", "#b07a56", "#86563e"].map((b, i) => facade2(b, i * 131));
function facMat(k, r1, r2) { const F = FAC2[k % FAC2.length], m = F.map.clone(), e = F.emi.clone(); m.needsUpdate = e.needsUpdate = true; m.repeat.set(r1, r2); e.repeat.set(r1, r2); return new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.85, roughness: 0.85 }); }
// Block: x0<x1, z0>z1 (z0 = Vorderseite Richtung Platz)
function blk(x0, x1, z0, z1, h, k, top = ROOFM, par = CITY) { const w = x1 - x0, d = z0 - z1; const mw = facMat(k, w / 8, h / 16), md = facMat(k + 3, d / 8, h / 16);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, top, top, mw, mw]); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; par.add(b); return b; }
const cornice = (x0, x1, z0, z1, h) => BOX(x1 - x0 + 0.5, 0.5, z0 - z1 + 0.5, MAT("#3e3a42"), (x0 + x1) / 2, h + 0.25, (z0 + z1) / 2, CITY);
function bld(x0, x1, z0, z1, h, k) { blk(x0, x1, z0, z1, h, k); cornice(x0, x1, z0, z1, h); }
function parapet(x0, x1, z0, z1, h, hh = 0.8) { const m = MAT("#6a5e5a"); BOX(x1 - x0, hh, 0.3, m, (x0 + x1) / 2, h + hh / 2, z0 - 0.15, CITY); BOX(x1 - x0, hh, 0.3, m, (x0 + x1) / 2, h + hh / 2, z1 + 0.15, CITY); BOX(0.3, hh, z0 - z1, m, x0 + 0.15, h + hh / 2, (z0 + z1) / 2, CITY); BOX(0.3, hh, z0 - z1, m, x1 - 0.15, h + hh / 2, (z0 + z1) / 2, CITY); }
// ---------- Boden ----------
{ const asph = ctex(512, 512, (c, w, h) => { c.fillStyle = "#3a3840"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#46444c" : "#2e2c34"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } }); asph.wrapS = asph.wrapT = THREE.RepeatWrapping; asph.repeat.set(120, 120);
  PLANE(1600, 1600, new THREE.MeshStandardMaterial({ map: asph, roughness: 0.4, metalness: 0.1 }), CITY, 200, 0, -150, 0, -Math.PI / 2);
  const pave = ctex(256, 256, (c, w, h) => { c.fillStyle = "#9a8676"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = rnd(x + y * 9, 5) < 0.5 ? "#a8927f" : "#8e7a6c"; c.fillRect(x + 1, y + 1, 30, 30); } }); pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(22, 32);
  PLANE(44, 64, new THREE.MeshStandardMaterial({ map: pave, roughness: 0.5, metalness: 0.05 }), CITY, 0, 0.01, -2, 0, -Math.PI / 2);
  // Pfützen (Spiegelungen)
  for (const [x, z, s] of [[3, -6, 2.2], [-5, -14, 3], [-1.5, -24, 2.5], [6, 6, 2.8], [0.5, -52, 1.6], [-0.6, -63, 1.4]]) PLANE(s, s * 0.6, MAT("#1a1a22", { roughness: 0.05, metalness: 0.9 }), CITY, x, 0.02, z, 0, -Math.PI / 2); }
// ---------- Platz: Gebäude ringsum ----------
for (const sx of [-1, 1]) { let z = 34, k = sx > 0 ? 2 : 0; while (z > -30) { const d = Math.min(z + 30, 12 + rnd(k, 3) * 8), h = 34 + rnd(k, 4) * 26; bld(sx > 0 ? 22 : -42, sx > 0 ? 42 : -22, z, z - d, h, k); z -= d; k++; } }
bld(-42, 42, 50, 34, 46, 4);
// Trichter (z -30 … -44) und Straßenblöcke bis zur Gasse
bld(-36, -8, -30, -70, 34, 1); bld(8, 36, -30, -70, 40, 5);
bld(-8, -2.5, -44, -70, 20, 2); bld(2.5, 8, -44, -70, 18, 6);
// Dach 1 (Kletterhaus) + Nachbarn
blk(-15, 15, -70, -96, R1H, 3, GRAVEL); parapet(-15, 15, -70, -96, R1H, 0.75);
bld(-40, -15, -70, -96, 22, 0); bld(15, 40, -70, -96, 26, 4);
// Dach 2 + Nachbarn
blk(-15, 15, -102, -118, R2H, 6, GRAVEL); parapet(-15, 15, -102, -118, R2H, 0.6);
bld(-40, -15, -102, -118, 14, 2); bld(15, 40, -102, -118, 12, 5);
// Häuser entlang der Hochbahn (Nord- und Südseite) + Straße zwischen den Dächern
{ let x = 40, k = 7; while (x < 560) { const w = 16 + rnd(k, 1) * 16, h = 9 + rnd(k, 2) * 16; bld(x, x + w - 0.5, -100, -118, h, k); x += w; k++; } x = -300; while (x < -40) { const w = 16 + rnd(k, 1) * 16; bld(x, x + w - 0.5, -100, -118, 10 + rnd(k, 2) * 14, k); x += w; k++; } }
{ let x = -300, k = 30; while (x < 560) { const w = 18 + rnd(k, 1) * 18, h = Math.abs(x) < 20 ? 40 : x > 45 && x < 100 ? 26 + rnd(k, 2) * 8 : 12 + rnd(k, 2) * 22; if (x < -12 && x + w > -12) { bld(x, -12.5, -129.5, -150, 16 + rnd(k, 2) * 10, k); bld(-12, 12, -129.5, -150, 40, k + 1); x = 12.5; k += 2; continue; } bld(x, x + w - 0.5, -129.5, -150, h, k); x += w; k++; } }
for (const sx of [-1, 1]) for (let z = 30; z > -40; z -= 16) bld(Math.min(sx * 60, sx * 90), Math.max(sx * 60, sx * 90), z, z - 15, 30 + rnd(z + sx * 9, 2) * 30, Math.abs(z) + (sx > 0 ? 3 : 0));
// Fernsehturm (in Fahrtrichtung der S-Bahn)
{ const ft = new THREE.Group(); ft.position.set(330, 0, -230); CITY.add(ft); const cm = MAT("#d8d4cc", { flatShading: false }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(4, 7, 210, 16), cm); sh.position.y = 105; ft.add(sh);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), MAT("#b8bcc8", { metalness: 0.6, roughness: 0.3, flatShading: false })); ball.position.y = 215; ft.add(ball);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2, 80, 8), MAT("#e8e4dc")); ant.position.y = 270; ft.add(ant); for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.SphereGeometry(1.6, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3030", fog: false })); r.position.set(0, 240 + k * 18, 2); ft.add(r); } }
// ---------- Riesige Bildschirme ----------
function scr(w, h, x, y, z, ry, i, light = 0) { const tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => adDraw(c, cw, ch, i)); const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; CITY.add(g); BOX(w + 0.7, h + 0.7, 0.4, MAT("#121218"), 0, 0, -0.22, g); g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)); for (let k = 0; k < 4; k++) BOX(0.25, 0.25, 0.25, EMI("#ff3a3a", 2), -w / 2 + k * w / 3, -h / 2 - 0.6, 0.1, g);
  const L = light ? new THREE.PointLight("#ffffff", 0, light, 1.4) : null; if (L) { L.position.set(0, 0, 5); g.add(L); } const S = { tex, i, state: -1, L, g, w, h }; SCREENS.push(S); return S; }
for (const [sx, list] of [[-1, [[16, 9, 14, 12, 40], [10, 16, 31, -10, 0], [12, 7, 9, -20, 0], [9, 6, 24, 22, 0], [14, 8, 45, 4, 0]]], [1, [[18, 10, 16, 2, 40], [10, 7, 10, -20, 0], [12, 15, 34, 18, 0], [9, 6, 9, 22, 0], [14, 8, 44, -16, 0]]]]) list.forEach(([w, h, y, z, li], k) => scr(w, h, sx * 21.7, y, z, -sx * Math.PI / 2, k + (sx > 0 ? 1 : 0), li));
scr(8, 5, -7.7, 10, -37, Math.PI / 2, 2); scr(8, 5, 7.7, 13, -36, -Math.PI / 2, 0); scr(12, 7, -7.7, 24, -52, Math.PI / 2, 1); scr(12, 7, 7.7, 22, -50, -Math.PI / 2, 2);
const MAINS = scr(22, 13, 0, 27, -129.2, 0, 1, 0);
const VERD = scr(14, 8, 74, 13, -129.2, 0, 0, 0); // Bildschirm an der Bahnstrecke (Verdopplung)
// Laufband (Ticker) an der linken Fassade
const TICK = [0, 1].map((k) => { const t = ctex(2048, 64, (c, w, h) => { c.fillStyle = k ? "#2a0406" : "#06121e"; c.fillRect(0, 0, w, h); c.fillStyle = k ? "#ff4a3a" : "#7ad8ff"; c.font = "900 44px Nunito"; c.textBaseline = "middle"; const s = k ? "+++ EILMELDUNG +++ 1.000.000.000 € KOPFGELD +++ TOT ODER LEBENDIG " : "+++ BERLIN 18:42 · 14°C +++ S-BAHN: ALLE LINIEN PÜNKTLICH +++ HEUTE: KINO-NACHT "; let x = 0; while (x < w) { c.fillText(s, x, h / 2 + 2); x += c.measureText(s).width; } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(2.2, 1); return t; });
const TICKM = new THREE.MeshBasicMaterial({ map: TICK[0], toneMapped: false }); { const p = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.5), TICKM); p.position.set(-21.6, 6.2, 2); p.rotation.y = Math.PI / 2; CITY.add(p); const p2 = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.5), TICKM); p2.position.set(21.6, 6.8, 2); p2.rotation.y = -Math.PI / 2; CITY.add(p2); }
// ---------- Platz-Möbel ----------
for (const [x, z] of [[-12, 18], [12, 18], [-12, -8], [12, -8], [-12, -26], [12, -26], [-6, -42], [6, -42]]) { BOX(0.14, 5.5, 0.14, MAT("#26262c"), x, 2.75, z, CITY); BOX(0.6, 0.25, 0.6, EMI("#ffe0a0", 2.2), x, 5.5, z, CITY); }
function kiosk(x, z, ry, label, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; CITY.add(g); BOX(4, 2.6, 2.6, MAT("#e8e0d0"), 0, 1.3, 0, g); BOX(4.4, 0.25, 3.2, MAT(col), 0, 2.75, 0.2, g); BOX(3.4, 0.9, 0.05, EMI("#ffe9c0", 0.8), 0, 1.6, 1.31, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }); BOX(4, 0.9, 0.08, new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 3.3, 1.2, g); }
kiosk(-15, 12, Math.PI / 2, "CURRYWURST", "#d33a2a"); kiosk(15, -14, -Math.PI / 2, "SPÄTI", "#2a6ad3");
for (const [x, z] of [[-17, -2], [17, 8], [-17, 24]]) { BOX(2.2, 0.45, 0.6, MAT("#6a4a32"), x, 0.45, z, CITY); BOX(0.1, 0.45, 0.5, MAT("#2a2a30"), x - 1, 0.22, z, CITY); BOX(0.1, 0.45, 0.5, MAT("#2a2a30"), x + 1, 0.22, z, CITY); }
// Autos: Taxis am Rand, Querauto zum Drüberspringen, Polizei
const TAXI = "#efe6c8";
for (const [x, z, r] of [[-19, 28, 0], [19, -27, Math.PI], [-19, 4, 0.1], [18.5, 14, Math.PI], [-12.5, -36, 0.5]]) car(CITY, x, z, TAXI, r);
const VCAR = car(CITY, 1.7, -35.2, "#c0392b", Math.PI / 2); // Motorhaube bei x≈0
const PBL = [MAT("#3a6aff", { emissive: "#3a6aff", emissiveIntensity: 3 }), MAT("#3a6aff", { emissive: "#3a6aff", emissiveIntensity: 3 })];
function police(x, z, ry) { const g = car(CITY, x, z, "#f2f4f6", ry); BOX(1.82, 0.18, 4.22, MAT("#2a4aa8"), 0, 0.62, 0, g); BOX(0.55, 0.16, 0.3, PBL[0], -0.3, 1.52, -0.2, g); BOX(0.55, 0.16, 0.3, PBL[1], 0.3, 1.52, -0.2, g); return g; }
police(5.5, -40.5, 0.5); police(-5.8, -99, Math.PI / 2); police(7.2, -98.6, -Math.PI / 2 + 0.2); police(-24, -99.5, Math.PI / 2);
const PL1 = new THREE.PointLight("#3a6aff", 0, 18, 1.6); PL1.position.set(5.5, 2.5, -40.5); CITY.add(PL1); const PL2 = new THREE.PointLight("#3a6aff", 0, 22, 1.5); PL2.position.set(0, 3, -99); CITY.add(PL2);
// ---------- Gasse ----------
{ const dm = MAT("#2f6a3e", { roughness: 0.5 }); for (const [x, z] of [[-1.9, -52], [1.95, -59.5]]) { BOX(1.0, 1.3, 2.0, dm, x, 0.65, z, CITY); BOX(1.06, 0.12, 2.06, MAT("#24502e"), x, 1.36, z, CITY); }
  for (const [x, z, s] of [[2.1, -48, 0.7], [-2.1, -61, 0.8], [-2.0, -62.2, 0.6], [2.0, -66, 0.7]]) BOX(s, s, s, MAT("#8a6a42"), x, s / 2, z, CITY);
  for (const [x, z] of [[-2.2, -55], [2.2, -63], [-2.1, -66.5]]) BOX(0.6, 0.5, 0.6, MAT("#141418", { roughness: 0.3 }), x, 0.25, z, CITY);
  const gr = (seed) => ctex(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const cols = ["#ff3a8a", "#3ad6ff", "#ffd21a", "#5dff8a", "#ff8a3a", "#b07aff"]; for (let k = 0; k < 7; k++) { c.fillStyle = cols[(seed + k) % 6]; c.font = `900 ${60 + rnd(seed + k, 1) * 70}px Nunito`; c.save(); c.translate(rnd(seed + k, 2) * w * 0.8, 60 + rnd(seed + k, 3) * h * 0.7); c.rotate((rnd(seed + k, 4) - 0.5) * 0.5); c.fillText(["BLN", "KIEZ", "030", "YO", "LOVE", "RAW", "SPREE"][(seed + k) % 7], 0, 0); c.restore(); } });
  for (const [x, z, ry, sd] of [[-2.48, -54, Math.PI / 2, 1], [2.48, -50, -Math.PI / 2, 2], [-2.48, -64, Math.PI / 2, 3], [2.48, -62, -Math.PI / 2, 4]]) { const p = PLANE(6, 3, new THREE.MeshStandardMaterial({ map: gr(sd), transparent: true, roughness: 0.7 }), CITY, x, 1.6, z, ry); p.renderOrder = 1; }
  const neon = ctex(256, 96, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.fillStyle = "#ff3a8a"; c.font = "900 70px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BAR", w / 2, h / 2 + 4); }); BOX(2.0, 0.75, 0.1, new THREE.MeshBasicMaterial({ map: neon, toneMapped: false }), -2.4, 3.6, -57, CITY).rotation.y = Math.PI / 2;
  const al = new THREE.PointLight("#ff6aa8", 5, 9, 1.6); al.position.set(-1.6, 3.4, -57); CITY.add(al);
  BOX(0.5, 0.18, 0.5, EMI("#ffe0a0", 2.5), 0, 4.2, -68.8, CITY); const al2 = new THREE.PointLight("#ffd8a0", 7, 12, 1.5); al2.position.set(0, 3.8, -68); CITY.add(al2);
  // CCTV-Kamera über dem Eingang
  BOX(0.06, 1.2, 0.06, MAT("#2a2a30"), 0, 8.6, -44.4, CITY); BOX(0.3, 0.22, 0.5, MAT("#e8e8ec"), 0, 8.0, -44.6, CITY); }
// Feuerleiter am Dach-1-Haus (Stirnwand z = -70)
const LAD = { x: 1.3, z: -69.86 };
{ const lm = MAT("#2a2a2e", { metalness: 0.6, roughness: 0.4 }); for (const sx of [-1, 1]) BOX(0.06, R1H + 1.4, 0.06, lm, LAD.x + sx * 0.26, (R1H + 1.4) / 2, LAD.z, CITY); for (let y = 0.3; y < R1H + 1.2; y += 0.32) BOX(0.52, 0.04, 0.05, lm, LAD.x, y, LAD.z, CITY); for (let y = 2.4; y < R1H; y += 0.9) BOX(0.06, 0.06, 0.4, lm, LAD.x - 0.26, y, LAD.z + 0.2, CITY); }
// Dach 1: Aufbauten + Tür
const DOOR = new THREE.Group(); DOOR.position.set(-4.6, R1H, -82.78); CITY.add(DOOR);
{ BOX(2.6, 2.8, 2.4, MAT("#8a7a6e"), -4, R1H + 1.4, -84, CITY); BOX(2.9, 0.18, 2.7, MAT("#4a4048"), -4, R1H + 2.85, -84, CITY); BOX(1.0, 2.1, 0.06, MAT("#5a6a7a", { metalness: 0.5, roughness: 0.4 }), 0.5, 1.05, 0, DOOR); BOX(0.08, 0.08, 0.1, MAT("#c8c8cc"), 0.88, 1.0, 0.04, DOOR);
  BOX(0.3, 0.15, 0.2, EMI("#ffe0a0", 3), -4, R1H + 2.5, -82.7, CITY); BOX(1.05, 2.15, 0.05, MAT("#0a0a0e"), -4, R1H + 1.07, -82.81, CITY);
  for (const [x, z] of [[6, -78], [-9, -89], [8.5, -91]]) { BOX(1.8, 1.1, 1.3, MAT("#b8bcc4", { metalness: 0.4, roughness: 0.5 }), x, R1H + 0.55, z, CITY); BOX(1.2, 0.08, 1.0, MAT("#3a3a40"), x, R1H + 1.14, z, CITY); }
  const tk = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.4, 14), MAT("#6a4a3a")); tk.position.set(10, R1H + 2.2, -84); CITY.add(tk); for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) BOX(0.12, 1.0, 0.12, MAT("#2a2a30"), 10 + a, R1H + 0.5, -84 + b, CITY);
  BOX(0.1, 5, 0.1, MAT("#3a3a40"), -11, R1H + 2.5, -75, CITY); BOX(1.6, 0.06, 0.06, MAT("#3a3a40"), -11, R1H + 4.5, -75, CITY); BOX(0.2, 0.2, 0.2, EMI("#ff3030", 3), -11, R1H + 5.05, -75, CITY);
  for (const [x, z] of [[-7, -108], [8, -112], [-2, -113]]) BOX(1.6, 1.0, 1.2, MAT("#b8bcc4", { metalness: 0.4, roughness: 0.5 }), x, R2H + 0.5, z, CITY);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 6, 0, Math.PI * 2, 0, 1.0), MAT("#e8e8ec", { side: THREE.DoubleSide })); dish.position.set(11, R2H + 1, -106); dish.rotation.x = -1.2; CITY.add(dish); }
// ---------- Hochbahn-Viadukt + S-Bahn ----------
{ const vm = MAT("#8a5a44"); BOX(1100, 0.9, 8, vm, 200, 3.55, -124, CITY); for (let x = -300; x < 700; x += 16) { BOX(1.6, 3.2, 7, vm, x, 1.6, -124, CITY); } BOX(1100, 0.6, 0.3, MAT("#6a4434"), 200, 4.3, -120.1, CITY); BOX(1100, 0.6, 0.3, MAT("#6a4434"), 200, 4.3, -127.9, CITY);
  for (const z of [TZ - 0.72, TZ + 0.72, -125.1, -126.5]) BOX(1100, 0.12, 0.1, MAT("#9aa0a8", { metalness: 0.8, roughness: 0.3 }), 200, 4.06, z, CITY); }
const TRAIN = new THREE.Group(); CITY.add(TRAIN);
{ const red = MAT("#a3282a", { roughness: 0.5 }), och = MAT("#e0a83a", { roughness: 0.5 }), roof = MAT("#7a7a82", { roughness: 0.6 }), win = MAT("#1a2430", { roughness: 0.1, metalness: 0.5 }), lit = EMI("#ffe9c0", 1.0);
  for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.x = (1 - k) * 17.8; TRAIN.add(g);
    BOX(17, 1.7, 3.0, red, 0, 5.15, 0, g); BOX(17, 1.4, 3.0, och, 0, 6.7, 0, g); BOX(16.8, 0.2, 2.6, roof, 0, 7.4, 0, g); BOX(17, 0.5, 2.8, MAT("#2a2a2e"), 0, 4.15, 0, g);
    for (const sz of [-1, 1]) { BOX(15.6, 0.75, 0.05, win, 0, 6.55, sz * 1.51, g); for (let w = -7; w <= 7; w += 2.3) BOX(1.6, 0.55, 0.06, lit, w, 6.55, sz * 1.52, g); for (const dx of [-4.5, 4.5]) BOX(1.3, 2.4, 0.06, MAT("#c8902a"), dx, 5.5, sz * 1.52, g); }
    for (const vx of [-5, 0, 5]) BOX(1.4, 0.3, 1.0, MAT("#5a5a62"), vx, 7.62, 0, g);
    if (k === 0) { BOX(0.1, 1.0, 2.4, win, 8.52, 6.6, 0, g); for (const sz of [-0.9, 0.9]) BOX(0.1, 0.25, 0.4, EMI("#fff4d0", 4), 8.53, 4.9, sz, g); } }
  TRAIN.position.set(-200, 0, TZ); }
const trainX = (t) => (t - 48.6) * 11;
// ---------- Hubschrauber ----------
const HELI = new THREE.Group(); SC.add(HELI);
{ const hb = MAT("#1d2a4a", { roughness: 0.4, metalness: 0.3 }); BOX(2.3, 1.9, 4.4, hb, 0, 0, 0, HELI); BOX(2.0, 1.2, 1.4, MAT("#2a3a50", { roughness: 0.05, metalness: 0.7 }), 0, 0.2, -2.6, HELI); BOX(0.5, 0.5, 5.2, hb, 0, 0.3, 4.6, HELI); BOX(0.1, 1.4, 1.0, hb, 0, 0.9, 7.0, HELI);
  for (const sx of [-1, 1]) { BOX(0.1, 0.1, 3.6, MAT("#1a1a1e"), sx * 0.9, -1.35, 0, HELI); BOX(0.08, 0.5, 0.08, MAT("#1a1a1e"), sx * 0.9, -1.1, -1, HELI); BOX(0.08, 0.5, 0.08, MAT("#1a1a1e"), sx * 0.9, -1.1, 1, HELI); }
  const pt = ctex(256, 64, (c, w, h) => { c.fillStyle = "#1d2a4a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 42px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("POLIZEI", w / 2, h / 2 + 2); }); for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: pt })); p.position.set(sx * 1.16, -0.2, 0.6); p.rotation.y = sx * Math.PI / 2; HELI.add(p); }
  const rot = new THREE.Group(); rot.position.y = 1.15; HELI.add(rot); BOX(11, 0.05, 0.32, MAT("#111114"), 0, 0, 0, rot); BOX(0.32, 0.05, 11, MAT("#111114"), 0, 0, 0, rot); HELI.userData.rot = rot;
  const tr = new THREE.Group(); tr.position.set(0.3, 0.9, 7.0); HELI.add(tr); BOX(0.04, 1.6, 0.15, MAT("#111114"), 0, 0, 0, tr); HELI.userData.tr = tr;
  BOX(0.2, 0.2, 0.2, EMI("#ff3030", 3), 0, -0.9, 2.2, HELI); BOX(0.35, 0.35, 0.35, EMI("#f4f8ff", 4), 0, -1.1, -1.8, HELI); }
const HSPOT = new THREE.SpotLight("#eef4ff", 0, 70, 0.2, 0.45, 1.0); SC.add(HSPOT); SC.add(HSPOT.target);
const BEAM = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 4.2, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#dfe8ff", transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); SC.add(BEAM);
function aimHeli(pos, tgt, on = 1) { HELI.position.copy(pos); HSPOT.position.set(pos.x, pos.y - 1.2, pos.z - 1.6); HSPOT.target.position.copy(tgt); HSPOT.intensity = on * 900; const d = tgt.clone().sub(HSPOT.position), L = d.length(); BEAM.visible = on > 0; BEAM.scale.set(1, L, 1); BEAM.position.copy(HSPOT.position).addScaledVector(d, 0.5); BEAM.quaternion.setFromUnitVectors(V3(0, -1, 0), d.normalize()); HELI.lookAt(V3(tgt.x, pos.y, tgt.z)); HELI.rotateY(Math.PI); HELI.rotation.x += 0.0; }
// ---------- Tauben ----------
const PIGS = []; for (let i = 0; i < 28; i++) { const g = new THREE.Group(); BOX(0.16, 0.13, 0.26, MAT("#8a8c96"), 0, 0, 0, g); BOX(0.1, 0.1, 0.1, MAT("#5a6a72"), 0, 0.08, -0.15, g); const wl = BOX(0.28, 0.03, 0.16, MAT("#7a7c86"), -0.18, 0.03, 0, g), wr = BOX(0.28, 0.03, 0.16, MAT("#7a7c86"), 0.18, 0.03, 0, g); g.userData = { wl, wr, a: rnd(i, 1) * 6.28, r: 2.5 + rnd(i, 2) * 8, z0: -2 - rnd(i, 3) * 12 }; CITY.add(g); PIGS.push(g); }
// ---------- Menschen ----------
const ALL = [];
const mk = (i, o = {}, sc = 1) => { const p = withPhone(person2(i, o)); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); return p; };
const CROWD = []; { let n = 0, i = 0; while (n < 185) { i++; const rr = Math.sqrt(rnd(i, 1)), aa = rnd(i, 2) * 6.283; const x = clamp(Math.cos(aa) * rr * 19, -19, 19), z = clamp(-3 + Math.sin(aa) * rr * 27, -28, 25); if (Math.hypot(x, z) < 2.6) continue; if (Math.abs(x) < 1.5 && z < 1 && z > -34) continue; if (Math.abs(x + 15) < 3 && Math.abs(z - 12) < 2.5) continue; if (Math.abs(x - 15) < 3 && Math.abs(z + 14) < 2.5) continue;
  const p = mk(i + 20, { top: CLO[i % 10] }); p.home = V3(x, 0, z); p.walk = rnd(i, 3) < 0.5 ? (rnd(i, 6) < 0.5 ? 1 : -1) : 0; p.wax = rnd(i, 7) < 0.5; p.d0 = Math.hypot(x, z); CROWD.push(p); n++; } }
const BLOCK = []; for (let k = 0; k < 14; k++) { const side = k % 2 ? 1 : -1, p = mk(400 + k, { top: CLO[(k * 3) % 10] }); p.side = side; p.zk = -4.2 - k * 2.1; p.home = V3(side * (1.6 + rnd(k, 2) * 0.8), 0, p.zk); BLOCK.push(p); }
const POINTER = mk(7, { top: "#8a2a2a", hair: "#2a1d18", skin: "#c98f68", pants: "#3a3a40" }); POINTER.home = V3(-1.6, 0, -3.4);
const GRAB = mk(91, { top: "#c0392b", pants: "#1d1d24", hair: "#1d1410", skin: "#a8714a", beard: true, boots: "#1a1a1a" }, 1.1); GRAB.home = V3(1.7, 0, -2.8);
const ROOFG = mk(92, { top: "#1d1d24", pants: "#2a2a30", hair: "#1d1410", skin: "#e3b08a", beard: true, hat: "#1d1d24", hat2: "#1d1d24", boots: "#1a1a1a" }, 1.12);
CROWD.forEach((p, i) => { p.seed = i; p.isPanic = p.chase === undefined && rnd(i, 30) < 0.22; p.panic = rnd(i, 31) * 6.283; }); POINTER.seed = 999; BLOCK.forEach((p, k) => (p.seed = 300 + k));
const STREETC = []; for (let k = 0; k < 22; k++) { const p = mk(500 + k, { top: CLO[(k * 7) % 10] }); p.home = V3(-16 + k * 1.5 + rnd(k, 1) * 0.8, 0, -97.2 - rnd(k, 2) * 3.6); STREETC.push(p); }
const MEFULL = person2(1, ME_OPT); MEFULL.g.rotation.order = "YXZ"; SC.add(MEFULL.g); MEFULL.g.visible = false; // du (Außensicht)
// Verfolger = die 46 nächsten Leute + Zeiger
const CHASE = [POINTER, ...CROWD.slice().sort((a, b) => a.d0 - b.d0).slice(0, 46)]; CHASE.forEach((p, j) => { p.chase = j; p.lag = 0.9 + j * 0.08 + rnd(j, 9) * 0.2; p.lat = (rnd(j, 8) - 0.5) * 2.6; });
// ---------- Hände (blauer Hoodie) ----------
const HANDS = new THREE.Group(); CAM.add(HANDS);
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); HANDS.add(g); BOX(0.11, 0.1, 0.42, MAT(ME_OPT.top), 0, 0, 0.24, g); BOX(0.12, 0.11, 0.06, MAT("#25499e"), 0, 0, 0.04, g); BOX(0.09, 0.06, 0.12, MAT(ME_OPT.skin), 0, -0.005, -0.06, g); for (let f = 0; f < 4; f++) BOX(0.019, 0.024, 0.075, MAT(ME_OPT.skin), -0.03 + f * 0.02, -0.012, -0.15, g); BOX(0.022, 0.024, 0.065, MAT(ME_OPT.skin), sd * -0.055, -0.01, -0.08, g).rotation.y = sd * 0.5; return { g, sd }; });
function render3D() { R3.render(SC, CAM); return glc; }
// ===== Video 22: 2D-Nachbearbeitung (Tilt-Shift, Bloom, Grading) + HUD =====
const blurC = document.createElement("canvas"); blurC.width = W; blurC.height = H; const bctx = blurC.getContext("2d");
const bloomC = document.createElement("canvas"); bloomC.width = W / 4; bloomC.height = H / 4; const blctx = bloomC.getContext("2d");
function composite(src, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (o.gray) ctx.filter = "grayscale(0.85) contrast(1.2) brightness(1.05)"; ctx.drawImage(src, 0, 0, W, H); ctx.filter = "none";
  if ((o.speed ?? 0) > 0.01) { ctx.save(); for (const [k, a] of [[1.022, 0.28], [1.05, 0.17], [1.085, 0.09]]) { ctx.globalAlpha = a * Math.min(1, o.speed); ctx.drawImage(src, W / 2 - W * k / 2, H * 0.46 - H * k * 0.46, W * k, H * k); } ctx.restore(); }
  if ((o.bloom ?? 0) > 0) { blctx.filter = "brightness(0.9) contrast(2.2) blur(10px)"; blctx.clearRect(0, 0, W / 4, H / 4); blctx.drawImage(src, 0, 0, W / 4, H / 4); blctx.filter = "none"; ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = o.bloom; ctx.drawImage(bloomC, 0, 0, W, H); ctx.restore(); }
  bctx.globalCompositeOperation = "source-over"; bctx.clearRect(0, 0, W, H); bctx.filter = `blur(${o.blur ?? 9}px)`; bctx.drawImage(buf, 0, 0, W, H); bctx.filter = "none";
  if ((o.soft ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.soft; ctx.drawImage(blurC, 0, 0); ctx.restore(); }
  const g = bctx.createLinearGradient(0, 0, 0, H), a0 = o.mid0 ?? 0.3, a1 = o.mid1 ?? 0.74; g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(a0 - 0.14, "rgba(0,0,0,0.85)"); g.addColorStop(a0, "rgba(0,0,0,0)"); g.addColorStop(a1, "rgba(0,0,0,0)"); g.addColorStop(Math.min(1, a1 + 0.14), "rgba(0,0,0,0.85)"); g.addColorStop(1, "rgba(0,0,0,1)");
  bctx.globalCompositeOperation = "destination-in"; bctx.fillStyle = g; bctx.fillRect(0, 0, W, H); bctx.globalCompositeOperation = "source-over";
  ctx.drawImage(blurC, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = o.tint || "rgba(255,200,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, 480, W / 2, H / 2, 1250); v.addColorStop(0, "rgba(10,8,12,0)"); v.addColorStop(1, `rgba(10,8,12,${o.vig ?? 0.3})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// Überwachungskamera-Overlay
function cctvHud(t) { screen(); ctx.save(); ctx.fillStyle = "rgba(0,0,0,0.12)"; for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 2);
  ctx.strokeStyle = "#ffffffc0"; ctx.lineWidth = 4; const m = 70, l = 70; for (const [x, y, sx, sy] of [[m, 300, 1, 1], [W - m, 300, -1, 1], [m, H - 380, 1, -1], [W - m, H - 380, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke(); }
  ctx.textAlign = "left"; ctx.font = "900 34px Nunito"; ctx.fillStyle = "#ffffffe0"; ctx.fillText("KAMERA 14 · ALEXANDERPLATZ", 100, 365); const sec = 12 + Math.floor(t - T.j1); ctx.fillText("06.12.2026  18:43:" + String(sec).padStart(2, "0"), 100, 410);
  if (Math.floor(t * 2.5) % 2 === 0) { ctx.fillStyle = "#ff3030"; ctx.beginPath(); ctx.arc(W - 250, 352, 13, 0, 6.3); ctx.fill(); ctx.fillText("REC", W - 225, 365); }
  const v = MEFULL.head.getWorldPosition(V3()).project(CAM), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H + 70, r = 85; if (v.z < 1) { ctx.strokeStyle = "#ff3a3a"; ctx.lineWidth = 6; ctx.strokeRect(x - r * 0.75, y - r * 1.4, r * 1.5, r * 2.8); ctx.font = "900 30px Nunito"; ctx.fillStyle = "#ff3a3a"; ctx.textAlign = "center"; ctx.fillText("ZIELPERSON 98 %", x, y - r * 1.4 - 18); }
  ctx.restore(); }
// HUD links (Ort · Tag · Kopfgeld) wie im Referenzstil, aber eigene Schrift
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 48 + 110); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function sideHud(t, place, day, amount, acol, t0) { screen(); ctx.save(); const a = clamp((t - t0) / 0.3); ctx.globalAlpha = a; ctx.translate(70 - (1 - a) * 40, 640); ctx.textAlign = "left"; ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 12;
  const tx = (s, y, size, fill) => { ctx.font = `900 ${size}px Nunito`; ctx.fillStyle = fill; ctx.textBaseline = "middle"; ctx.fillText(s, 0, y); };
  tx(place, 0, 40, "#ffffff"); tx("TAG", 46, 22, "#ffffffb0"); tx(day, 84, 46, "#ffffff"); tx("KOPFGELD", 132, 22, "#ffffffb0"); tx(amount, 168, 40, acol); ctx.restore(); }
function hud(t, s) {
  if (t < T.s1 - 0.1) { if (t > T.eil + 0.1 && t < T.s1 && s.n === "drone" || (t > T.eil + 0.1 && t < T.s1)) { const u = back(clamp((t - T.eil - 0.1) / 0.25)); hudBox("EILMELDUNG", "1.000.000.000 €", "#ffd21a", u * pop(t, T.eil + 0.1)); } return; }
  if (s.n === "cctv" || t > T.s14 + 0.25) return;
  let amt = "1.000.000.000 €", col = "#ffd21a";
  if (t > T.ueber && t < T.a2) { amt = "ÜBERLEBT ✓"; col = "#5dff8a"; }
  if (t > T.verd) { amt = "2.000.000.000 €"; col = "#ff4a4a"; }
  sideHud(t, "BERLIN", t > T.ueber ? "1 / 30 ✓" : "1 / 30", amt, col, T.s1);
  if (t > T.dreh && t < T.j1) { screen(); ctx.save(); ctx.globalAlpha = ramp(t, T.dreh, T.dreh + 0.3); ctx.textAlign = "left"; ctx.font = "900 30px Nunito"; ctx.fillStyle = "#ff4a4a"; ctx.shadowColor = "#000"; ctx.shadowBlur = 10; ctx.fillText((Math.floor(t * 2) % 2 ? "● " : "○ ") + Math.min(214, Math.floor(120 + (t - T.dreh) * 40)) + " JÄGER", 70, 860); ctx.restore(); }
  if (t > T.verd - 0.1 && t < T.s14) { const u = back(clamp((t - T.verd + 0.1) / 0.25)); hudBox("NEUES KOPFGELD", "2.000.000.000 €", "#ff4a4a", u * pop(t, T.verd)); }
}
// ===== Video 22b: durchgehende Ego-Verfolgungsjagd – Strecke, Kamera, Figuren, Rendern =====
let BLACK = 0, WHITE = 0, RED = 0;
const E = 1.7;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
function kf(K, t, yi = 4) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => { let w = B[k]; if (k === yi) { while (w - v > Math.PI) w -= 2 * Math.PI; while (w - v < -Math.PI) w += 2 * Math.PI; } return lerp(v, w, u); }); }
// Gierwinkel-Keyframes vorab entfalten (sonst springt die Kamera bei ±π)
function unwrapK(K, yi) { for (let i = 1; i < K.length; i++) { while (K[i][yi] - K[i - 1][yi] > Math.PI) K[i][yi] -= 2 * Math.PI; while (K[i][yi] - K[i - 1][yi] < -Math.PI) K[i][yi] += 2 * Math.PI; } return K; }
const bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const pulse = (t, t0, a, b) => (t < t0 ? ramp(t, t0 - a, t0) : 1 - ramp(t, t0, t0 + b));
// ---------- Zeitpunkte ----------
const V0 = () => T.motor + 0.05, V1 = () => V0() + 0.75, AE = () => T.j1 + 1.95, LS = () => T.leiter + 0.18, LT = () => T.s7 - 0.25;
const JL = 45.3, J2 = () => T.dusp + 0.05, J2L = () => J2() + 0.7;
const PI_ = () => T.schlag + 0.18, UI_ = () => T.haust + 0.18;
const warp = (u) => u + 0.12 * Math.sin(2 * Math.PI * u);
// ---------- Wo bist du? (Bodenposition x, Bodenhöhe y, z) ----------
function meAt(t) {
  if (t < T.renn) return [0, 0, 0];
  if (t < V0()) { const u = (t - T.renn) / (V0() - T.renn); const x = -0.9 * ramp(t, T.renn, T.renn + 0.35) * (1 - ramp(t, T.renn + 0.9, T.renn + 1.6)) + Math.sin(t * 2.3) * 0.55 * ramp(t, T.renn + 1.2, T.renn + 1.9) * (1 - ramp(t, V0() - 0.5, V0())); return [x, 0, -33.2 * (0.3 * u * u + 0.7 * u)]; }
  if (t < V1()) { const u = (t - V0()) / (V1() - V0()); return [0, Math.sin(u * Math.PI) * 1.0, lerp(-33.2, -37.4, u)]; }
  if (t < T.j1) { const u = (t - V1()) / (T.j1 - V1()); return [0, 0, lerp(-37.4, -45, u)]; }
  if (t < T.s6) { const u = clamp((t - T.j1) / (AE() - T.j1)); return [lerp(0, 0.4, u), 0, lerp(-45, -67.4, u)]; }
  if (t < LS()) { const u = eio(ramp(t, LS() - 0.3, LS())); return [lerp(0.4, LAD.x, u), 0, lerp(-67.4, -69.25, u)]; }
  if (t < LT()) { const u = (t - LS()) / (LT() - LS()); return [LAD.x, (R1H - 0.15) * u, -69.25]; }
  if (t < T.s7) { const u = (t - LT()) / (T.s7 - LT()); return [lerp(LAD.x, 0.9, u), lerp(R1H - 0.15, R1H, u) + Math.sin(u * Math.PI) * 0.3, lerp(-69.25, -71.2, u)]; }
  if (t < T.hub) { const u = eio(ramp(t, T.s7, T.s7 + 0.7)); return [lerp(0.9, 0.6, u), R1H, lerp(-71.2, -72.0, u)]; }
  if (t < 41.6) { const u = (t - T.hub) / (41.6 - T.hub), z = lerp(-72.0, -84, u); return [0.6 + 1.7 * Math.sin(clamp((-72 - z) / 6.5) * Math.PI), R1H, z]; }
  if (t < T.spring) { const u = (t - 41.6) / (T.spring - 41.6); return [0.6, R1H, lerp(-84, -95.4, u)]; }
  if (t < JL) { const u = warp(ramp(t, T.spring, JL)); return [0.6, lerp(R1H, R2H, u) + Math.sin(u * Math.PI) * 1.6, lerp(-95.4, -103.6, u)]; }
  if (t < 45.85) return [0.6, R2H, lerp(-103.6, -105.3, eout(ramp(t, JL, 45.85)))];
  if (t < T.s12) return [0.6, R2H, -105.3];
  if (t < J2()) { const u = ramp(t, T.s12, J2()); return [0.6, R2H, lerp(-105.3, -117.4, u * 0.85 + u * u * 0.15)]; }
  const c = 0.6 - trainX(J2L());
  if (t < J2L()) { const u = (t - J2()) / (J2L() - J2()); return [lerp(0.6, trainX(t) + c, u), lerp(R2H, TRH, u) + Math.sin(u * Math.PI) * 0.9, lerp(-117.4, TZ, u)]; }
  return [trainX(t) + c, TRH, TZ];
}
const heading = (t) => { const a = meAt(t), b = meAt(t + 0.12); return Math.hypot(b[0] - a[0], b[2] - a[2]) < 1e-4 ? 0 : yawTo(a[0], a[2], b[0], b[2]); };
// Zeit, zu der du (im Platz-Sprint) die Tiefe z erreichst
function timeAtZ(z) { let a = T.renn, b = V0(); for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (meAt(m)[2] > z) a = m; else b = m; } return (a + b) / 2; }
// ---------- Szenen ----------
const SCN = () => [[6.0, "drone"], [T.j1, "pov"], [T.s6, "cctv"], [T.hub, "pov2"], [41.6, "heli"], [43.55, "pov3"], [JL, "slowmo"], [49.0, "pov4"], [T.s13, "train"], [1e9, "pov5"]];
function sceneAt(t) { const S = SCN(); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const isPov = (s) => s.n.startsWith("pov");
let _K = null; function KEYS() { if (_K) return _K; const P = yawTo(0, 0, POINTER.home.x, POINTER.home.z);
  _K = { pov: unwrapK([[6.0, 0.02, 0.15, 58], [7.6, 0.04, 0.18, 52], [8.4, -0.78, 0.4, 60], [9.1, -0.85, 0.36, 60], [9.8, 0.8, 0.38, 60], [10.3, 0.7, 0.08, 62], [11.0, -0.15, -0.05, 62], [11.85, -0.2, 0.0, 62], [12.15, P, 0.03, 56], [14.4, P, 0.03, 54], [14.85, 1.0, 0.05, 64], [15.35, -1.1, 0.05, 64], [15.85, 2.3, 0.02, 64], [16.5, 0.9, 0.0, 64], [16.95, 0.12, 0.08, 68], [19.3, 0.05, 0.06, 68], [19.7, 0.0, -0.3, 66], [20.1, 0.0, -0.08, 70], [26.5, 0.0, -0.08, 70]], 1),
    pov2: unwrapK([[T.s6, 0, 0.08, 64], [28.9, -0.8, 0.12, 64], [29.15, 0.35, 0.1, 64], [29.45, 2.85, -0.02, 66], [29.82, 2.95, -0.02, 66], [30.08, 0.12, 0.7, 64], [30.4, 0.05, 0.66, 64], [31.18, 0.05, 0.66, 64], [31.4, 2.7, -0.95, 66], [31.72, 2.75, -0.98, 66], [31.98, 0.05, 0.66, 64], [32.2, 0.0, 0.35, 64], [32.55, 0.0, -0.02, 62], [33.3, -0.1, -0.03, 62], [34.0, -0.25, 0.0, 58], [39.5, 0.0, -0.35, 62], [39.75, 0.3, 0.1, 64], [40.15, 0.95, 0.6, 62], [40.4, 0.97, 0.62, 60]], 1),
    pov4: unwrapK([[JL, 0, -0.1, 64], [45.85, 0, -0.1, 64], [46.2, 3.0, 0.32, 60], [46.65, 3.1, 0.35, 58], [47.05, 6.28, -0.05, 70], [47.4, 5.73, -0.02, 70], [47.85, 6.13, -0.25, 70], [48.15, 6.23, -0.35, 70], [48.6, 6.38, -0.6, 72], [48.85, 6.48, -0.3, 70], [49.0, 6.58, -0.2, 70]], 1),
    pov5: [[T.s13, 1.5, -0.05, 70], [50.85, 1.45, 0.05, 68], [51.3, 1.5, 0.32, 66], [52.3, 1.45, 0.0, 66], [55.8, 1.3, 0.05, 64], [60.5, 1.25, 0.08, 60]] }; return _K; }
// Kopf-Weltposition einer Figur
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const _v = V3();
// ---------- Wackeln / Laufen ----------
function shakeAmp(t) { let a = 0; const imp = [[T.g1 + 0.1, 0.9, 0.5], [PI_(), 1.4, 0.5], [V0() + 0.05, 0.6, 0.35], [V1() - 0.05, 0.9, 0.4], [37.15, 0.5, 0.3], [UI_(), 1.3, 0.5], [JL, 1.7, 0.7], [J2L(), 1.1, 0.5], [T.verd, 0.5, 0.4]];
  for (const b of BLOCK) imp.push([b.tPass, 0.55, 0.3]);
  for (const [t0, k, d] of imp) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2;
  if (t > T.g1 + 0.1 && t < PI_()) a += 0.45; if (t > 39.9 && t < 43.55) a += 0.3; if (t > LS() && t < LT()) a += 0.15; if (t > J2L()) a += 0.22; return a; }
function runK(t) { if ((t > T.renn && t < V0() - 0.1) || (t > V1() && t < T.j1) || (t > 41.6 && t < T.spring) || (t > T.s12 + 0.3 && t < J2())) return 1; if (t > T.s7 && t < T.s7 + 0.7) return 0.4; return 0; }
// ---------- Kamera ----------
function camFor(s, t) {
  const m = meAt(t);
  switch (s.n) {
    case "drone": return kf([L(0, 5, 44, 42, 0, 14, -30, 50), L(3.3, 3.5, 20, 22, 0, 12, -40, 52), L(6.0, 1.2, 3.0, 5.5, 0, 3.2, -14, 56)], t);
    case "cctv": { const u = ramp(t, s.a, s.b); return L(t, 0, 8.0, -44.9, 0.3, 0, lerp(-56, -63, u), 62); }
    case "heli": { const u = ramp(t, s.a, s.b); return L(t, -2 + u * 0.6, 11.0, -91 + u * 1.2, 2.5, 14.5, -77, 70); }
    case "slowmo": { const u = ramp(t, s.a, s.b); return L(t, lerp(13, 11, u), lerp(9.0, 9.6, u), lerp(-97.5, -101.5, u), 0.6, 9.6, -99.5, 46); }
    case "train": { const u = ramp(t, s.a, s.b), tx = trainX(t); return L(t, tx + 6.5 - u * 1.2, 9.3, TZ - 2.8, tx - 2.15, 8.4, TZ, 52); }
  }
  // ---- Ego-Perspektive ----
  let yaw = 0, pitch = 0, fov = 64, eye = E, roll = 0;
  if (s.n === "pov") { const k = kf(KEYS().pov, t, 1); [, yaw, pitch, fov] = k;
    if (t > 20.1) { yaw = heading(t) + Math.sin(t * 1.7) * 0.05; pitch = kf([[20.1, -0.08], [V0() - 0.25, -0.1], [V0() + 0.1, -0.6], [V1() - 0.1, -0.15], [V1() + 0.2, -0.05], [26.5, -0.05]], t, -1)[1]; fov = 70; for (const b of BLOCK) yaw += b.side * 0.12 * pulse(t, b.tPass, 0.15, 0.3); } }
  if (s.n === "pov2") { [, yaw, pitch, fov] = kf(KEYS().pov2, t, 1);
    const wD = bump(t, 33.5, 34.0, 39.45, 39.9); if (wD > 0) { const h = headPos(ROOFG), c = V3(m[0], m[1] + eye, m[2]); let yD = yawTo(c.x, c.z, h.x, h.z); while (yD - yaw > Math.PI) yD -= 2 * Math.PI; while (yD - yaw < -Math.PI) yD += 2 * Math.PI; yaw = lerp(yaw, yD, wD); pitch = lerp(pitch, pitTo(c.x, c.y, c.z, h.x, h.y - 0.1, h.z), wD); }
    eye -= 0.5 * bump(t, 36.95, 37.15, 37.55, 37.95);
    const wH = ramp(t, 39.7, 40.1); if (wH > 0) { const h = HELI.position, c = V3(m[0], m[1] + eye, m[2]); let yH = yawTo(c.x, c.z, h.x, h.z); while (yH - yaw > Math.PI) yH -= 2 * Math.PI; while (yH - yaw < -Math.PI) yH += 2 * Math.PI; yaw = lerp(yaw, yH, wH); pitch = lerp(pitch, pitTo(c.x, c.y, c.z, h.x, h.y - 1, h.z), wH); } }
  if (s.n === "pov3") { yaw = heading(t); pitch = kf([[41.6, -0.1], [42.9, -0.15], [43.3, -0.35], [43.55, -0.1]], t, -1)[1]; fov = 72; }
  if (s.n === "pov4") { [, yaw, pitch, fov] = kf(KEYS().pov4, t, 1); if (t < 45.85) { pitch = -0.25 - 2 * Math.PI * eio(ramp(t, 45.33, 45.83)); eye = E - 1.0 * bump(t, JL, 45.4, 45.7, 45.95); } }
  if (s.n === "pov5") { [, yaw, pitch, fov] = kf(KEYS().pov5, t, 1); eye = 1.0; const w = bump(t, 52.9, 53.4, 55.3, 55.9); if (w > 0) { const S = VERD.g.position; let yS = yawTo(m[0], m[2], S.x, S.z); yaw = lerp(yaw, yS, w); pitch = lerp(pitch, pitTo(m[0], m[1] + eye, m[2], S.x, S.y, S.z), w); fov = lerp(fov, 56, w); } }
  // Laufen, Atmen, Wackeln
  const rk = runK(t), ph = t * Math.PI * 2 * 2.7; eye += (Math.abs(Math.sin(ph)) * 0.07 - 0.035) * rk; roll += Math.sin(ph) * 0.025 * rk; pitch += Math.abs(Math.cos(ph)) * 0.015 * rk; fov += 6 * rk;
  yaw += Math.sin(t * 0.9) * 0.01; pitch += Math.sin(t * 1.3) * 0.008;
  const a = shakeAmp(t); yaw += noise(t * 24, 4) * 0.03 * a; pitch += noise(t * 24, 3) * 0.03 * a; roll += noise(t * 20, 5) * 0.04 * a;
  const zc = s.n === "pov2" && t > LS() - 0.1 && t < LT() ? 0.3 * bump(t, LS() - 0.1, LS() + 0.2, LT() - 0.2, LT()) : 0;
  return [t, m[0] + noise(t * 28, 1) * 0.035 * a, m[1] + eye + noise(t * 28, 2) * 0.035 * a, m[2] + zc, yaw, pitch, fov, roll];
}
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t); CAM.position.set(x, y, z); CAM.fov = fov; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch, -yaw, roll + (isPov(s) ? 0 : Math.sin(t * 0.45) * 0.006)); CAM.updateMatrixWorld(true); }
// ---------- Licht ----------
const _col = new THREE.Color();
function lights(t, s) { const F = isPov(s) ? CAM.position : (s.n === "drone" ? V3(0, 0, -6) : s.n === "cctv" ? V3(0, 0, -58) : V3(meAt(t)[0], meAt(t)[1], meAt(t)[2])); const wide = !isPov(s);
  skyU.top.value.set("#3a2f6e"); skyU.hor.value.set("#ffb27a"); FOG.color.set("#c08a7a"); FOG.near = 50; FOG.far = 480; SC.fog = FOG; HEMI.color.set("#ffc8a0"); HEMI.groundColor.set("#3a3050"); HEMI.intensity = 0.9; SUNL.color.set("#ff9a50"); SUNL.intensity = 2.5; R3.toneMappingExposure = 1.12;
  const r = wide ? 34 : 16; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); SUNL.shadow.camera.updateProjectionMatrix();
  SUNL.position.set(F.x - 34, F.y + 24, F.z - 52); SUNL.target.position.set(F.x, F.y, F.z); }
// ---------- Hände ----------
function hp(k, x, y, z, rx, ry = 0, rz = 0) { const h = HAND[k].g; h.visible = true; h.position.set(x, y, z); h.rotation.set(rx, ry, rz); }
const P_IDLE = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.17, -0.31 + Math.sin(t * 2.5 + k) * 0.006, -0.42, 0.25, -sd * 0.15, sd * 0.1); };
const P_GUARD = (k, t, lo = 0) => { const sd = k ? 1 : -1; hp(k, sd * 0.12, -0.19 - lo + Math.sin(t * 3 + k) * 0.008, -0.4, 1.0, -sd * 0.1, -sd * 0.2); };
const P_RUN = (k, t) => { const sd = k ? 1 : -1, ph = Math.sin(t * Math.PI * 2 * 2.7 + k * Math.PI); hp(k, sd * 0.15, -0.28 + ph * 0.06, -0.42 + ph * 0.1, 0.55 + ph * 0.35, 0, sd * 0.25); };
const P_SHOVE = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * (0.1 + 0.16 * e), -0.2 + 0.03 * e, -0.42 - 0.22 * e, 1.25, -sd * 0.4 * e, 0); };
const P_PUNCH = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.15 * (1 - e), -0.25 + 0.17 * e, -0.38 - 0.3 * e, 0.15 + 0.1 * e, -sd * 0.15 * e, 0); };
const P_UPPER = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.12 * (1 - e) + sd * 0.02, -0.32 + 0.3 * e, -0.4 - 0.18 * e, 0.2 + 1.0 * e, 0, 0); };
const P_PLANT = (k) => { const sd = k ? 1 : -1; hp(k, sd * 0.17, -0.36, -0.5, -0.35, 0, sd * 0.15); };
const P_CLIMB = (k, t) => { const sd = k ? 1 : -1, ph = (t * 2.6 + k * 0.5) % 1, u = ph < 0.45 ? eio(ph / 0.45) : 1 - eio((ph - 0.45) / 0.55); hp(k, sd * 0.14, -0.18 + 0.36 * u, -0.3, 1.35, 0, 0); };
const P_COVER = (k) => hp(k, -0.13, 0.1, -0.36, 1.35, 0.35, 0.3);
const P_HOLD = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.2, -0.4 + noise(t * 12, k) * 0.004, -0.46, -0.25, 0, sd * 0.2); };
function hands(t, s) { HAND.forEach((h) => (h.g.visible = false)); HANDS.visible = isPov(s); if (!HANDS.visible) return;
  const both = (f) => { f(0); f(1); };
  if (s.n === "pov") {
    if (t < 16.2) return both((k) => P_IDLE(k, t));
    if (t < T.g1) return both((k) => P_GUARD(k, t, 0.05 * (1 - ramp(t, 16.2, 16.6))));
    if (t < T.schlag) return both((k) => P_SHOVE(k, 0.45 + noise(t * 9, k) * 0.15));
    if (t < 19.6) { P_GUARD(0, t); P_PUNCH(1, pulse(t, PI_(), 0.18, 0.3)); return; }
    if (t < T.renn) return both((k) => P_GUARD(k, t));
    if (t > V0() - 0.15 && t < V1() - 0.1) return both((k) => P_PLANT(k));
    both((k) => P_RUN(k, t)); for (const b of BLOCK) { const e = pulse(t, b.tPass, 0.14, 0.2); if (e > 0) P_SHOVE(b.side > 0 ? 1 : 0, e); } return; }
  if (s.n === "pov2") {
    if (t < LS()) return both((k) => P_GUARD(k, t, 0.08));
    if (t < LT()) { if (t > 31.3 && t < 31.88) return; return both((k) => P_CLIMB(k, t)); }
    if (t < T.s7) return both((k) => P_PLANT(k));
    if (t < 33.9) return both((k) => P_IDLE(k, t));
    if (t < 38.3) return both((k) => P_GUARD(k, t, t > 36.9 && t < 37.9 ? 0.06 : 0));
    if (t < 38.8) { P_GUARD(0, t); P_UPPER(1, pulse(t, UI_(), 0.18, 0.35)); return; }
    if (t < 40.0) return both((k) => P_GUARD(k, t, ramp(t, 39.3, 39.8) * 0.1));
    return both((k) => P_GUARD(k, t, 0.12)); }
  if (s.n === "pov3") return both((k) => P_RUN(k, t));
  if (s.n === "pov4") { if (t < 46.73) return; if (t < J2()) return both((k) => P_RUN(k, t)); if (t < J2L()) return both((k) => P_PLANT(k)); return both((k) => P_HOLD(k, t)); }
  if (s.n === "pov5") return both((k) => P_HOLD(k, t));
}
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function place(p, x, y, z, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.position.y += y; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
const walkPos = (p, i, t) => { if (!p.walk) return [p.home.x, p.home.z]; const s = ((p.walk * t * 1.1 + rnd(i, 11) * 12) % 12 + 12) % 12 - 6; return [clamp(p.wax ? p.home.x + s : p.home.x, -20.5, 20.5), clamp(p.wax ? p.home.z : p.home.z + s, -29, 30)]; };
// Position eines Platz-Menschen vor dem Sprint (Phasen: bummeln → Bildschirme → dich ansehen → auf dich zu)
function crowdBefore(p, i, t) { const tS = T.eil + rnd(i, 12) * 0.6; let [x, z] = walkPos(p, i, Math.min(t, tS)); let mode = t < tS && p.walk ? "walk" : "stand";
  const tGo = T.dreh + rnd(i, 13) * 0.5; if (t > tGo) { const d = Math.hypot(x, z), rr = 1.7 + rnd(i, 14) * 3 + Math.max(0, d - 8) * 0.55, st = Math.max(0, Math.min(d - rr, (t - tGo) * 1.4)); if (d > 0.01) { x -= x / d * st; z -= z / d * st; } if (st > 0 && st < d - rr) mode = "walk"; if (p.isPanic) { const q = (t - tGo) * 3.8; x = clamp(x + Math.cos(p.panic) * q, -19, 19); z = clamp(z + Math.sin(p.panic) * q, -28, 25); mode = "run"; } }
  return [x, z, mode, tS, tGo]; }
function crowdLook(p, i, t, x, z, tS, tGo) { const tL = T.handy + rnd(i, 15) * 3.2;
  if (t < tS) { if (p.walk) p.g.rotation.y = p.wax ? (p.walk > 0 ? Math.PI / 2 : -Math.PI / 2) : (p.walk > 0 ? 0 : Math.PI); else p.g.rotation.y = rnd(i, 16) * 6.28; p.phone.visible = rnd(i, 17) < 0.3; if (p.phone.visible) { p.arms[1].rotation.x = -1.1; p.head.rotation.x = 0.35; } return; }
  p.phone.visible = t > tS + 0.8 + rnd(i, 18) || rnd(i, 17) < 0.3;
  if (t < tL) { if (x < -9) face(p, -22, z); else if (x > 9) face(p, 22, z); else face(p, 0, -129); p.head.rotation.x = -0.35; if (p.phone.visible) p.arms[1].rotation.x = rnd(i, 19) < 0.6 ? -1.6 : -1.1; return; }
  const me = meAt(t); face(p, me[0], me[2]); p.head.rotation.x = 0; if (p.phone.visible) p.arms[1].rotation.x = -1.4; p.mouth.scale.y = 1.4 + (t > tGo ? 1.2 + Math.abs(Math.sin(t * 9 + i)) : 0); if (t > tGo) p.arms[0].rotation.x = -1.2 - Math.sin(t * 5 + i) * 0.2; if (p.isPanic && t > tGo) { p.g.rotation.y = Math.atan2(Math.cos(p.panic), Math.sin(p.panic)); p.arms.forEach((a, k) => (a.rotation.x = -2.5 + Math.sin(t * 14 + k * 3) * 0.5)); p.phone.visible = false; p.mouth.scale.y = 3; } }
function updatePeople(t, s) {
  const cam = CAM.position, me = meAt(t), inSquare = t < T.j1, renn = T.renn;
  // Platz-Menge
  [...CROWD, POINTER].forEach((p) => { const i = p.seed; if (p === POINTER && t <= renn) { let [x, z, mode, tS, tGo] = crowdBefore(p, i, t); place(p, x, 0, z, mode, t); crowdLook(p, i, t, x, z, tS, tGo); if (t > T.handy + 0.6) { face(p, 0, 0); p.head.rotation.x = 0; } if (t > T.x1 - 0.2 && t < T.dreh) { p.arms[0].rotation.x = -1.65; p.arms[0].rotation.z = 0.25; } p.mouth.scale.y = talkM(t, T.x1, T.s2, 3.5); return; }
    if (p.chase === undefined && !inSquare) { p.g.visible = false; return; } if (p.chase !== undefined && t > T.hub) { p.g.visible = false; return; }
    let [x, z, mode, tS, tGo] = crowdBefore(p, i, p.isPanic ? t : Math.min(t, renn));
    if (t > renn && !p.isPanic) { if (p.chase !== undefined) { const j = p.chase, b = eio(ramp(t, renn + 0.15 + rnd(i, 20) * 0.3, renn + 0.9 + rnd(i, 21) * 0.5)); const f = meAt(t - p.lag); let lat = p.lat; if (f[2] < -44) lat = clamp(lat * 0.5, -1.3, 1.3); let fx = f[0] + lat, fz = f[2] + 0.9; const row = Math.floor(j / 5), sz = -65.8 + row * 0.8, sx = ((j % 5) - 2) * 0.75 + (row % 2) * 0.35; let stop = false; if (fz < sz) { fz = sz; stop = true; } fx = lerp(fx, sx, clamp((-60 - fz) / 6));
        x = lerp(x, fx, b); z = lerp(z, fz, b); place(p, x, 0, z, b > 0 && !stop ? "run" : "stand", t + i); if (stop && b >= 1) { face(p, LAD.x, -70); p.arms.forEach((a, k) => (a.rotation.x = -2.6 - Math.sin(t * 7 + i + k) * 0.3)); p.head.rotation.x = -0.55; p.g.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.12; p.mouth.scale.y = 2.6; p.phone.visible = false; } else { const g = meAt(t - p.lag + 0.3); face(p, g[0] + lat, g[2]); p.arms[0].rotation.x = -1.4; p.mouth.scale.y = 2.4; p.phone.visible = j % 3 === 0; } return; }
      const u = Math.min(4, (t - renn) * 2.5), d = Math.hypot(x, z - 5) || 1; x -= x / d * u * 0.6; z -= (z - 5) / d * u * 0.25; mode = u < 4 ? "run" : "stand"; }
    place(p, x, 0, z, mode, t + i); crowdLook(p, i, t, x, z, tS, tGo); });
  // Blocker auf der Sprintstrecke
  BLOCK.forEach((p, i) => { if (!inSquare) { p.g.visible = false; return; } let [x, z, mode, tS, tGo] = crowdBefore(p, p.seed, Math.min(t, T.dreh - 0.01)); place(p, x, 0, z, mode, t + i); crowdLook(p, p.seed, t, x, z, tS, tGo);
    if (t > renn) { const cx = meAt(p.tPass)[0], kin = eio(ramp(t, p.tIn - 0.5, p.tIn)); x = lerp(x, cx + p.side * 0.55, kin); const e = eout(ramp(t, p.tPass - 0.04, p.tPass + 0.35)); x += p.side * 1.9 * e; z -= 0.5 * e; place(p, x, 0, z, kin > 0 && kin < 1 ? "run" : "stand", t + i); face(p, cx, z + 3); p.arms.forEach((a) => (a.rotation.x = -1.5)); p.mouth.scale.y = 2.6; p.phone.visible = false; p.g.rotation.z = -p.side * 1.45 * e; if (e > 0) p.arms.forEach((a, k) => (a.rotation.z = (k ? 1 : -1) * 1.2 * e)); } });
  // Packer
  { const p = GRAB; if (!inSquare) p.g.visible = false; else { let [x, z, mode, tS, tGo] = crowdBefore(p, 998, Math.min(t, T.dreh)); place(p, x, 0, z, mode, t); crowdLook(p, 998, t, x, z, tS, tGo);
      if (t > T.dreh) { const a = eio(ramp(t, T.dreh, T.g1 - 0.2)), b = eout(ramp(t, T.g1 - 0.2, T.g1 + 0.2)); x = lerp(lerp(x, 0.9, a), 0.14, b); z = lerp(lerp(z, -1.6, a), -0.8, b); const sh = t > T.g1 && t < PI_() ? 1 : 0; x += noise(t * 9, 41) * 0.06 * sh; z += noise(t * 9, 42) * 0.04 * sh;
        place(p, x, 0, z, a > 0 && a < 1 ? "walk" : "stand", t); face(p, 0, 0); p.mouth.scale.y = talkM(t, T.g1, T.s3, 3.5) * (t > T.dreh ? 1.3 : 1); p.phone.visible = false;
        if (t > T.g1 - 0.2) p.arms.forEach((ar, k) => { ar.rotation.x = -1.45 + noise(t * 9, k) * 0.1; ar.rotation.z = (k ? -1 : 1) * 0.3; });
        const e = eout(ramp(t, PI_(), PI_() + 0.55)); if (t > PI_()) { p.head.rotation.x = -0.55 * Math.min(1, (t - PI_()) / 0.08); p.g.rotation.x = -1.45 * e; p.g.position.z -= 0.9 * e; p.arms.forEach((ar, k) => { ar.rotation.x = lerp(-1.45, -2.8, e); ar.rotation.z = (k ? 1 : -1) * 0.5 * e; }); p.mouth.scale.y = 2.2; } } } }
  // Kämpfer auf Dach 1
  { const p = ROOFG; p.g.visible = t > 33.2 && t < 49; if (p.g.visible) { const w = eio(ramp(t, 33.45, 35.6)); let x = lerp(-4.1, 0.45, w), z = lerp(-83.3, -73.9, w); const lean = 0.25 * bump(t, 36.85, 37.1, 37.3, 37.6); z += lean;
      place(p, x, R1H, z, w > 0 && w < 1 ? "run" : "stand", t * 0.8); face(p, me[0], me[2]); p.mouth.scale.y = talkM(t, T.d1, T.s8, 3.2) * (t > 34 ? 1.2 : 1); p.phone.visible = false;
      if (t > 35.4) { p.arms.forEach((a, k) => { a.rotation.x = -1.2 + Math.sin(t * 4 + k) * 0.08; a.rotation.z = (k ? -1 : 1) * 0.15; }); }
      const wu = ramp(t, 36.2, 36.85), sw = eio(ramp(t, 36.85, 37.3)), rc = ramp(t, 37.3, 38.1); if (t > 36.2 && t < 38.1) { const a = p.arms[1]; a.rotation.x = lerp(lerp(-1.2, 0.55, wu), -1.6, sw); a.rotation.z = lerp(-0.9 * wu, 0.85, sw); if (rc > 0) { a.rotation.x = lerp(-1.6, -1.2, rc); a.rotation.z = lerp(0.85, -0.15, rc); } p.g.rotation.y += 0.35 * wu - 0.8 * sw + 0.45 * rc; }
      const e = eout(ramp(t, UI_(), UI_() + 0.6)); if (t > UI_()) { p.head.rotation.x = -0.6 * Math.min(1, (t - UI_()) / 0.08); p.g.rotation.x = -1.45 * e; p.g.position.z -= 0.7 * e; p.arms.forEach((a, k) => { a.rotation.x = lerp(-1.2, -2.9, e); a.rotation.z = (k ? 1 : -1) * 0.6 * e; }); p.mouth.scale.y = 2; } } }
  DOOR.rotation.y = -1.7 * eout(ramp(t, 33.25, 33.6));
  // Leute in der Straße zwischen den Dächern
  STREETC.forEach((p, i) => { p.g.visible = t > 40.3 && t < 50.1; if (!p.g.visible) return; const run = i % 3 === 0; const x = p.home.x + (run ? ((t * 2.2 + i * 3) % 14) - 7 : 0); place(p, x, 0, p.home.z, run ? "run" : "stand", t + i); if (run) p.g.rotation.y = Math.PI / 2; else { face(p, 0.6, -99.5); p.head.rotation.x = -0.6; p.arms[0].rotation.x = i % 2 ? -2.3 : 0; p.arms[1].rotation.x = -1.8; p.phone.visible = true; p.mouth.scale.y = 2; } });
  // Abstand zur Kamera (nichts steckt in der Kamera)
  if (isPov(s)) for (const p of ALL) { if (!p.g.visible) continue; const dx = p.g.position.x - cam.x, dz = p.g.position.z - cam.z, d = Math.hypot(dx, dz), dy = Math.abs(p.g.position.y - (cam.y - E)); if (dy < 1.2 && d < 0.75 && p !== GRAB) { if (d < 0.01) p.g.position.x += 0.75; else { p.g.position.x = cam.x + dx / d * 0.75; p.g.position.z = cam.z + dz / d * 0.75; } } }
  // Du (Außensicht)
  const M = MEFULL; M.g.visible = !isPov(s); if (M.g.visible) { M.g.rotation.set(0, 0, 0); if (s.n === "drone") { place(M, 0, 0, 0, "stand", t); M.g.rotation.y = Math.PI; M.head.rotation.x = t > T.eil ? -0.3 : 0; }
    if (s.n === "cctv" || s.n === "heli") { place(M, me[0], me[1], me[2], "run", t * 1.2); M.g.rotation.y = Math.PI - heading(t) * -1; M.g.rotation.y = Math.atan2(meAt(t + 0.1)[0] - me[0], meAt(t + 0.1)[2] - me[2]); }
    if (s.n === "slowmo") { place(M, me[0], me[1], me[2], "stand", t); M.g.rotation.y = Math.PI; M.legs[0].rotation.x = -1.0; M.legs[1].rotation.x = 0.8; M.arms[0].rotation.x = -2.3; M.arms[1].rotation.x = -1.1; M.arms[0].rotation.z = -0.3; M.arms[1].rotation.z = 0.5; M.g.rotation.x = 0.3; M.head.rotation.x = 0.25; M.mouth.scale.y = 2.5; }
    if (s.n === "train") { place(M, me[0], me[1], me[2], "sit", t); M.g.position.y = TRH - 0.55; M.g.rotation.y = Math.PI / 2; M.arms.forEach((a) => (a.rotation.x = -0.4)); } }
}
// ---------- Welt-Update ----------
function updateWorld(t, s) {
  // Bildschirme + Laufband
  const sq = SCREENS.filter((S) => S !== VERD);
  if (t < T.eil) setScreens(0, 0, t, sq); else if (t < T.eil + 0.45) setScreens(3, 0, t, sq); else setScreens(1, Math.floor(t * (t < 14 ? 3 : 1.5)) % 2 === 0, t, sq);
  if (t < T.verd - 0.35) setScreens(t < T.eil ? 0 : 1, Math.floor(t * 1.5) % 2 === 0, t, [VERD]); else if (t < T.verd) setScreens(3, 0, t, [VERD]); else setScreens(2, Math.floor(t * 3) % 2 === 0, t, [VERD]);
  SCREENS.forEach((S) => { if (S.L) S.L.intensity = t < T.eil ? 3 : 6 + Math.sin(t * 18) * 2; });
  TICKM.map = t > T.eil ? TICK[1] : TICK[0]; TICK[0].offset.x = TICK[1].offset.x = t * 0.06;
  // Polizei-Blaulicht
  const on = Math.floor(t * 6) % 2; PBL[0].emissiveIntensity = on ? 4 : 0.15; PBL[1].emissiveIntensity = on ? 0.15 : 4; PL1.intensity = t > T.eil + 2 ? (on ? 10 : 2) : 0; PL2.intensity = on ? 14 : 3;
  // Tauben
  PIGS.forEach((g, i) => { const u = g.userData, gx = Math.cos(u.a) * u.r, gz = u.z0 + Math.sin(u.a) * 2, tk = T.eil + 0.1 + rnd(i, 4) * 0.5; g.visible = t < 12; if (!g.visible) return; if (t < tk) { g.position.set(gx, 0.07, gz); g.rotation.y = u.a; g.rotation.x = Math.max(0, Math.sin(t * 3 + i)) * 0.5; u.wl.rotation.z = u.wr.rotation.z = 0; return; } const d = t - tk, dir = u.a + 0.6; g.position.set(gx + Math.sin(dir) * d * 6, 0.07 + d * 3.5 + d * d * 1.2, gz - Math.abs(Math.cos(dir)) * d * 5); g.rotation.set(-0.3, dir, 0); const f = Math.sin(t * 42 + i) * 0.9; u.wl.rotation.z = f; u.wr.rotation.z = -f; });
  // S-Bahn + Hubschrauber
  TRAIN.visible = t > 44; TRAIN.position.x = trainX(t);
  HELI.visible = t > 39.3; BEAM.visible = false; HSPOT.intensity = 0; if (HELI.visible) { const me = meAt(t); let pos, tgt, on = 1;
    if (t < T.hub) { const u = eout(ramp(t, 39.4, 40.35)); pos = V3(lerp(14, 8, u), lerp(17, 24, u), lerp(-92, -84, u)); tgt = V3(me[0], R1H, me[2]); on = ramp(t, 39.9, 40.2); }
    else if (t < 41.6) { const u = ramp(t, T.hub, 41.6); pos = V3(lerp(5, 4, u), lerp(22.5, 22, u), lerp(-79, -82, u)); tgt = V3(me[0], me[1], me[2]); }
    else if (t < JL) { const u = ramp(t, 41.6, JL); pos = V3(lerp(4, 3, u), lerp(22, 23, u), lerp(-82, -95, u)); tgt = V3(me[0], me[1], me[2]); }
    else { const u = ramp(t, JL, 52); pos = V3(lerp(3, 0, u), lerp(23, 22, u), lerp(-95, -99, u)); tgt = t < 49 ? V3(Math.sin(t * 1.3) * 6, R1H, -92 + Math.cos(t) * 3) : V3(Math.sin(t * 1.5) * 8, R2H, -110); }
    aimHeli(pos, tgt, on); HELI.userData.rot.rotation.y = t * 31; HELI.userData.tr.rotation.x = t * 43; }
}
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  if (BLOCK[0].tPass === undefined) BLOCK.forEach((b) => { b.tIn = timeAtZ(b.zk + 3.2); b.tPass = timeAtZ(b.zk + 0.45); });
  const s = sceneAt(t); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updateWorld(t, s); updatePeople(t, s); hands(t, s); CAM.updateMatrixWorld(true);
  const src = render3D();
  const spd = isPov(s) ? runK(t) * 0.55 + (t > T.spring && t < 43.55 ? 0.6 : 0) + (t > J2() && t < J2L() ? 0.5 : 0) : 0;
  composite(src, { tint: s.n === "slowmo" ? "rgba(120,160,255,0.22)" : "rgba(255,150,80,0.22)", vig: s.n === "slowmo" ? 0.6 : 0.45, soft: 0.1, bloom: 0.38, blur: 9, mid0: 0.28, mid1: 0.78, speed: spd, gray: s.n === "cctv" });
  screen(); if (s.n === "cctv") cctvHud(t);
  // Flashs: Schläge, Landung, Schnitte, Scheinwerfer
  for (const [t0, k, d] of [[PI_(), 0.55, 0.18], [UI_(), 0.55, 0.18], [JL, 0.3, 0.2], [T.eil, 0.35, 0.25], [T.verd, 0.3, 0.25]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  WHITE = Math.max(WHITE, 0.55 * bump(t, 40.12, 40.25, 40.3, 40.42));
  for (const c of [T.j1, T.s6, T.hub, 41.6, 43.55, JL, 49.0, T.s13]) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  RED = Math.max(0.5 * pulse(t, PI_(), 0.02, 0.5), 0.4 * pulse(t, T.g1 + 0.1, 0.02, 0.6), 0.35 * pulse(t, UI_(), 0.02, 0.5), 0.45 * pulse(t, JL, 0.02, 0.6), 0.25 * bump(t, T.dreh, T.dreh + 0.4, T.renn, T.renn + 0.5) * (0.6 + 0.4 * Math.sin(t * 12)));
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150); g.addColorStop(0, "rgba(255,0,0,0)"); g.addColorStop(1, `rgba(200,0,0,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t, s);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
