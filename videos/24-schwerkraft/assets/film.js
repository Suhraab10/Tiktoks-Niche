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
// Runde Cartoon-Menschen (glatte Kapseln/Kugeln, menschlichere Proportionen, etwas größer)
const SM = new Map();
function MATS(col, o = {}) { const k = col + JSON.stringify(o); if (!SM.has(k)) SM.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, metalness: 0, ...o })); return SM.get(k); }
const PG = { sph: new THREE.SphereGeometry(1, 14, 10), hemi: new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.55), cap: new THREE.CapsuleGeometry(1, 1, 4, 10), cyl: new THREE.CylinderGeometry(1, 1, 1, 10), tor: new THREE.TorusGeometry(1, 0.32, 6, 12) };
function PM(geo, m, sx, sy, sz, x, y, z, par, rx = 0, rz = 0) { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; }
const CGC = new Map(); function capGeo(r, mid) { const k = r.toFixed(3) + "/" + mid.toFixed(3); if (!CGC.has(k)) CGC.set(k, new THREE.CapsuleGeometry(r, mid, 4, 10)); return CGC.get(k); }
function capsule(m, r, L, par, x, yTop, z, sx = 1, sz = 1) { const mid = Math.max(0.001, L - 2 * r), o = new THREE.Mesh(capGeo(r, mid), m); o.scale.set(sx, 1, sz); o.position.set(x, yTop - L / 2, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const MOUTHG = new THREE.SphereGeometry(1, 10, 6); MOUTHG.scale(0.04, 0.012, 0.012);
function person(i, o = {}) { const g = new THREE.Group(), sk = MATS(o.skin || SKINS[i % 6]), topC = o.top || CLO[Math.floor(rnd(i, 2) * 10)], top = MATS(topC), topD = MATS(shade(topC, 0.82)), pa = MATS(o.pants || PANTS[Math.floor(rnd(i, 3) * 5)]), hcol = o.hair || HAIR[Math.floor(rnd(i, 4) * 5)], hc = MATS(hcol);
  const bw = 0.92 + rnd(i, 7) * 0.22; // Statur
  // Beine (Pivot an der Hüfte)
  const legs = [-0.12, 0.12].map((x) => { const p = new THREE.Group(); p.position.set(x * bw, 0.95, 0); capsule(pa, 0.105, 0.55, p, 0, 0.06, 0); capsule(pa, 0.085, 0.5, p, 0, -0.42, 0.01); PM(PG.sph, MATS(o.boots || "#3a3a40"), 0.1, 0.075, 0.15, 0, -0.88, 0.05, p); g.add(p); return p; });
  // Becken + Oberkörper (Winterjacke, rundlich)
  PM(PG.sph, pa, 0.2 * bw, 0.13, 0.15, 0, 0.98, 0, g);
  PM(PG.cap, top, 0.2 * bw * 1.15, 0.2, 0.16, 0, 1.27, 0, g); // Kapsel r=1, Länge 1 → skaliert
  PM(PG.sph, top, 0.24 * bw, 0.2, 0.17, 0, 1.42, 0, g); // Schulterpartie
  PM(PG.cyl, topD, 0.012, 0.42, 0.012, 0, 1.25, 0.165, g); // Reißverschluss
  // Arme (Pivot an der Schulter)
  const arms = [-1, 1].map((sd) => { const p = new THREE.Group(); p.position.set(sd * 0.27 * bw, 1.47, 0); capsule(top, 0.075, 0.36, p, 0, 0.04, 0); const lo = new THREE.Group(); lo.position.set(0, -0.28, 0); lo.rotation.x = -0.12; p.add(lo); capsule(top, 0.068, 0.32, lo, 0, 0.02, 0); PM(PG.tor, topD, 0.06, 0.06, 0.06, 0, -0.27, 0, lo, Math.PI / 2); PM(PG.sph, sk, 0.052, 0.06, 0.048, 0, -0.32, 0.01, lo); g.add(p); return p; });
  if (o.coat) PM(PG.cap, MATS("#f4f6f8"), 0.27 * bw, 0.3, 0.19, 0, 1.12, 0, g);
  // Hals + Kopf (rund, etwas groß – Cartoon)
  PM(PG.cyl, sk, 0.065, 0.12, 0.065, 0, 1.57, 0, g);
  const head = new THREE.Group(); head.position.set(0, 1.76, 0); g.add(head);
  PM(PG.sph, sk, 0.165, 0.18, 0.16, 0, 0, 0, head);
  for (const sd of [-1, 1]) PM(PG.sph, sk, 0.03, 0.045, 0.025, sd * 0.163, 0, -0.005, head);
  PM(PG.sph, MATS(shade(o.skin || SKINS[i % 6], 0.93)), 0.03, 0.028, 0.03, 0, -0.01, 0.16, head); // Nase
  const eyes = []; for (const ex of [-0.058, 0.058]) { const e = new THREE.Group(); e.position.set(ex, 0.035, 0.135); head.add(e); PM(PG.sph, MATS("#ffffff", { roughness: 0.3 }), 0.035, 0.042, 0.022, 0, 0, 0, e); PM(PG.sph, MATS("#1a1414", { roughness: 0.2 }), 0.019, 0.024, 0.01, 0, -0.004, 0.017, e); PM(PG.sph, MATS("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 }), 0.006, 0.006, 0.004, 0.006, 0.006, 0.026, e); eyes.push(e);
    PM(PG.cap, hc, 0.012, 0.03, 0.012, ex * 1.05, 0.1, 0.145, head, 0, Math.PI / 2 + (ex < 0 ? -0.15 : 0.15)); }
  for (const sd of [-1, 1]) PM(PG.sph, MATS("#e8838a", { transparent: true, opacity: 0.45 }), 0.03, 0.018, 0.01, sd * 0.09, -0.04, 0.138, head);
  const mouth = PM(MOUTHG, MATS("#5a1f1f"), 1, 1, 1, 0, -0.085, 0.14, head);
  // Haare: Kappe über dem Hinterkopf
  PM(PG.hemi, hc, 0.175, 0.19, 0.172, 0, 0.0, -0.012, head, -0.35);
  if (o.bun) PM(PG.sph, hc, 0.07, 0.07, 0.07, 0, 0.17, -0.1, head);
  if (o.long) PM(PG.cap, hc, 0.15, 0.13, 0.07, 0, -0.08, -0.1, head);
  if (o.beard) { PM(PG.hemi, hc, 0.15, 0.09, 0.145, 0, -0.06, 0.012, head, Math.PI); }
  const tears = []; if (o.tears) for (const ex of [-0.058, 0.058]) { const tr = PM(PG.sph, MATS("#9fd8ff", { emissive: "#6ab8ff", emissiveIntensity: 0.6 }), 0.012, 0.035, 0.008, ex, -0.03, 0.15, head); tr.visible = false; tears.push(tr); }
  return { g, legs, arms, head, eyes, mouth, tears, i }; }

function person2(i, o = {}) { const p = person(i, o);
  if (o.hat) { const hm = MATS(o.hat), h2 = MATS(o.hat2 || "#f4f2ee"); PM(PG.hemi, hm, 0.182, 0.2, 0.18, 0, 0.03, -0.005, p.head, -0.12); PM(PG.tor, h2, 0.165, 0.165, 0.11, 0, 0.055, -0.005, p.head, Math.PI / 2 - 0.12); PM(PG.sph, h2, 0.055, 0.055, 0.055, 0, 0.235, -0.03, p.head); }
  if (o.scarf) { const sm = MATS(o.scarf); PM(PG.tor, sm, 0.1, 0.1, 0.12, 0, 1.58, 0, p.g, Math.PI / 2); PM(PG.cap, sm, 0.04, 0.05, 0.015, 0.06, 1.45, 0.15, p.g, 0, 0.12); }
  if (o.guenther) { const hc = MATS(o.hair || "#a9a9a9"), gm = MATS(o.hatC || "#3fa83a"), bd = MATS("#1a1a1a");
    for (const sd of [-1, 1]) PM(PG.sph, hc, 0.08, 0.03, 0.035, sd * 0.05, -0.05, 0.152, p.head, 0, sd * 0.22); // grauer Schnauzer
    for (const sd of [-1, 1]) PM(PG.cap, hc, 0.016, 0.03, 0.014, sd * 0.06, 0.105, 0.148, p.head, 0, Math.PI / 2 + sd * 0.1); // buschige Brauen
    const h = new THREE.Group(); h.position.set(0, 0.13, -0.005); h.rotation.set(-0.08, 0, 0.06); p.head.add(h); p.hatG = h; // grüner Hut
    PM(PG.cyl, gm, 0.29, 0.016, 0.28, 0, 0, 0, h); PM(PG.cyl, gm, 0.168, 0.13, 0.165, 0, 0.07, 0, h); PM(PG.cyl, bd, 0.171, 0.035, 0.168, 0, 0.03, 0, h); PM(PG.cyl, MATS(shade(o.hatC || "#3fa83a", 0.85)), 0.13, 0.012, 0.128, 0, 0.13, 0, h); }
  return p; }
// Günther – wiederkehrender Charakter (Opa, grauer Schnauzer, grüner Hut, schlicht grünes Outfit)
const GUENTHER_OPT = { top: "#4a8a3c", pants: "#3b6c30", hair: "#a9a9a9", skin: "#e8b48e", boots: "#5a3a22", guenther: true };

function posePerson(p, t, mode, k = 1) {
  const g = p.g; g.rotation.x = g.rotation.z = 0; p.legs.forEach((l) => l.rotation.set(0, 0, 0)); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0);
  const ph = t * 6 + p.i * 1.7;
  if (mode === "dance") { const b = Math.abs(Math.sin(ph * 0.7)); g.position.y = b * 0.12; p.arms[0].rotation.x = -2.6 - Math.sin(ph) * 0.4; p.arms[1].rotation.x = -2.6 + Math.sin(ph) * 0.4; p.arms[0].rotation.z = -0.3; p.arms[1].rotation.z = 0.3; p.legs[0].rotation.x = b * 0.3; p.head.rotation.x = Math.sin(ph * 0.7) * 0.15; return; }
  if (mode === "swim") { g.position.y = -1.25 + Math.sin(ph * 0.5) * 0.05; p.arms[0].rotation.x = -1.4 + Math.sin(ph) * 0.6; p.arms[1].rotation.x = -1.4 - Math.sin(ph) * 0.6; return; }
  if (mode === "walk" || mode === "run") { const f = mode === "run" ? 1.8 : 1, a = Math.sin(ph * f) * (mode === "run" ? 0.9 : 0.45) * k; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; g.position.y = Math.abs(Math.cos(ph * f)) * 0.05; return; }
  if (mode === "sit") { p.legs.forEach((l) => (l.rotation.x = -1.5)); g.position.y = -0.4; return; }
  g.position.y = 0; p.arms[0].rotation.z = -0.08 + Math.sin(t * 1.3 + p.i) * 0.04; p.arms[1].rotation.z = 0.08;
}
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
// ==================== Welt 24: Alexanderplatz – Fernsehturm, Straße, Spree, schwebende Objekte ====================
const CITY = new THREE.Group(); SC.add(CITY);
const FACMS = [];
function facade2(base, seed) { const win = (c, x, y) => { const r = rnd(x * 7 + y + seed, 9); c.fillStyle = r < 0.15 ? "#5a6a80" : r < 0.6 ? "#9ec2e6" : "#cfe2f4"; c.fillRect(x, y, 24, 22); c.fillStyle = "#ffffff55"; c.fillRect(x + 2, y + 2, 6, 18); c.fillStyle = "#f4f2ee"; c.fillRect(x - 3, y + 22, 30, 4); };
  const map = ctex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = rnd(i + seed, 1) < 0.5 ? "#00000010" : "#ffffff12"; c.fillRect(rnd(i + seed, 2) * w, rnd(i + seed, 3) * h, 10, 4); } for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y); });
  map.wrapS = map.wrapT = THREE.RepeatWrapping; return { map }; }
const FAC2 = ["#e8c07a", "#9ec6a8", "#e89a86", "#a8b8e0", "#f0e0b0", "#c8a0d0", "#f2f0ea", "#8ad0d0"].map((b, i) => facade2(b, i * 131));
function facMat(k, r1, r2) { const F = FAC2[k % FAC2.length], m = F.map.clone(); m.needsUpdate = true; m.repeat.set(r1, r2); const M = new THREE.MeshStandardMaterial({ map: m, roughness: 0.85 }); FACMS.push(M); return M; }
const ROOFM = MAT("#6a6a72");
function blk(x0, x1, z0, z1, h, k, par = CITY) { const w = x1 - x0, d = z0 - z1; const mw = facMat(k, w / 8, h / 16), md = facMat(k + 3, d / 8, h / 16);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, ROOFM, ROOFM, mw, mw]); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; par.add(b); return b; }
function bld(x0, x1, z0, z1, h, k) { blk(x0, x1, z0, z1, h, k); BOX(x1 - x0 + 0.5, 0.6, z0 - z1 + 0.5, MAT("#4a4650"), (x0 + x1) / 2, h + 0.3, (z0 + z1) / 2, CITY); if (rnd(k, 44) < 0.6) BOX(3, 2.5, 3, MAT("#8a8a92"), lerp(x0 + 3, x1 - 3, rnd(k, 45)), h + 1.6, lerp(z1 + 3, z0 - 3, rnd(k, 46)), CITY); }
const BGM = FAC2.map((F) => { const m = F.map.clone(); m.needsUpdate = true; m.repeat.set(3, 4); return new THREE.MeshStandardMaterial({ map: m, roughness: 0.85 }); });
function bgb(x, z, w, d, h, k) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [BGM[k % 8], BGM[k % 8], ROOFM, ROOFM, BGM[(k + 3) % 8], BGM[(k + 3) % 8]]); b.position.set(x, h / 2, z); CITY.add(b); }
// ---------- Boden: Platz (Steinplatten), Straße, Kai, Spree ----------
const PAVE = ctex(256, 256, (c, w, h) => { c.fillStyle = "#8f8a82"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = rnd(x + y * 9, 3) < 0.5 ? "#aaa49a" : "#9a948a"; c.fillRect(x + 1, y + 1, 30, 30); } });
PAVE.wrapS = PAVE.wrapT = THREE.RepeatWrapping; PAVE.repeat.set(60, 60);
const GROUND = PLANE(600, 600, new THREE.MeshStandardMaterial({ map: PAVE, roughness: 0.8 }), CITY, -40, 0, -20, 0, -Math.PI / 2);
{ const t = ctex(256, 512, (c, w, h) => { c.fillStyle = "#3c3c44"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#44444c" : "#36363e"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } c.fillStyle = "#f4f2ea"; for (const x of [0.25, 0.75]) for (let y = 0; y < h; y += 64) c.fillRect(x * w - 3, y, 6, 36); c.fillStyle = "#f2c230"; c.fillRect(w / 2 - 5, 0, 4, h); c.fillRect(w / 2 + 2, 0, 4, h); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 25); const r = PLANE(14, 500, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), CITY, 32, 0.02, 0, 0, -Math.PI / 2); }
BOX(5, 0.18, 500, MAT("#b8b4ac"), 41.5, 0.09, 0, CITY); BOX(4, 0.4, 500, MAT("#8a8478"), 46, 0.2, 0, CITY);
// Spree: Kanal mit Mauern, Wasser sinkt, wenn das Wasser abhebt
BOX(24, 0.2, 500, MAT("#4a4438"), 60, -5, 0, CITY); for (const x of [48, 72]) BOX(0.8, 5.4, 500, MAT("#7a746a"), x, -2.5, 0, CITY);
BOX(6, 0.4, 500, MAT("#8a8478"), 75, 0.2, 0, CITY);
const WATERM = new THREE.MeshStandardMaterial({ color: "#2f6f9a", roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.92 });
const WATER = PLANE(23.2, 500, WATERM, CITY, 60, -1.2, 0, 0, -Math.PI / 2);
// Gebäude
for (let z = 60; z > -110; ) { const d = 14 + rnd(z, 3) * 10; bld(-92, -50, z, z - d, 28 + rnd(z, 4) * 26, Math.abs(Math.round(z))); z -= d; }
for (let x = -50; x < 22; ) { const w = 14 + rnd(x, 5) * 10; bld(x, Math.min(22, x + w), 82, 50, 26 + rnd(x, 6) * 22, Math.abs(Math.round(x)) + 2); x += w; }
for (let x = -50; x < 22; ) { const w = 16 + rnd(x, 7) * 10; bld(x, Math.min(22, x + w), -76, -110, 30 + rnd(x, 8) * 30, Math.abs(Math.round(x)) + 5); x += w; }
for (let z = 90; z > -150; ) { const d = 16 + rnd(z, 9) * 10; bld(79, 104, z, z - d, 24 + rnd(z, 10) * 24, Math.abs(Math.round(z)) + 1); z -= d; }
bld(-40, 22, -110, -150, 70, 7); bld(-46, -12, 120, 82, 64, 3);
{ let k = 0; for (let gx = -340; gx <= 420; gx += 30) for (let gz = -360; gz <= 320; gz += 30) { if (gx > -100 && gx < 112 && gz > -160 && gz < 130) continue; k++; const w = 16 + rnd(k, 1) * 9, d = 16 + rnd(k, 2) * 9, h = 14 + rnd(k, 3) * 30 + (rnd(k, 4) < 0.08 ? 45 : 0); bgb(gx + rnd(k, 5) * 4, gz + rnd(k, 6) * 4, w, d, h, k); } }
// ---------- Fernsehturm ----------
const FTC = [-20, -32]; const FTR = (y) => 7.8 - 3.6 * clamp(y / 200);
const FTURM = new THREE.Group(); FTURM.position.set(FTC[0], 0, FTC[1]); CITY.add(FTURM);
{ const ft = ctex(256, 256, (c, w, h) => { c.fillStyle = "#cfc9bd"; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = rnd(i, 61) < 0.5 ? "#00000010" : "#ffffff14"; c.fillRect(rnd(i, 62) * w, rnd(i, 63) * h, 6, 3); } c.fillStyle = "#9a948a"; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 3); for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 2, h); c.fillStyle = "#b8b2a6"; c.fillRect(0, 120, w, 14); }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(6, 60);
  const cm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.75 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 7.8, 200, 40), cm); sh.position.y = 100; sh.castShadow = sh.receiveShadow = true; FTURM.add(sh);
  for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(FTR(40 + k * 50) + 0.15, FTR(40 + k * 50) + 0.15, 0.6, 28), MAT("#c8c4bc", { flatShading: false })); r.position.y = 40 + k * 50; FTURM.add(r); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(16, 40, 24), MAT("#b8bcc8", { metalness: 0.65, roughness: 0.28, flatShading: false })); ball.position.y = 212; FTURM.add(ball);
  for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283; BOX(3.0, 2.4, 0.3, MAT("#2a3040", { roughness: 0.1, metalness: 0.6 }), Math.sin(a) * 15.5, 215, Math.cos(a) * 15.5, FTURM).rotation.y = a; }
  const top = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 14, 20), MAT("#d8d4cc", { flatShading: false })); top.position.y = 234; FTURM.add(top);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2, 110, 10), MAT("#e8e4dc", { flatShading: false })); ant.position.y = 295; FTURM.add(ant);
  for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(2.2 - k * 0.2, 2.2 - k * 0.2, 4, 10), MAT(k % 2 ? "#f4f2ee" : "#d8302a", { flatShading: false })); r.position.y = 250 + k * 8; FTURM.add(r); }
  // Pavillon mit Faltdach
  const pv = new THREE.Mesh(new THREE.CylinderGeometry(17, 18, 6, 12, 1, true), MAT("#7aa8c8", { roughness: 0.15, metalness: 0.5, side: THREE.DoubleSide })); pv.position.y = 3; FTURM.add(pv);
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, f = new THREE.Mesh(new THREE.ConeGeometry(4.6, 4.5, 3), MAT("#f2f0ea")); f.position.set(Math.sin(a) * 15.5, 7.6, Math.cos(a) * 15.5); f.rotation.y = a; FTURM.add(f); }
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(15, 17.5, 0.6, 12), MAT("#e8e4dc")); rf.position.y = 6.2; FTURM.add(rf); }
// ---------- Weltzeituhr, Brunnen, Laternen, Bäume, Kioske ----------
{ const g = new THREE.Group(); g.position.set(12, 0, -8); CITY.add(g); BOX(3.2, 0.5, 3.2, MAT("#8a8a92"), 0, 0.25, 0, g); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 5, 12), MAT("#b8b8c0", { metalness: 0.6, roughness: 0.3, flatShading: false })); c.position.y = 2.7; g.add(c);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.4, 24, 1, true), new THREE.MeshStandardMaterial({ map: ctex(512, 64, (cx, w, h) => { const C = ["#e8b23a", "#2e7fc2", "#d94a3a", "#2aa36b", "#f4f2ee", "#8a5ab0"]; for (let i = 0; i < 24; i++) { cx.fillStyle = C[i % 6]; cx.fillRect(i * w / 24, 0, w / 24 + 1, h); cx.fillStyle = "#1a1a1a"; cx.font = "900 20px Nunito"; cx.fillText(String((i + 1) % 24), i * w / 24 + 4, 40); } }), side: THREE.DoubleSide })); ring.position.y = 5.6; g.add(ring);
  const sp = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), MAT("#d8d8e0", { metalness: 0.7, flatShading: false })); sp.position.y = 7.6; g.add(sp); for (let k = 0; k < 3; k++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.9 + k * 0.35, 0.03, 6, 24), MAT("#d8d8e0", { metalness: 0.7 })); o.position.y = 7.6; o.rotation.set(k * 0.9, k, 0); g.add(o); } }
const FOUNT = [-4, 22]; { const g = new THREE.Group(); g.position.set(FOUNT[0], 0, FOUNT[1]); CITY.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.3, 0.7, 28), MAT("#a89a8a")); b.position.y = 0.35; g.add(b);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.1, 28), WATERM); w.position.y = 0.6; g.add(w); g.userData.w = w; const col = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.4, 3.2, 12), MAT("#9a7a5a", { metalness: 0.5 })); col.position.y = 1.9; g.add(col); var FOUNTW = w; }
const LAMPS = []; for (const [x, z] of [[7.6, 5.6], [-8, 6], [-14, -10], [4, -14], [18, 14], [18, -20], [-24, 18], [-36, -6], [10, 30], [-16, 36], [22, 40], [22, -42]]) { BOX(0.16, 6, 0.16, MAT("#2a2a30"), x, 3, z, CITY); BOX(0.8, 0.3, 0.8, MAT("#2a2a30"), x, 6.05, z, CITY); LAMPS.push(BOX(0.6, 0.2, 0.6, EMI("#fff4d8", 0.6), x, 5.85, z, CITY)); }
const L0 = [7.6, 5.6];
function treeR(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); CITY.add(g); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 3, 8), MAT("#6a4a32")); tr.position.y = 1.5; tr.castShadow = true; g.add(tr); for (const [dx, dy, dz, r] of [[0, 4.2, 0, 1.9], [0.9, 3.6, 0.4, 1.3], [-0.8, 3.7, -0.3, 1.4], [0.2, 5.2, -0.2, 1.2]]) { const c = new THREE.Mesh(PG.sph, MATS("#4f9a4a")); c.scale.setScalar(r); c.position.set(dx, dy, dz); c.castShadow = true; g.add(c); } return g; }
for (let z = -66; z < 60; z += 12) treeR(23.2, z, 0.95 + rnd(z, 1) * 0.2); for (let z = -120; z < 120; z += 14) treeR(76.5, z, 0.9);
function kiosk(x, z, ry, label, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; CITY.add(g); BOX(4, 2.6, 2.6, MAT("#f2ece0"), 0, 1.3, 0, g); BOX(4.4, 0.3, 3.4, MAT(col), 0, 2.75, 0.3, g); BOX(3.4, 0.9, 0.05, MAT("#9ec2e6", { roughness: 0.1 }), 0, 1.6, 1.31, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }); BOX(4, 0.9, 0.08, new THREE.MeshBasicMaterial({ map: t }), 0, 3.4, 1.2, g); return g; }
kiosk(-12, 30, Math.PI, "CURRYWURST", "#d33a2a"); kiosk(16, 22, -Math.PI / 2, "SPÄTI", "#2a6ad3"); kiosk(-30, 8, Math.PI / 2, "DÖNER", "#e8a02a");
// ---------- Großbildschirm (Eilmeldung) an der Westfassade ----------
function newsDraw(c, w, h, mode, flash) { const s = w / 512; c.textAlign = "center"; c.textBaseline = "middle";
  if (mode === 0) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1a5aa8"); g.addColorStop(1, "#06122a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = `900 ${100 * s}px Nunito`; c.fillText("GUTEN MORGEN", w / 2, h * 0.42); c.fillStyle = "#ffd21a"; c.font = `900 ${44 * s}px Nunito`; c.fillText("BERLIN · 08:14 · 21°C", w / 2, h * 0.68); return; }
  c.fillStyle = flash ? "#3a0608" : "#14060a"; c.fillRect(0, 0, w, h); c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 96 * s); c.fillStyle = "#fff"; c.font = `900 ${66 * s}px Nunito`; c.fillText("EILMELDUNG", w / 2, 52 * s);
  c.font = `900 ${70 * s}px Nunito`; c.fillText("SCHWERKRAFT", w / 2, h * 0.42); c.fillText("AUSGEFALLEN", w / 2, h * 0.42 + 76 * s); c.fillStyle = "#ffd21a"; c.font = `900 ${40 * s}px Nunito`; c.fillText("HALTEN SIE SICH FEST!", w / 2, h - 50 * s); c.strokeStyle = "#e3262b"; c.lineWidth = 14 * s; c.strokeRect(7 * s, 7 * s, w - 14 * s, h - 14 * s); }
const NEWS = (() => { const w = 26, h = 15, tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => newsDraw(c, cw, ch, 0, 0)); const g = new THREE.Group(); g.position.set(-49.6, 26, 2); g.rotation.y = Math.PI / 2; CITY.add(g); BOX(w + 0.8, h + 0.8, 0.4, MAT("#121218"), 0, 0, -0.22, g); g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }))); return { tex, g, state: -1 }; })();
function setNews(mode, flash) { const st = mode * 2 + (flash ? 1 : 0); if (NEWS.state === st) return; NEWS.state = st; redraw(NEWS.tex, (c, w, h) => newsDraw(c, w, h, mode, flash)); }
// ---------- Schwebende Objekte ----------
const ALL = [], FLO = [];
// gemeinsame Schwebe-Bahn: steigt ab tl mit vy, dreht sich, fällt ab TF zurück (Landung mit Staubwolke)
function floater(g, x, y, z, o = {}) { const i = FLO.length; const f = { g, x, y, z, ry: o.ry ?? 0, tl: o.tl ?? 6.4 + rnd(i, 1) * 1.6, vy: o.vy ?? 0.3 + rnd(i, 2) * 0.9, cap: o.cap ?? 60, dx: o.dx ?? (rnd(i, 3) - 0.5) * 0.4, dz: o.dz ?? (rnd(i, 4) - 0.5) * 0.4, w: o.w ?? [(rnd(i, 5) - 0.5) * 0.5, (rnd(i, 6) - 0.5) * 0.5, (rnd(i, 7) - 0.5) * 0.5], drive: o.drive ?? 0, kind: o.kind || "obj", land: o.land ?? [0, 0], big: o.big ?? 1, i }; FLO.push(f); return f; }
// Autos (rundliche Karosserie) + Busse
const CARC = ["#d94a3a", "#2e7fc2", "#f4f2ee", "#1d1d24", "#e6b23a", "#2aa36b", "#8a8a92", "#e86a9a", "#f08a3a"];
function carR(col) { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.35, metalness: 0.3 }), gl = MATS("#1e2a3a", { roughness: 0.08, metalness: 0.6 });
  PM(PG.cap, body, 0.95, 0.75, 0.55, 0, 0.62, 0, g, Math.PI / 2); PM(PG.sph, gl, 0.78, 0.5, 1.15, 0, 1.08, -0.15, g); PM(PG.sph, body, 0.8, 0.38, 1.2, 0, 1.12, -0.15, g).scale.set(0.82, 0.42, 1.05);
  for (const [wx, wz] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) PM(PG.cyl, MATS("#141418"), 0.36, 0.26, 0.36, wx, 0.36, wz, g, 0, Math.PI / 2);
  for (const sx of [-0.55, 0.55]) { PM(PG.sph, MATS("#fff6d8", { emissive: "#fff6d8", emissiveIntensity: 0.6 }), 0.16, 0.1, 0.05, sx, 0.72, -2.18, g); PM(PG.sph, MATS("#ff3a2a", { emissive: "#ff2a1a", emissiveIntensity: 0.5 }), 0.15, 0.09, 0.05, sx, 0.78, 2.18, g); } return g; }
function busR(col = "#f2c230", label = "M48") { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.4, metalness: 0.2 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.55, 3.0, 11.5), body); b.position.y = 1.85; b.castShadow = true; g.add(b); for (const sx of [-1, 1]) { const w = BOX(0.05, 1.1, 10.2, MATS("#1e2a3a", { roughness: 0.08, metalness: 0.5 }), sx * 1.29, 2.4, 0.2, g); }
  BOX(2.3, 1.2, 0.05, MATS("#1e2a3a", { roughness: 0.08, metalness: 0.5 }), 0, 2.3, -5.76, g); BOX(2.58, 0.25, 11.55, MATS("#2a2a30"), 0, 0.42, 0, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = "#111"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffb02a"; c.font = "900 44px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label + " ALEX", w / 2, h / 2 + 2); }); BOX(1.8, 0.4, 0.05, new THREE.MeshBasicMaterial({ map: t }), 0, 3.05, -5.78, g);
  for (const z of [-3.8, 3.6]) for (const sx of [-1.1, 1.1]) PM(PG.cyl, MATS("#141418"), 0.5, 0.32, 0.5, sx, 0.5, z, g, 0, Math.PI / 2); return g; }
const CARS = [];
for (const [lx, dir] of [[27.5, 1], [30.5, 1], [33.5, -1], [36.5, -1]]) for (let z = -100; z < 100; z += 11 + rnd(lx * 9 + z, 1) * 9) { const g = carR(CARC[Math.floor(rnd(lx + z * 3, 2) * 9)]); const f = floater(g, lx, 0, z, { ry: dir > 0 ? Math.PI : 0, drive: dir * (9 + rnd(z, 3) * 3), vy: 0.35 + rnd(lx + z, 4) * 1.0, kind: "car", land: [rnd(z, 5) < 0.3 ? Math.PI : 0, (rnd(z, 6) - 0.5) * 0.3] }); CARS.push(f); }
const BUSES = [[30.5, 30, 1, "M48"], [33.5, -24, -1, "TXL"], [27.5, -60, 1, "200"]].map(([x, z, d, l]) => floater(busR("#f2c230", l), x, 0, z, { ry: d > 0 ? Math.PI : 0, drive: d * 8, vy: 0.5 + rnd(z, 7) * 0.4, kind: "bus", w: [0.06, 0.12, -0.05] }));
// Kleinkram auf dem Platz: Bänke, Mülleimer, Fahrräder, Roller, Blumenkübel
function benchR() { const g = new THREE.Group(); CITY.add(g); BOX(1.8, 0.08, 0.5, MAT("#8a5a3a"), 0, 0.45, 0, g); BOX(1.8, 0.4, 0.06, MAT("#8a5a3a"), 0, 0.75, -0.24, g); for (const sx of [-0.8, 0.8]) BOX(0.08, 0.45, 0.5, MAT("#2a2a30"), sx, 0.22, 0, g); return g; }
function bin() { const g = new THREE.Group(); CITY.add(g); PM(PG.cyl, MATS("#e8762a"), 0.3, 0.9, 0.3, 0, 0.45, 0, g); return g; }
function bike() { const g = new THREE.Group(); CITY.add(g); for (const z of [-0.5, 0.5]) PM(PG.tor, MATS("#1a1a1e"), 0.33, 0.33, 0.33, 0, 0.36, z, g, 0, 0).rotation.y = Math.PI / 2; BOX(0.05, 0.05, 1.0, MAT(CARC[FLO.length % 9]), 0, 0.6, 0, g).rotation.x = 0.3; BOX(0.05, 0.5, 0.05, MAT("#1a1a1e"), 0, 0.75, -0.4, g); BOX(0.5, 0.04, 0.04, MAT("#1a1a1e"), 0, 1.0, -0.4, g); return g; }
function planterR() { const g = new THREE.Group(); CITY.add(g); BOX(1, 0.7, 1, MAT("#9a8a7a"), 0, 0.35, 0, g); PM(PG.sph, MATS("#4f9a4a"), 0.6, 0.5, 0.6, 0, 0.9, 0, g); return g; }
const SMALL = []; for (let k = 0; k < 46; k++) { const x = -44 + rnd(k, 11) * 66, z = -64 + rnd(k, 12) * 106; if (Math.hypot(x - FTC[0], z - FTC[1]) < 20 || Math.hypot(x - 6, z - 8) < 8) continue; const t = k % 4, g = [benchR, bin, bike, planterR][t](); SMALL.push(floater(g, x, 0, z, { ry: rnd(k, 13) * 6, vy: 0.4 + rnd(k, 14) * 1.1, w: [(rnd(k, 15) - 0.5) * 1.2, (rnd(k, 16) - 0.5) * 1.2, (rnd(k, 17) - 0.5) * 1.2] })); }
// Wasserblasen: Brunnen (nah) + Spree (weit)
const BLOBM = new THREE.MeshStandardMaterial({ color: "#4aa6e0", roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.62, emissive: "#1a4a7a", emissiveIntensity: 0.25, flatShading: false });
const BLOBG = new THREE.SphereGeometry(1, 20, 14);
const BLOBS = []; function blob(x, y, z, r, t0, vy, o = {}) { const m = new THREE.Mesh(BLOBG, BLOBM); m.visible = false; SC.add(m); const b = { m, x, y, z, r, t0, vy, dx: o.dx ?? 0, dz: o.dz ?? 0, cap: o.cap ?? 50, i: BLOBS.length }; BLOBS.push(b); return b; }
for (let k = 0; k < 10; k++) blob(FOUNT[0] + (rnd(k, 21) - 0.5) * 8, 0.6, FOUNT[1] + (rnd(k, 22) - 0.5) * 8, 0.35 + rnd(k, 23) * 0.6, 6.5 + rnd(k, 24) * 1.5, 0.6 + rnd(k, 25) * 1.6, { dx: -0.25 + rnd(k, 26) * 0.2, dz: -0.9 - rnd(k, 27) * 0.6 });
for (let k = 0; k < 46; k++) blob(50 + rnd(k, 31) * 20, -1.5, -110 + rnd(k, 32) * 200, 1.6 + rnd(k, 33) * 4.5, 24.85 + rnd(k, 34) * 2.2, 3 + rnd(k, 35) * 5, { cap: 26 + rnd(k, 36) * 30, dx: -0.05 - rnd(k, 37) * 0.2 });
for (let k = 0; k < 14; k++) blob(4 + rnd(k, 41) * 16, 14 + rnd(k, 42) * 12, -2 + rnd(k, 43) * 20, 0.4 + rnd(k, 44) * 1.1, 24.9 + rnd(k, 45) * 1.6, 0, { dx: (rnd(k, 46) - 0.5) * 0.6, dz: (rnd(k, 47) - 0.5) * 0.6 });
// Staub-/Spritz-Wolken (Landungen)
const PUFFT = ctex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.5, "rgba(240,240,240,0.55)"); g.addColorStop(1, "rgba(240,240,240,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const PUFFS = []; for (let k = 0; k < 70; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false, color: "#d8d0c4" })); s.visible = false; SC.add(s); PUFFS.push(s); }
// ---------- Menschen (Sommer) ----------
const mk = (i, o = {}, sc = 1) => { const p = person2(i, { boots: ["#2a2a30", "#f4f2ee", "#8a3a2a"][i % 3], ...o }); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); p.sc = sc; return p; };
const PEOPLE = []; { let n = 0, i = 0; while (n < 64) { i++; const x = -40 + rnd(i, 21) * 62, z = -60 + rnd(i, 22) * 104; if (Math.hypot(x - FTC[0], z - FTC[1]) < 20 || Math.hypot(x - 6, z - 8) < 3 || Math.hypot(x - FOUNT[0], z - FOUNT[1]) < 7) continue; const kid = rnd(i, 23) < 0.2; const p = mk(800 + i, { top: CLO[i % 10], hat: rnd(i, 24) < 0.15 ? CLO[(i + 4) % 10] : undefined }, kid ? 0.7 : 0.95 + rnd(i, 25) * 0.1); p.f = floater(p.g, x, 0, z, { ry: rnd(i, 26) * 6, vy: 0.08 + rnd(i, 27) * 0.22, cap: 3 + rnd(i, 28) * 5, kind: "person", w: [(rnd(i, 29) - 0.5) * 0.5, (rnd(i, 30) - 0.5) * 0.6, (rnd(i, 31) - 0.5) * 0.5] }); p.walk = rnd(i, 32) < 0.5; p.seed = 800 + i; PEOPLE.push(p); n++; } }
const KUMPEL = mk(77, { top: "#e6b23a", hat: "#2e7fc2", hat2: "#f4f2ee" }); KUMPEL.seed = 77;
const THIEF = mk(92, GUENTHER_OPT, 1.05); THIEF.seed = 92;
// ---------- Nachrichtenstudio (unter der Erde, y = -200) ----------
const STU = new THREE.Group(); STU.position.set(0, -200, 0); SC.add(STU);
BOX(40, 0.2, 40, MAT("#1a2440", { roughness: 0.35 }), 0, -0.1, 0, STU);
{ const tex = ctex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0b3a8a"); g.addColorStop(1, "#06183f"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(140,200,255,0.25)"; c.lineWidth = 3; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(w * 0.22, h * 0.5, 190, 190 * (1 - k / 7), 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(w * 0.22, h * 0.5, 190 * (1 - k / 7), 190, 0, 0, Math.PI * 2); c.stroke(); }
    for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(120,190,255,${0.05 + 0.05 * (k % 3)})`; c.fillRect(w * 0.55 + k * 30, 0, 12, h); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(0, 6, -7); STU.add(m); }
const NRT = new THREE.WebGLRenderTarget(640, 360); NRT.texture.colorSpace = THREE.SRGBColorSpace;
const NCAM = new THREE.PerspectiveCamera(50, 16 / 9, 0.5, 2000);
BOX(6.4, 3.8, 0.2, MAT("#0c0c12"), 0, 2.75, -5.9, STU);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.375), new THREE.MeshBasicMaterial({ map: NRT.texture, toneMapped: false })); m.position.set(0, 2.75, -5.78); STU.add(m); }
// Tisch
BOX(3.4, 0.08, 1.2, MAT("#f4f6fa", { roughness: 0.3 }), 0, 0.82, 0.15, STU); BOX(3.2, 0.78, 0.12, MAT("#0b3a8a"), 0, 0.4, 0.7, STU); BOX(3.2, 0.07, 0.13, MAT("#6ab8ff", { emissive: "#6ab8ff", emissiveIntensity: 1.2 }), 0, 0.62, 0.71, STU);
{ const L = new THREE.PointLight("#fff4e8", 40, 30, 1.6); L.position.set(0.5, 4.5, 5); STU.add(L); const L2 = new THREE.PointLight("#9fc8ff", 18, 20, 1.6); L2.position.set(-3, 3, -2); STU.add(L2); }
const ANCHOR = person2(305, { top: "#2c3e66", pants: "#2a2a30", hair: "#7a4228", skin: "#f2c9a8", long: true, boots: "#1a1a1a" }); ANCHOR.g.position.set(0, -0.3, -0.8); ANCHOR.legs.forEach((l) => (l.visible = false)); STU.add(ANCHOR.g);
PM(PG.sph, MATS("#f4f2ee"), 0.09, 0.12, 0.05, 0, 1.4, 0.13, ANCHOR.g); // Bluse
const MEFULL = person2(1, { ...ME_OPT, hat: "#c0392b", hat2: "#f4f2ee" }); MEFULL.g.rotation.order = "YXZ"; SC.add(MEFULL.g); MEFULL.g.visible = false;
// Spezial-Objekte entlang deines Wegs
const HC = [0, 1, 2, 3].map((k) => carR(["#2e7fc2", "#e86a9a", "#f4f2ee", "#d94a3a"][k]));
const BUSR = busR("#f2c230", "100"), BUS2 = busR("#f2c230", "M41");
// Handy (Bildschirm als Canvas)
const PHONET = ctex(256, 512, () => {}); let PHONES = -1;
function phoneDraw(mode, n) { const st = mode * 100 + n; if (PHONES === st) return; PHONES = st; redraw(PHONET, (c, w, h) => { c.textAlign = "center"; c.textBaseline = "middle";
  if (mode === 0) { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#3a2a8a"); g.addColorStop(1, "#e86a9a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 96px Nunito"; c.fillText("08:14", w / 2, h * 0.3); c.font = "900 26px Nunito"; c.fillText("Montag, 7. Juni", w / 2, h * 0.4); return; }
  c.fillStyle = n % 2 ? "#3a0608" : "#1a0406"; c.fillRect(0, 0, w, h); c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 90); c.fillStyle = "#fff"; c.font = "900 30px Nunito"; c.fillText("⚠ WARNUNG", w / 2, 46); c.font = "900 28px Nunito"; c.fillText("SCHWERKRAFT", w / 2, 150); c.fillText("ZURÜCK IN", w / 2, 186); c.fillStyle = "#ffd21a"; c.font = "900 170px Nunito"; c.fillText(String(n), w / 2, 330); c.fillStyle = "#fff"; c.font = "900 26px Nunito"; c.fillText("SEKUNDEN", w / 2, 440); }); }
phoneDraw(0, 0);
function phoneMesh() { const g = new THREE.Group(); const b = BOX(0.075, 0.155, 0.009, MATS("#141418"), 0, 0, 0, g); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.067, 0.142), new THREE.MeshBasicMaterial({ map: PHONET, toneMapped: false })); s.position.z = 0.0052; g.add(s); return g; }
const PHONE = phoneMesh(); SC.add(PHONE); PHONE.scale.setScalar(1.6);
// ---------- Hände (blauer Hoodie, Hautfarbe) ----------
const HANDS = new THREE.Group(); HANDS.scale.setScalar(0.85); CAM.add(HANDS);
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); HANDS.add(g); const sl = new THREE.Mesh(capGeo(0.055, 0.34), MATS(ME_OPT.top)); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0, 0.26); g.add(sl); PM(PG.tor, MATS("#24489a"), 0.056, 0.056, 0.07, 0, 0, 0.05, g); PM(PG.sph, MATS(ME_OPT.skin), 0.046, 0.026, 0.07, 0, -0.004, -0.04, g); for (let f = 0; f < 4; f++) PM(PG.cap, MATS(ME_OPT.skin), 0.011, 0.016, 0.011, (f - 1.5) * 0.02 * -sd, -0.002, -0.115, g, Math.PI / 2); PM(PG.cap, MATS(ME_OPT.skin), 0.013, 0.016, 0.013, sd * -0.05, 0.004, -0.06, g, Math.PI / 2, sd * 0.6); return { g, sd }; });
const HPHONE = phoneMesh(); HAND[1].g.add(HPHONE); HPHONE.position.set(0, 0.02, -0.1); HPHONE.rotation.set(-1.2, 0, 0); HPHONE.scale.setScalar(1.1);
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
// HUD
function hudBox(lab, val, col = "#ffe14a", sc = 1, y = 230) { screen(); ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
  const w = Math.max(400, val.length * 52 + 110, lab.length * 20 + 80); rrect(-w / 2, -95, w, 190, 30, "#0c1420D8", { lw: 6 });
  text(lab, 0, -50, 32, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 90, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const pop = (t, t0) => 1 + 0.18 * Math.max(0, 1 - (t - t0) / 0.25) * Math.sin(clamp((t - t0) / 0.25) * Math.PI);
function sideHud(t, place, grav, gcol, alt, t0) { screen(); ctx.save(); const a = clamp((t - t0) / 0.3); ctx.globalAlpha = a; ctx.translate(70 - (1 - a) * 40, 640); ctx.textAlign = "left"; ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 12;
  const tx = (s, y, size, fill) => { ctx.font = `900 ${size}px Nunito`; ctx.fillStyle = fill; ctx.textBaseline = "middle"; ctx.fillText(s, 0, y); };
  tx(place, 0, 36, "#ffffff"); tx("SCHWERKRAFT", 46, 22, "#ffffffb0"); tx(grav, 84, 46, gcol); tx("HÖHE", 132, 22, "#ffffffb0"); tx(alt, 168, 40, "#9fe8ff"); ctx.restore(); }
function gravAt(t) { if (t < T.ruck) return 100; if (t < TF()) return Math.max(0, Math.round(100 * (1 - ramp(t, T.ruck, T.ruck + 0.6)))); return Math.round(100 * ramp(t, TF(), TF() + 0.3)); }
function hud(t, s) {
  if (t < T.s1 + 0.25 || t > T.s16 - 0.1) return;
  if (s && s.n === "news") { newsLT(t); return; }
  const g = gravAt(t);
  if (t < T.ruck + 0.5) { const t0 = T.s1 + 0.25, u = clamp((t - t0) / (T.ruck - t0)), rem = Math.round(6 * 3600 * Math.pow(1 - u, 1.7)), hh = Math.floor(rem / 3600), mm = Math.floor(rem / 60) % 60, ss = rem % 60, p2 = (x) => String(x).padStart(2, "0");
    const a = back(clamp((t - t0) / 0.25)) * (1 - ramp(t, T.ruck + 0.3, T.ruck + 0.5)); hudBox("SCHWERKRAFT FÄLLT AUS IN", rem > 0 ? `${p2(hh)}:${p2(mm)}:${p2(ss)}` : "JETZT!", rem > 0 ? (rem < 600 ? "#ff4a4a" : "#ffd21a") : "#ff4a4a", a * (rem > 0 ? 1 : pop(t, T.ruck)));
    if (rem > 0) { screen(); ctx.save(); ctx.globalAlpha = a * (0.85 + 0.15 * Math.sin(t * 14)); ctx.shadowColor = "#000"; ctx.shadowBlur = 10; text("⏩ ZEITRAFFER ⏩", 540, 368, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); ctx.restore(); } }
  sideHud(t, "ALEXANDERPLATZ", g + " %", g > 90 ? "#7dff8a" : g > 0 ? "#ffd21a" : "#ff4a4a", Math.round(altAt(t)) + " m", T.s1 + 0.25);
  if (t > T.hebt - 0.2 && t < T.hebt + 1.3) { const t0 = T.hebt - 0.2, u = back(clamp((t - t0) / 0.25)) * (1 - ramp(t, t0 + 1.25, t0 + 1.5)); hudBox("SCHWERKRAFT", "0 %", "#ff4a4a", u * pop(t, t0)); }
  if (t > T.piept && t < TF() + 0.6) { const n = cdAt(t); let t0 = T.piept; for (let x = T.piept; x < t; x += 0.02) if (cdAt(x) !== cdAt(x - 0.02)) t0 = x; const u = back(clamp((t - T.piept) / 0.25)) * (1 - ramp(t, TF() + 0.35, TF() + 0.6)); hudBox("SCHWERKRAFT ZURÜCK IN", n === 0 ? "JETZT!" : String(n), n <= 3 ? "#ff4a4a" : "#ffd21a", u * pop(t, t0)); }
}

// Nachrichten-Bauchbinde (generisch, kein echtes Sender-Logo)
function newsLT(t) { screen(); const t0 = T.n1, a = clamp((t - t0) / 0.3), y = 860;
  ctx.save(); ctx.globalAlpha = a; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  const x0 = 60 - (1 - a) * 300;
  ctx.fillStyle = "#0b2a66"; ctx.fillRect(x0, y - 150, 300, 64); ctx.fillStyle = "#fff"; ctx.font = "900 36px Nunito"; ctx.fillText("NEWS 24 · LIVE", x0 + 22, y - 117);
  ctx.fillStyle = Math.floor(t * 2.5) % 2 ? "#e3262b" : "#ff3b3b"; ctx.fillRect(x0, y - 80, 420, 80); ctx.fillStyle = "#fff"; ctx.font = "900 50px Nunito"; ctx.fillText("EILMELDUNG", x0 + 26, y - 38);
  ctx.fillStyle = "#f4f6fa"; ctx.fillRect(x0, y, 960, 104); ctx.fillStyle = "#0b2a66"; ctx.fillRect(x0, y + 104, 960, 14);
  ctx.fillStyle = "#14213d"; ctx.font = "900 50px Nunito"; ctx.fillText("Schwerkraft weltweit ausgefallen", x0 + 26, y + 54);
  ctx.restore(); }
// ===== Video 24: Schwerkraft fällt aus – Ego-Perspektive, schwebende Stadt, Kampf in der Luft, Absturz =====
let BLACK = 0, WHITE = 0, RED = 0;
const E = 1.65, GRAV = 10;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
function kf(K, t, yi = 4) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => { let w = B[k]; if (k === yi) { while (w - v > Math.PI) w -= 2 * Math.PI; while (w - v < -Math.PI) w += 2 * Math.PI; } return lerp(v, w, u); }); }
const bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const pulse = (t, t0, a, b) => (t < t0 ? ramp(t, t0 - a, t0) : 1 - ramp(t, t0, t0 + b));
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const ein = (x) => x * x * x;
// ---------- Zeitpunkte ----------
const TF = () => T.eins + 0.53;            // Schwerkraft kehrt zurück
const H1 = () => T.stoss, H2 = () => T.auto;   // Abstoßen von Auto zu Auto
const HIT2 = () => T.ramm + 0.32, SWG = () => T.ramm - 0.5; // 2. Treffer (Aufwärtshaken), Günthers Schwinger
const PUSHB = () => T.stoesst, RAM = () => T.ramm, CATCH = () => T.wieder, PUSH4 = () => T.abst, GRIP = () => T.fest;
// Blickrichtung beim Kampf: zum Fernsehturm
const D0 = [-4, 26.5, -6];
const FWD = (() => { const dx = FTC[0] - D0[0], dz = FTC[1] - D0[2], l = Math.hypot(dx, dz); return [dx / l, 0, dz / l]; })();
const RIGHT = [-FWD[2], 0, FWD[0]], LEFT = [FWD[2], 0, -FWD[0]];
const RAMP_ = add3(D0, FWD, 8.6); RAMP_[1] = 27.0; // Ramm-Punkt
const P44 = [-8.8, 31.7, -14.6];
const NRM = (() => { const dx = P44[0] - FTC[0], dz = P44[2] - FTC[1], l = Math.hypot(dx, dz); return [dx / l, 0, dz / l]; })();
const GY = 31.4, GSURF = [FTC[0] + NRM[0] * FTR(GY), GY, FTC[1] + NRM[2] * FTR(GY)], GEYE = add3(GSURF, NRM, 0.5);
// ---------- Dein Weg (Augenposition) ----------
// [t, x, y, z, Ease des Abschnitts bis hierher, Bogen]
const MEK = () => [[0, 6, E, 8], [6.37, 6, E, 8, "lin"], [9.81, 6.1, E + 0.35, 7.8, "eio"], [12.35, 6.6, 3.8, 7.1, "ein"], [13.68, 7.0, 6.9, 6.5, "lin"], [18.0, 4.7, 22.4, 4.7, "eout"], [H1(), 4.5, 22.5, 4.5, "eio"],
  [H2() - 0.12, 0.6, 23.5, 0.1, "eout", 1.0], [H2(), 0.5, 23.5, 0.0, "eio"], [19.95, -3, 24.5, -4, "eout", 1.0], [28.3, D0[0], D0[1], D0[2], "eio"], [PUSHB() + 0.05, D0[0] - 0.05, D0[1] + 0.05, D0[2] - 0.05, "eio"],
  [RAM(), RAMP_[0] - FWD[0] * 0.9, RAMP_[1], RAMP_[2] - FWD[2] * 0.9, "ein"], [CATCH(), RAMP_[0] - FWD[0] * 0.3, 28.6, RAMP_[2] - FWD[2] * 0.3, "eout"], [43.58, -8.6, 31.6, -14.4, "eio"], [PUSH4(), P44[0], P44[1], P44[2], "eio"],
  [GRIP(), GEYE[0], GEYE[1], GEYE[2], "lin", 0.6], [1e9, GEYE[0], GEYE[1], GEYE[2], "lin"]];
let _MEK = null;
function meAt(t) { const K = _MEK || (_MEK = MEK()); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1]; const r = clamp((t - A[0]) / Math.max(0.001, B[0] - A[0]));
  const e = B[4] === "lin" ? r : B[4] === "ein" ? r * r : B[4] === "eout" ? eout(r) : eio(r); const p = [lerp(A[1], B[1], e), lerp(A[2], B[2], e), lerp(A[3], B[3], e)]; if (B[5]) p[1] += B[5] * Math.sin(Math.PI * r);
  if (t > GRIP()) { const j = TF(); p[1] -= 0.28 * eout(ramp(t, j, j + 0.25)) - 0.08 * Math.sin(clamp((t - j) / 1.2) * Math.PI * 3) * (t > j ? 1 : 0); }
  if (t > 6.37 && t < 9.81) p[1] += Math.abs(Math.sin((t - 6.37) * 9)) * 0.06 * (1 - ramp(t, 6.37, 8));
  return p; }
// angezeigte Höhe (passt zu „Zehn Meter. Zwanzig.“)
function altAt(t) { const K = [[0, 0], [9.81, 0], [13.68, 5], [T.zehn, 10], [T.zwanzig, 20], [19.95, 22], [28.3, 25], [37.38, 27], [T.dreissig, 30], [GRIP(), 31], [1e9, 31]]; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; return lerp(K[i][1], K[i + 1][1], clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); }
// ---------- Szenen ----------
const SCN = () => [[5.2, "drone"], [19.6, "pov"], [T.n1, "orbit"], [T.s6, "news"], [T.s7, "spree"], [T.d1, "pov"], [T.s8, "gclose"], [41.53, "pov"], [T.s12, "below"], [T.s13, "pov"], [T.eins, "grip"], [T.kracht, "pov"], [51.33, "fall"], [T.s15, "crash"], [1e9, "end"]];
function sceneAt(t) { const S = SCN(); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const isPov = (s) => s.n === "pov";
// ---------- Spezial-Objekte ----------
const thiefHead = () => headPos(THIEF), kumpelHead = () => headPos(KUMPEL);
function hcPos(k, t) { // Autos zum Abstoßen: [x,y,z,ry,rx]
  const me = (tt) => meAt(tt);
  const spec = [[[15, 0, 0], 6.6, H1(), () => { const a = meAt(H1()), b = meAt(H2()); return [a, b]; }], [[-2, 0, 12], 6.9, H2(), () => [meAt(H2()), meAt(19.95)]], [[-10, 0, 3], 7.1, 19.95, () => [meAt(19.95), add3(meAt(19.95), [-1, 0, -1])]], [[-16, 0, -6], 37.5, PUSH4(), () => [P44, GEYE]]][k];
  const [g0, tl, tp, ab] = spec, [a, b] = ab(), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, d = [dx / l, 0, dz / l];
  const tgt = [a[0] + d[0] * 1.0, a[1] - 2.35, a[2] + d[2] * 1.0], ry = Math.atan2(d[0], d[2]) + Math.PI / 2;
  if (t < tl) return [g0[0], 0, g0[2], ry + 1.2, 0];
  const u = eio(ramp(t, tl, tp - 0.5)); let p = [lerp(g0[0], tgt[0], u), lerp(0, tgt[1], u), lerp(g0[2], tgt[2], u)]; let rx = 0.3 * Math.sin((t - tl) * 0.7) * (1 - u) + 0.04 * Math.sin(t * 1.3 + k);
  if (t > tp) { const q = 1 - Math.exp(-(t - tp) * 0.5); p = [p[0] - d[0] * 9 * q, p[1] - 8 * q, p[2] - d[2] * 9 * q]; rx += 1.5 * q; }
  return [p[0], p[1], p[2], ry + 1.2 * (1 - u) + 0.15 * Math.sin(t * 0.4 + k), rx]; }
function busrPos(t) { const tl = 6.8; if (t < tl) return [11, 0, 13, 0, 0, 0]; const dt = t - tl; return [lerp(11, 9.0, eio(ramp(t, tl, 17.2))), Math.min(dt * 0.75, 9.5) + 0.3 * Math.sin(t * 0.8), lerp(13, 9.5, eio(ramp(t, tl, 17.2))), dt * 0.35, 0.25 * Math.sin(dt * 0.5) + dt * 0.12, 0.1 * dt]; }
const BUS2T = () => add3(add3(D0, LEFT, 3.3), [0, -1.9, 0]);
function bus2Pos(t) { const tg = BUS2T(), ry = Math.atan2(FWD[0], FWD[2]); const u = eio(ramp(t, 7.0, 31.0)); let p = [lerp(27.5, tg[0], u), lerp(0, tg[1], u), lerp(-10, tg[2], u)]; if (t < 7.0) return [27.5, 0, -10, Math.PI, 0];
  if (t > PUSHB()) { const q = 1 - Math.exp(-(t - PUSHB()) * 0.9); p = add3(p, LEFT, 3.2 * q); } return [p[0], p[1], p[2], ry + 0.4 * (1 - u) + 0.04 * Math.sin(t), 0.05 * Math.sin(t * 0.7)]; }
const THIEF_T1 = () => add3(RAMP_, [0, 0.3 - 1.0, 0]);
function thiefPos(t) { // Körpermitte unten (Füße) [x,y,z]
  const D = D0, ph = phoneFloat(T.typ + 0.43), a = add3(add3(D, RIGHT, 7.5), [FWD[0] * 2, -0.6, FWD[2] * 2]), g = add3(add3(ph, RIGHT, 0.55), [0, -1.25, 0]), t1 = THIEF_T1();
  if (t < T.typ - 0.5) return a; if (t < T.typ + 0.43) return a.map((v, k) => lerp(v, g[k], eio(ramp(t, T.typ - 0.5, T.typ + 0.43))));
  if (t < RAM()) return g.map((v, k) => lerp(v, t1[k], eio(ramp(t, T.typ + 0.43, T.d1 + 0.2)))) .map((v, k) => v + (k === 1 ? 0.15 * Math.sin(t * 1.7) : 0));
  if (t < HIT2()) { const k = 0.35 * eout(ramp(t, RAM(), RAM() + 0.15)); return add3(t1, FWD, k); }
  const q = 1 - Math.exp(-(t - HIT2()) * 0.55); return add3(add3(t1, FWD, 9 * q), [0, 5 * q, 0]).map((v, k) => v + (k === 0 ? RIGHT[0] * 3 * q : k === 2 ? RIGHT[2] * 3 * q : 0)); }
function phoneFloat(t) { const m = meAt(t); return add3(add3(m, FWD, 0.75), [0, -0.3 + 0.05 * Math.sin(t * 2), 0]); }
function phonePos(t) { // [x,y,z] oder null (in deiner Hand)
  if (t < 28.45) return null; if (t < T.typ + 0.43) { const m = meAt(t), u = eout(ramp(t, 28.45, 29.0)); const f = phoneFloat(t); return [f[0], lerp(m[1] - 1.0, f[1], u), f[2]]; }
  if (t < HIT2()) return null; // in Günthers Hand
  if (t < CATCH()) { THIEF.arms[1].updateWorldMatrix(true, false); const h = THIEF.arms[1].localToWorld(_w.set(0, -0.62, 0.1)); const t0 = [h.x, h.y, h.z]; const m = meAt(CATCH()), d = add3(add3(m, FWD, 0.5), [0, -0.25, 0]); const u = eio(ramp(t, HIT2() + 0.1, CATCH())); return [lerp(t0[0], d[0], u), lerp(t0[1], d[1], u) + 0.6 * Math.sin(u * Math.PI), lerp(t0[2], d[2], u)]; }
  return null; }
// ---------- Kamera ----------
function aimP(x) { const r = typeof x === "function" ? x() : x; return r.isVector3 ? [r.x, r.y, r.z] : r; }
// POV-Blickziele: [t, Ziel (Punkt oder Funktion), fov]
const AIM = () => { const me = meAt, F = (k, dy = 0) => () => { const m = meAt(TNOW); return [m[0] + FWD[0] * k, m[1] + dy, m[2] + FWD[2] * k]; };
  return [[5.2, [-24, 9, -26], 60], [5.9, [30, 2.5, 6], 62], [6.6, [30, 3, 2], 62], [7.44, [30, 6, -6], 64], [7.9, () => { const b = busrPos(TNOW); return [b[0], b[1] + 2, b[2]]; }, 64], [8.45, [-4, 3, 2], 64], [9.3, [-6, 2.5, 4], 64], [9.81, [2, 0, 0], 70], [10.4, [4, 0.5, 2], 68],
    [10.71, () => kumpelHead(), 60], [12.15, () => kumpelHead(), 60], [12.35, [7.6, 3.6, 5.6], 62], [13.4, [7.6, 5.0, 5.6], 62], [13.68, [7.6, 2.0, 5.6], 64], [14.6, [7.4, 0, 5.0], 70], [15.83, [5.2, 0, 4.4], 74], [16.6, () => { const b = busrPos(TNOW); return [b[0], b[1], b[2]]; }, 70], [17.53, () => { const b = busrPos(TNOW); return [b[0], b[1], b[2]]; }, 68],
    [17.9, [1.5, 24.0, 1.0], 66], [H1(), [0.5, 25.2, 0], 66], [H2() - 0.1, [-3, 26.2, -4], 70], [19.6, [-6, 26.5, -8], 70],
    [28.3, F(4, -0.8), 62], [28.9, () => phoneFloat(TNOW), 58], [29.2, () => phoneFloat(TNOW), 58], [T.typ + 0.3, () => thiefHead(), 60], [T.d1, () => thiefHead(), 56], [32.53, () => thiefHead(), 56], [32.83, () => { const b = bus2Pos(TNOW); return [b[0], b[1] + 1.6, b[2]]; }, 62], [PUSHB() + 0.1, () => thiefHead(), 66], [RAM(), () => thiefHead(), 74],
    [T.wirbel + 0.3, () => thiefHead(), 64], [36.53, () => { const p = phonePos(TNOW); return p || thiefHead(); }, 58], [CATCH(), F(0.6, -0.5), 58], [T.piept, F(0.6, -0.55), 54], [40.13, F(0.6, -0.55), 54], [T.dreissig + 0.1, F(3, -28), 72], [41.53, F(3, -28), 72],
    [T.s12, [FTC[0], 33, FTC[1]], 60], [T.turm + 0.5, [FTC[0], 140, FTC[1]], 56], [44.53, [FTC[0], 60, FTC[1]], 60], [PUSH4() - 0.2, [P44[0] + NRM[0] * -2, 29.5, P44[2] + NRM[2] * -2], 64], [PUSH4() + 0.2, [FTC[0], 32, FTC[1]], 70], [GRIP(), [FTC[0], 32.23, FTC[1]], 62], [47.33, [FTC[0], 34, FTC[1]], 62],
    [T.eins, () => add3(GEYE, NRM, 26).map((v, k) => (k === 1 ? 6 : v)), 66], [TF(), () => add3(GEYE, NRM, 30).map((v, k) => (k === 1 ? 0 : v)), 70], [T.kracht, () => add3(GEYE, NRM, 34).map((v, k) => (k === 1 ? 0 : v)), 70]]; };
let _AIM = null;
function povAim(t) { const K = _AIM || (_AIM = AIM()); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1]; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); const a = aimP(A[1]), b = aimP(B[1]); return [[lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], lerp(A[2], B[2], u)]; }
function shakeAmp(t) { let a = 0; for (const [t0, k, d] of [[T.ruck, 2.2, 1.0], [H1(), 0.5, 0.3], [H2(), 0.5, 0.3], [RAM(), 2.2, 0.4], [HIT2(), 2.6, 0.6], [GRIP(), 1.4, 0.5], [TF(), 2.0, 0.8], [T.kracht + 0.3, 0.8, 1.5], [PUSHB(), 0.5, 0.3], [PUSH4(), 0.6, 0.3]]) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2; return a; }
const flying = (t) => (t > PUSHB() && t < RAM()) || (t > PUSH4() && t < GRIP()) || (t > H1() && t < 19.95);
function camFor(s, t) {
  const m = meAt(t);
  switch (s.n) {
    case "drone": return kf([L(T.s1, 34, 214, 46, FTC[0], 212, FTC[1], 48), L(4.15, 40, 52, 46, 6, 1, 8, 54), L(5.2, 11.5, 2.4, 15, 6, 1.4, 8, 60)], t);
    case "orbit": { const u = (t - s.a) / (s.b - s.a), a = 2.4 + u * 1.3, R = 5.8 - u * 0.8; return L(t, m[0] + Math.cos(a) * R, m[1] + 0.6 - u * 0.8, m[2] + Math.sin(a) * R, m[0], m[1] - 0.6, m[2], 60); }
    case "news": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(0.4, 0.15, u), -200 + 1.38, lerp(3.0, 2.3, u), 0, -200 + 1.08, -0.8, 40); }
    case "gclose": { const h = thiefHead(), m2 = meAt(t), d = [m2[0] - h.x, 0, m2[2] - h.z], n = Math.hypot(d[0], d[2]) || 1, u = (t - s.a) / (s.b - s.a), side = [-d[2] / n, 0, d[0] / n], R = lerp(1.9, 1.35, eio(u)); return L(t, h.x + d[0] / n * R + side[0] * 0.45, h.y + 0.12, h.z + d[2] / n * R + side[2] * 0.45, h.x, h.y - 0.05, h.z, 48); }
    case "spree": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(16, 30, u), lerp(30, 20, u), lerp(34, 22, u), lerp(60, 60, u), lerp(-2, 12, u), lerp(-14, -24, u), lerp(62, 58, u)); }
    case "below": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(-1, -2.5, u), 1.4, lerp(4, 2, u), m[0], m[1] - 0.8, m[2], lerp(72, 64, u)); }
    case "grip": { const tg = [-NRM[2], 0, NRM[0]], c = add3(add3(add3(GSURF, NRM, 2.4), tg, 1.9), [0, -0.5 + (t - s.a) * 0.3, 0]); return L(t, c[0], c[1], c[2], GEYE[0], GEYE[1] - 0.55, GEYE[2], 54); }
    case "fall": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(42, 41, u), lerp(21, 16, u), lerp(34, 30, u), 31, lerp(8, 3, u), -14, 66); }
    case "crash": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(34, 33, u), lerp(3.2, 4.2, u), lerp(36, 30, u), 52, lerp(4, 6, u), -14, 64); }
    case "end": { const u = eio(ramp(t, s.a, T.ende)), a = Math.atan2(NRM[2], NRM[0]) + lerp(0.9, -0.6, u), R = lerp(4.2, 42, u * u), h = lerp(-0.5, 14, u * u); return L(t, GEYE[0] + Math.cos(a) * R, GEYE[1] + h, GEYE[2] + Math.sin(a) * R, lerp(GEYE[0], FTC[0], u), lerp(GEYE[1] - 0.6, 26, u), lerp(GEYE[2], FTC[1], u), lerp(56, 62, u)); }
  }
  // ---- Ego-Perspektive ----
  const [tg, fov0] = povAim(t); let yaw = yawTo(m[0], m[2], tg[0], tg[2]), pitch = pitTo(m[0], m[1], m[2], tg[0], tg[1], tg[2]), fov = fov0, roll = 0;
  const fl = t > T.ruck && t < GRIP(); if (fl) { roll += Math.sin(t * 0.7) * 0.08 + Math.sin(t * 0.31) * 0.05; yaw += Math.sin(t * 0.5) * 0.03; }
  if (flying(t)) { fov += 6; roll += Math.sin(t * 6) * 0.03; }
  const a = shakeAmp(t); yaw += noise(t * 24, 4) * 0.03 * a; pitch += noise(t * 24, 3) * 0.03 * a; roll += noise(t * 20, 5) * 0.04 * a;
  return [t, m[0] + noise(t * 28, 1) * 0.035 * a, m[1] + noise(t * 28, 2) * 0.035 * a, m[2], yaw, pitch, fov, roll];
}
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t); CAM.position.set(x, y, z); CAM.fov = fov; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch, -yaw, roll + (isPov(s) ? 0 : Math.sin(t * 0.45) * 0.006));
  if (isPov(s)) { const dk = Math.sin(Math.PI * ramp(t, SWG() - 0.1, SWG() + 0.35)); CAM.position.y -= 0.35 * dk; CAM.rotation.z += 0.32 * dk; CAM.rotation.x -= 0.1 * dk; }
  CAM.updateMatrixWorld(true); }
// ---------- Licht ----------
function lights(t, s) { skyU.top.value.set("#2f6fc4"); skyU.hor.value.set("#cfe4f6"); FOG.color.set("#cfdcea"); FOG.near = 90; FOG.far = 900; SC.fog = FOG; HEMI.color.set("#eef6ff"); HEMI.groundColor.set("#a89a88"); HEMI.intensity = 1.15; SUNL.color.set("#fff0d8"); SUNL.intensity = 2.6; R3.toneMappingExposure = 0.88;
  const F = isPov(s) ? CAM.position : s.n === "drone" ? V3(6, 0, 8) : s.n === "news" ? V3(0, -200, 0) : s.n === "spree" || s.n === "crash" || s.n === "fall" ? V3(46, 4, 0) : V3(...meAt(t)); const r = isPov(s) ? 24 : 46;
  Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); SUNL.shadow.camera.updateProjectionMatrix(); SUNL.position.set(F.x + 40, F.y + 60, F.z + 25); SUNL.target.position.set(F.x, F.y, F.z); }
// ---------- Schweben / Fallen ----------
function flState(f, t) { // → [x,y,z, rx,ry,rz, landed]
  const tw = Math.min(t, f.tl); let x = f.x, z = f.z; if (f.drive) z += f.drive * tw; if (f.walkv) { x += Math.sin(f.ry) * f.walkv * tw; z += Math.cos(f.ry) * f.walkv * tw; }
  const at = (tt) => { if (tt < f.tl) return [x, f.y, z, 0, f.ry, 0]; const dt = tt - f.tl; let xx = x + f.dx * dt, zz = z + f.dz * dt; if (f.drive) zz += f.drive * (1 - Math.exp(-dt * 0.9)) / 0.9; const y = f.y + Math.min(f.cap, f.vy * dt + 0.5 * (1 - Math.exp(-dt * 3)));
    return [xx, y, zz, f.w[0] * dt + (f.kind === "car" ? 0.08 * Math.sin(tt * 0.9 + f.i) : 0), f.ry + f.w[1] * dt, f.w[2] * dt]; };
  const tf = TF(); if (t < tf) return [...at(t), 0];
  const S = at(tf), h = S[1] - f.y, tfall = Math.sqrt(2 * Math.max(0.01, h) / GRAV), d = t - tf;
  const lr = f.kind === "person" ? [0, S[4], 0] : [f.land[0], S[4], f.land[1]];
  if (d < tfall) { const u = d / tfall; return [S[0], S[1] - 0.5 * GRAV * d * d, S[2], lerp(S[3], lr[0], u * u), S[4], lerp(S[5], lr[2], u * u), 0]; }
  return [S[0], f.y + (lr[0] > 1 ? (f.kind === "bus" ? 3.3 : 1.45) : 0), S[2], lr[0], lr[1], lr[2], 1]; }
const landT = (f) => { const tf = TF(); const tmp = flStateAtTF(f); return tf + Math.sqrt(2 * Math.max(0.01, tmp - f.y) / GRAV); };
function flStateAtTF(f) { return flState(f, TF() - 1e-4)[1]; }
let EVENTS = null; // Landungen → Staub / Spritzer
function buildEvents() { EVENTS = []; for (const f of FLO) { const lt = landT(f), S = flState(f, lt + 0.01); if (lt - TF() > 0.05) EVENTS.push({ t: lt, p: [S[0], 0.6, S[2]], s: f.kind === "bus" ? 9 : f.kind === "car" ? 5.5 : f.kind === "person" ? 1.6 : 2.2, c: "#d8d0c4" }); }
  for (const b of BLOBS) { const st = blobAt(b, TF() - 1e-3), h = st[1] - (b.y < 0 ? -1.2 : 0.4), lt = TF() + Math.sqrt(2 * Math.max(0.01, h) / GRAV); EVENTS.push({ t: lt, p: [st[0], b.y < 0 ? 0 : 0.8, st[2]], s: b.r * (b.y < 0 ? 4.5 : 3), c: "#e8f4ff", w: 1 }); }
  EVENTS.sort((a, b) => a.t - b.t); }
function blobAt(b, t) { if (t < b.t0) return [b.x, b.y, b.z, 0]; const dt = t - b.t0, sc = b.vy === 0 ? eout(clamp(dt / 0.7)) : 1; return [b.x + b.dx * dt, b.y + Math.min(b.cap, b.vy * dt) + (b.vy === 0 ? 0.3 * Math.sin(t * 0.8 + b.i) : 0), b.z + b.dz * dt, sc]; }
function updBlobs(t) { const tf = TF(); for (const b of BLOBS) { let st = blobAt(b, Math.min(t, tf)), vis = t > b.t0; if (t > tf) { const d = t - tf, y = st[1] - 0.5 * GRAV * d * d; if (y < (b.y < 0 ? -1.2 : 0.4)) vis = false; st = [st[0], y, st[2], st[3]]; }
    b.m.visible = vis && st[3] > 0.01; if (!b.m.visible) continue; const w = Math.sin(t * 3.1 + b.i) * 0.12, w2 = Math.cos(t * 2.3 + b.i * 2) * 0.1; b.m.position.set(st[0], st[1], st[2]); b.m.scale.set(b.r * (1 + w) * st[3], b.r * (1 - w + w2) * st[3], b.r * (1 - w2) * st[3]); b.m.rotation.y = t * 0.3 + b.i; } }
function updPuffs(t) { let j = 0; for (const P of EVENTS) { const D = P.w ? 1.4 : 1.1; if (t < P.t || t > P.t + D) continue; if (j + 3 > PUFFS.length) break; const u = (t - P.t) / D; for (let k = 0; k < 3; k++) { const s = PUFFS[j++], a = k * 2.1 + P.t * 7; s.visible = true; s.material.color.set(P.c); s.material.opacity = 0.85 * (1 - u); const r = P.s * (0.35 + 0.25 * k) * (0.5 + eout(u)); s.scale.setScalar(r * 1.6); s.position.set(P.p[0] + Math.cos(a) * r * 0.4, P.p[1] + r * 0.35 + (P.w ? u * P.s * 0.6 : 0), P.p[2] + Math.sin(a) * r * 0.4); } } for (; j < PUFFS.length; j++) PUFFS[j].visible = false; }
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => l.rotation.set(0, 0, 0)); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
function flail(p, t, k = 1) { const i = p.seed || p.i; p.arms[0].rotation.set(-1.6 + Math.sin(t * 3.2 + i) * 0.9 * k, 0, -0.9 - Math.sin(t * 2.1 + i) * 0.4); p.arms[1].rotation.set(-1.6 + Math.sin(t * 3.0 + i + 1) * 0.9 * k, 0, 0.9 + Math.sin(t * 2.4 + i) * 0.4); p.legs[0].rotation.x = Math.sin(t * 4 + i) * 0.6 * k; p.legs[1].rotation.x = -Math.sin(t * 4 + i) * 0.6 * k; p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 5 + i)) * 1.5; }
function walkP(p, t) { const ph = t * 6 + (p.seed || 0) * 1.7, a = Math.sin(ph) * 0.45; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; return Math.abs(Math.cos(ph)) * 0.04; }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false));
  for (const p of PEOPLE) { const f = p.f; f.walkv = p.walk ? 1.2 : 0; const S = flState(f, t); resetP(p); p.g.visible = true; p.g.position.set(S[0], S[1], S[2]); p.g.rotation.set(S[3], S[4], S[5]);
    if (t < f.tl) { if (p.walk) p.g.position.y += walkP(p, t); else p.arms[0].rotation.z = -0.08; if (t > T.ruck) { p.arms.forEach((a, k) => (a.rotation.z = (k ? 1 : -1) * 1.0)); p.mouth.scale.y = 2.5; } }
    else if (!S[6]) flail(p, t, t > TF() ? 1.6 : 1); else { p.legs.forEach((l) => (l.rotation.x = -1.5)); p.g.position.y = S[1] - 0.45; p.arms.forEach((a, k) => (a.rotation.z = (k ? 1 : -1) * 0.5)); p.mouth.scale.y = 2; } }
  // Kumpel an der Laterne
  { const p = KUMPEL; resetP(p); p.g.visible = true; const tg = T.ruck + 0.25;
    if (t < tg) { p.g.position.set(7.0, 0, 6.6); p.g.rotation.y = yawTo(7, 6.6, 6, 8) * -1 + Math.PI; p.g.rotation.y = Math.atan2(6 - 7, 8 - 6.6); p.mouth.scale.y = talkM(t, 5.4, 6.2, 1.5); }
    else { const lift = t < TF() ? eio(ramp(t, tg, 11.0)) : 1 - eout(ramp(t, TF(), TF() + 0.45)); const hy = 1.7 + 1.6 * lift; // Hände am Mast
      p.g.position.set(L0[0] + 0.45, hy - 1.42 - 0.25 * lift + 0.1 * Math.sin(t * 1.5), L0[1] + 0.55); p.g.rotation.order = "YXZ"; p.g.rotation.y = Math.atan2(6 - L0[0], 8 - L0[1]); p.g.rotation.x = -1.25 * lift + 0.15 * Math.sin(t * 1.1) * lift;
      p.arms.forEach((a, k) => { a.rotation.x = -2.9 + 0.3 * lift; a.rotation.z = (k ? -1 : 1) * 0.25; }); p.legs[0].rotation.x = Math.sin(t * 3) * 0.5 * lift; p.legs[1].rotation.x = -Math.sin(t * 3) * 0.5 * lift; p.mouth.scale.y = talkM(t, T.x1, T.s3, 3.4) * (t > T.x1 ? 1.3 : 2); if (t > TF() + 0.45) { p.g.rotation.x = 0; p.g.position.y = -0.4; p.legs.forEach((l) => (l.rotation.x = -1.5)); p.arms[1].rotation.x = -1.2; } } }
  // Dieb
  if (t > T.typ - 0.6 && t < TF()) { const p = THIEF, q = thiefPos(t); resetP(p); p.g.visible = true; p.g.position.set(q[0], q[1], q[2]); const m = meAt(t); p.g.rotation.order = "YXZ"; p.g.rotation.y = Math.atan2(m[0] - q[0], m[2] - q[2]); p.g.rotation.x = 0.15 * Math.sin(t * 1.3);
    if (t < T.typ + 0.43) { p.arms[1].rotation.x = -1.4 - 0.2 * ramp(t, T.typ, T.typ + 0.4); p.arms[0].rotation.x = -0.6; p.legs[0].rotation.x = 0.4; p.mouth.scale.y = 1.8; }
    else if (t < RAM()) { p.arms[1].rotation.x = -2.5 + 0.2 * Math.sin(t * 6); p.arms[0].rotation.x = -0.8; p.mouth.scale.y = t > T.d1 ? talkM(t, T.d1, T.s8, 3.2) * 1.3 : 2.4; p.head.rotation.x = -0.2; p.legs[0].rotation.x = 0.5; p.legs[1].rotation.x = -0.3;
      if (t > PUSHB()) { const w = ramp(t, SWG() - 0.45, SWG()), sw = eio(ramp(t, SWG(), SWG() + 0.25)); p.arms[1].rotation.x = -2.5; p.arms[0].rotation.x = lerp(-0.8, -1.6, w) + sw * 0.2; p.arms[0].rotation.z = lerp(0, 1.4, w) - sw * 2.6; p.g.rotation.y += lerp(0, 0.5, w) - sw * 0.9; p.mouth.scale.y = 3.4; p.head.rotation.x = -0.3; } }
    else if (t < HIT2()) { const d = t - RAM(); p.head.rotation.x = -0.7 * Math.exp(-d * 8); p.head.rotation.z = 0.4 * Math.exp(-d * 8); p.g.rotation.x = -0.25 * Math.exp(-d * 6); p.arms[1].rotation.x = -2.3; p.arms[0].rotation.x = -0.4; p.arms[0].rotation.z = -0.9; p.mouth.scale.y = 3.8; p.eyes.forEach((e) => (e.scale.y = 0.2)); }
    else { const d = t - HIT2(); p.g.rotation.x = -d * 6 * Math.exp(-d * 0.15); p.g.rotation.z = d * 2.5; flail(p, t, 1.6); p.mouth.scale.y = 3.4; p.head.rotation.x = -0.9 * Math.exp(-d * 5); } }
  { const H = THIEF.hatG; if (H) { const d = t - HIT2(); if (d > 0 && d < 1.6) { H.position.set(0.25 * d, 0.13 + 1.8 * d - 0.3 * d * d, -0.4 * d); H.rotation.set(-0.08 + d * 7, d * 4, 0.06 + d * 5); H.visible = d < 1.5; } else { H.position.set(0, 0.13, -0.005); H.rotation.set(-0.08, 0, 0.06); H.visible = true; } } }
  { const d = t - HIT2(), on = THIEF.g.visible && d > 0.15 && d < 3.2; STARS.forEach((st, k) => { st.visible = on; if (!on) return; const h = headPos(THIEF), a = t * 7 + k * Math.PI * 2 / STARS.length; st.position.set(h.x + Math.cos(a) * 0.3, h.y + 0.32 + 0.04 * Math.sin(a * 2), h.z + Math.sin(a) * 0.3); st.rotation.set(t * 5, t * 3 + k, 0); st.scale.setScalar(0.07 * (1 - ramp(d, 2.8, 3.2))); }); }
  // Du (Außensicht)
  const M = MEFULL; resetP(M); M.g.visible = !isPov(s) && s.n !== "news" && s.n !== "gclose" && s.n !== "drone" || (s.n === "drone" && t > 4.0); if (!M.g.visible) return; const m = meAt(t);
  if (t < T.ruck) { M.g.position.set(m[0], 0, m[2]); M.g.rotation.y = Math.atan2(FTC[0] - 6, FTC[1] - 8); return; }
  if (t < GRIP()) { M.g.position.set(m[0], m[1] - 1.55, m[2]); const h = heading(t); M.g.rotation.order = "YXZ"; M.g.rotation.y = h; M.g.rotation.x = s.n === "orbit" ? 0.9 + 0.2 * Math.sin(t * 2) : 0.2; flail(M, t, 0.6); if (s.n === "orbit") { M.arms.forEach((a) => (a.rotation.x = -2.6 + Math.sin(t * 5) * 0.4)); M.legs[0].rotation.x = 0.4; M.legs[1].rotation.x = -0.5; } return; }
  // am Fernsehturm
  const hang = t > TF() ? 1 : 0, fy = ramp(t, TF(), TF() + 0.3); M.g.rotation.order = "YXZ"; M.g.rotation.y = Math.atan2(-NRM[0], -NRM[2]); const b = add3(GSURF, NRM, 0.42 + 0.05 * Math.sin(t * 1.4)); M.g.position.set(b[0], b[1] - 1.75 - 0.45 * fy, b[2]); M.g.rotation.x = 0.12 - 0.05 * fy;
  M.arms.forEach((a, k) => { a.rotation.x = -2.75 + 0.15 * fy; a.rotation.z = (k ? -1 : 1) * (0.55 - 0.1 * fy); }); M.legs[0].rotation.x = hang ? Math.sin(t * 2.4) * 0.35 : 0.3; M.legs[1].rotation.x = hang ? -Math.sin(t * 2.4) * 0.35 : -0.2; M.head.rotation.x = t > T.s15 ? -0.25 : 0.35; M.mouth.scale.y = t > T.gerettet ? 1.2 : 2.6;
}
const heading = (t) => { const a = meAt(t), b = meAt(t + 0.15); return Math.hypot(b[0] - a[0], b[2] - a[2]) < 1e-4 ? Math.atan2(FWD[0], FWD[2]) : Math.atan2(b[0] - a[0], b[2] - a[2]); };
// ---------- Welt-Update ----------
function setObj(g, x, y, z, rx, ry, rz) { g.position.set(x, y, z); g.rotation.order = "YXZ"; g.rotation.set(rx, ry, rz); g.visible = true; }
function specialFall(g, p, t, tf, land) { if (t < tf) return false; const S = p(tf - 1e-3), h = S[1], tfall = Math.sqrt(2 * Math.max(0.01, h) / GRAV), d = t - tf; if (d < tfall) setObj(g, S[0], h - 0.5 * GRAV * d * d, S[2], lerp(S[4] || 0, land, d / tfall), S[3], 0); else setObj(g, S[0], land > 1 ? 1.45 : 0, S[2], land, S[3], 0); return true; }
function updateWorld(t, s) {
  for (const f of FLO) { if (f.kind === "person") continue; const S = flState(f, t); setObj(f.g, S[0], S[1], S[2], S[3], S[4], S[5]); }
  HC.forEach((g, k) => { const P = (tt) => hcPos(k, tt); if (!specialFall(g, P, t, TF(), k === 2 ? Math.PI : 0)) { const p = P(t); setObj(g, p[0], p[1], p[2], p[4], p[3], 0); } });
  if (!specialFall(BUSR, (tt) => { const b = busrPos(tt); return [b[0], b[1], b[2], b[3], b[4]]; }, t, TF(), 0)) { const b = busrPos(t); setObj(BUSR, b[0], b[1], b[2], b[4], b[3], b[5]); }
  if (!specialFall(BUS2, bus2Pos, t, TF(), 0)) { const b = bus2Pos(t); setObj(BUS2, b[0], b[1], b[2], b[4], b[3], 0); }
  // Spree sinkt (Wasser hebt ab) und kommt zurück
  WATER.position.y = t < TF() ? lerp(-1.2, -4.6, eio(ramp(t, T.spree, T.blasen + 0.8))) : lerp(-4.6, -0.9, eout(ramp(t, TF() + 1.4, TF() + 3.2))) + 0.15 * Math.sin(t * 6) * ramp(t, TF() + 1.4, TF() + 2) * (1 - ramp(t, TF() + 3, TF() + 5));
  FOUNTW.visible = t < 7.2;
  updBlobs(t); if (!EVENTS) buildEvents(); updPuffs(t);
  // Bildschirm
  setNews(0, false);
  { const A = ANCHOR; resetP(A); A.arms.forEach((a, k) => { a.rotation.x = -0.75; a.rotation.z = (k ? -1 : 1) * 0.12; }); A.mouth.scale.y = talkM(t, T.n1 + 0.05, T.s6 - 0.15, 2.2); A.head.rotation.x = 0.05 * Math.sin(t * 2.2); A.head.rotation.y = 0.06 * Math.sin(t * 1.3); }
  // Handy
  const pp = phonePos(t); PHONE.visible = !!pp && !isPov(s) ? !!pp : !!pp; if (pp) { PHONE.position.set(pp[0], pp[1], pp[2]); PHONE.rotation.set(t * 1.7, t * 1.1, t * 0.6); }
  if (t > T.typ + 0.43 && t < HIT2() && THIEF.g.visible) { THIEF.arms[1].updateWorldMatrix(true, false); const h = THIEF.arms[1].localToWorld(_w.set(0, -0.6, 0.1)); PHONE.visible = true; PHONE.position.copy(h); PHONE.rotation.set(-0.4, THIEF.g.rotation.y + Math.PI, 0); }
  phoneDraw(t > T.piept - 0.05 ? 1 : 0, cdAt(t));
}
// Countdown 10 … 0
function cdAt(t) { if (t < T.zehn10) return 10; if (t < T.drei) return 10 - Math.min(6, Math.floor((t - T.zehn10) / ((T.drei - T.zehn10) / 7))); if (t < T.zwei) return 3; if (t < T.eins) return 2; if (t < TF()) return 1; return 0; }
// ---------- Hände ----------
function hp(k, x, y, z, rx, ry = 0, rz = 0) { const h = HAND[k].g; h.visible = true; h.position.set(x, y, z); h.rotation.set(rx, ry, rz); }
const P_IDLE = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.17, -0.33 + Math.sin(t * 2.5 + k) * 0.006, -0.42, 0.25, -sd * 0.15, sd * 0.1); };
const P_FLOAT = (k, t, a = 1) => { const sd = k ? 1 : -1, w = Math.sin(t * 2.2 + k * 2.3); hp(k, sd * (0.27 + 0.05 * w * a), -0.24 + 0.06 * w * a, -0.42, 0.6 + 0.3 * w * a, -sd * 0.3, sd * (0.5 + 0.3 * w * a)); };
const P_REACH = (k, e, x = 0.1, y = -0.1) => { const sd = k ? 1 : -1; hp(k, lerp(sd * 0.2, x, e), lerp(-0.28, y, e), lerp(-0.42, -0.72, e), lerp(0.4, 1.35, e), 0, 0); };
const P_PLANT = (k, e = 1) => { const sd = k ? 1 : -1; hp(k, sd * 0.2, lerp(-0.3, -0.42, e), lerp(-0.45, -0.58, e), lerp(0.3, -0.5, e), 0, sd * 0.15); };
const P_PUSHB = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.24, -0.38 + 0.1 * e, -0.4 + 0.25 * e, -0.2 + 0.9 * e, 0, sd * 0.4); };
const P_FIST = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.15 * (1 - e) + sd * 0.03, -0.25 + 0.1 * e, -0.4 - 0.25 * e, 0.6 + 0.5 * e, 0, 0); };
const P_GRIP = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.27, -0.02 + Math.sin(t * 3 + k) * 0.01, -0.36, 1.5, -sd * 0.6, -sd * 0.2); };
function hands(t, s) { HAND.forEach((h) => (h.g.visible = false)); HPHONE.visible = false; HANDS.visible = isPov(s); if (!HANDS.visible) return; const both = (f) => { f(0); f(1); };
  if (t < T.ruck) return both((k) => P_IDLE(k, t));
  if (t < 12.2) return both((k) => P_FLOAT(k, t, 1.4));
  if (t < 13.8) { P_FLOAT(0, t); const e = eout(ramp(t, 12.2, 12.75)) * (1 - 0.5 * ramp(t, 13.5, 13.8)); P_REACH(1, e, 0.18, -0.05); return; }
  if (t < 17.95) return both((k) => P_FLOAT(k, t, 1.2));
  for (const [a, b] of [[17.95, H1()], [H2() - 0.2, H2()], [19.75, 19.95]]) if (t >= a && t < b + 0.12) return both((k) => P_PLANT(k, eio(ramp(t, a, b))));
  for (const b of [H1(), H2()]) if (t >= b + 0.12 && t < b + 0.6) return both((k) => P_PUSHB(k, eout(ramp(t, b + 0.12, b + 0.4))));
  if (t < 28.3) return both((k) => P_FLOAT(k, t));
  if (t < T.typ + 0.45) { P_FLOAT(0, t, 0.5); const e = eout(ramp(t, 28.9, T.typ + 0.25)); P_REACH(1, e, 0.05, -0.18); return; }
  if (t < 32.68) return both((k) => P_FLOAT(k, t, 0.7));
  if (t < PUSHB() + 0.1) { HAND.forEach((h, k) => P_PLANT(k, 1)); HAND[0].g.position.x = -0.32; HAND[1].g.position.x = -0.05; return; }
  if (t < RAM() + 0.1) { const e = eout(ramp(t, RAM() - 0.3, RAM())); P_FIST(1, e); P_FIST(0, 0.25); return; }
  if (t < HIT2() + 0.18) { const e = eout(ramp(t, HIT2() - 0.2, HIT2())), r = 1 - eio(ramp(t, RAM() + 0.1, RAM() + 0.3)); P_FIST(1, r); P_FIST(0, e); HAND[0].g.position.y += 0.1 * e - 0.06; HAND[0].g.rotation.x += 0.4 * e; return; }
  if (t < CATCH() - 0.5) return both((k) => P_FLOAT(k, t));
  if (t < T.s12) { P_FLOAT(0, t, 0.4); const e = eout(ramp(t, CATCH() - 0.5, CATCH())); if (t > CATCH()) { HPHONE.visible = true; hp(1, 0.08, -0.2, -0.36, 1.05, 0, 0); } else P_REACH(1, e, 0.08, -0.2); return; }
  if (t < PUSH4() - 0.25) return both((k) => P_FLOAT(k, t));
  if (t < PUSH4() + 0.1) return both((k) => P_PLANT(k, eio(ramp(t, PUSH4() - 0.25, PUSH4()))));
  if (t < GRIP() - 0.3) return both((k) => P_PUSHB(k, eout(ramp(t, PUSH4() + 0.1, PUSH4() + 0.4))));
  if (t < GRIP()) return both((k) => P_REACH(k, eout(ramp(t, GRIP() - 0.3, GRIP())), (k ? 1 : -1) * 0.25, -0.02));
  return both((k) => P_GRIP(k, t));
}
// ---------- Rendern ----------
let ready = false, pending = 0;
let HOOKF = 0, HOOKW = 0;
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.7) return lerp(16.95, 17.6, t / 0.7); if (t < 1.35) return lerp(34.08, 34.78, (t - 0.7) / 0.65); if (t < 2.05) return lerp(51.08, 52.08, (t - 1.35) / 0.7); return lerp(53.83, 55.03, (t - 2.05) / (T.s1 - 2.05)); }
function renderAt(t) { for (const h of [T.ramm, T.ramm + 0.32]) if (t > h && t < h + 0.09) t = h + 0.001; const hm = hookMap(t); if (hm) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...[0.7, 1.35, 2.05].map((c) => Math.abs(t - c))) / 0.09) * 0.8; renderCore(hm); HOOKF = 0; return; } renderCore(t); }
function renderCore(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sceneAt(t); updateWorld(t, s); updatePeople(t, s); setupCamera(t, s); lights(t, s); updateWorld(t, s); updatePeople(t, s); hands(t, s); CAM.updateMatrixWorld(true);
  if (s.n === "news") { NCAM.position.set(-26, 22, 40); NCAM.lookAt(8, 10, 2); R3.setRenderTarget(NRT); R3.render(SC, NCAM); R3.setRenderTarget(null); }
  const src = render3D();
  const spd = isPov(s) && flying(t) ? 0.7 : s.n === "drone" ? 0.3 * ramp(t, 3.2, 4.0) * (1 - ramp(t, 4.6, 5.2)) : 0;
  composite(src, { tint: "rgba(255,220,170,0.12)", vig: s.n === "grip" || s.n === "below" ? 0.55 : 0.36, soft: 0.08, bloom: 0.25, blur: 8, mid0: 0.24, mid1: 0.8, speed: spd });
  screen();
  for (const [t0, k, d] of [[T.ruck, 0.35, 0.25], [RAM(), 0.35, 0.15], [HIT2(), 0.35, 0.18], [TF(), 0.4, 0.3]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  for (const c of [5.2, 19.6, T.n1, T.s6, T.s7, T.d1, T.s8, 41.53, T.s12, T.s13, T.eins, T.kracht, 51.33, T.s15]) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  RED = Math.max(0.45 * pulse(t, RAM(), 0.02, 0.5), 0.25 * ramp(t, 47.33, 48.83) * (t < TF() + 0.3 ? 1 : 0));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150); g.addColorStop(0, "rgba(255,0,0,0)"); g.addColorStop(1, `rgba(200,0,0,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  if (!HOOKF) hud(t, s);
  if (THIEF.g.visible) for (const [h, w, c] of [[RAM(), "BAM!", "#ffe11a"], [HIT2(), "POW!", "#ff4a3a"]]) if (t > h - 0.01 && t < h + 0.55) comicBurst(t - h, w, c, THIEF);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();

// Kampf: Comic-Treffer + Schwindel-Sterne
const STARS = []; { const g = new THREE.OctahedronGeometry(1, 0); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(g, MATS("#ffd21a", { emissive: "#ffb400", emissiveIntensity: 0.9 })); m.visible = false; SC.add(m); STARS.push(m); } }
function comicBurst(d, word, col, P) { const h = headPos(P).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 260, W - 260), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d), a = 1 - ramp(d, 0.4, 0.55);
  screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(word === "POW!" ? 0.18 : -0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * 1.15, Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
