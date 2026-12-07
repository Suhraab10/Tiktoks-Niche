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
const skyU = { top: { value: new THREE.Color("#8ea6bf") }, hor: { value: new THREE.Color("#e6edf2") }, dark: { value: 0 }, sunD: { value: new THREE.Vector3(0, -1, 0) }, sunK: { value: 0 } };
const skyMat = new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor, sunD; uniform float dark, sunK; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.6)); float sd = max(dot(normalize(vP), sunD), 0.); c += sunK * (vec3(1.0, 0.85, 0.6) * smoothstep(0.9985, 0.9993, sd) * 2.2 + vec3(1.0, 0.55, 0.25) * pow(sd, 24.) * 0.7 + vec3(1.0, 0.45, 0.3) * pow(sd, 4.) * 0.25); if (vP.y < 0.) c = mix(hor, vec3(0.03,0.04,0.08), clamp(-vP.y*3.,0.,1.)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" });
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
  const legs = [-0.12, 0.12].map((x) => { const p = new THREE.Group(); p.position.set(x * bw, 0.95, 0); capsule(pa, 0.105, 0.55, p, 0, 0.06, 0); const kn = new THREE.Group(); kn.position.set(0, -0.42, 0.01); p.add(kn); p.knee = kn; capsule(pa, 0.085, 0.5, kn, 0, 0, 0); PM(PG.sph, MATS(o.boots || "#3a3a40"), 0.1, 0.075, 0.15, 0, -0.46, 0.04, kn); g.add(p); return p; });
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
// ==================== Welt 26: Alexanderplatz – die Sonne geht nie wieder auf ====================
const CITY = new THREE.Group(); SC.add(CITY);
const FACMS = [], SHOPMS = [];
// Realistischere Fassaden: Stockwerke mit Gesims, Fenster mit Rahmen, Sprossen, Fensterbank, Spiegelung, teils Vorhänge/Balkone; Emissive-Map = beleuchtete Fenster (Abendstimmung)
// Kachel = 8 m breit × 16 m hoch (5 Etagen à 3,2 m, 3 Fensterachsen)
function facade3(base, seed, style) { const W = 512, Hh = 1024, FH = Hh / 5, lit = [];
  const map = ctex(W, Hh, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { c.fillStyle = rnd(i + seed, 1) < 0.5 ? "#0000000c" : "#ffffff10"; c.fillRect(rnd(i + seed, 2) * w, rnd(i + seed, 3) * h, 3 + rnd(i, 4) * 10, 2 + rnd(i, 5) * 4); }
    if (style === 2) { c.strokeStyle = "#00000022"; c.lineWidth = 3; for (let x = 0; x <= w; x += w / 3) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }
    for (let f = 0; f < 5; f++) { const y0 = f * FH;
      if (style !== 2) { c.fillStyle = "#ffffff38"; c.fillRect(0, y0 + FH - 16, w, 10); c.fillStyle = "#00000030"; c.fillRect(0, y0 + FH - 6, w, 6); } else { c.fillStyle = "#00000024"; c.fillRect(0, y0 + FH - 3, w, 3); }
      for (let k = 0; k < 3; k++) { const ww = style === 1 ? 128 : 92, wh = style === 1 ? 136 : 118, cx = w * (k * 2 + 1) / 6, x = cx - ww / 2, y = y0 + (style === 1 ? 26 : 40), r = rnd(seed * 7 + f * 13 + k, 21);
        if (style === 0) { c.fillStyle = "#ffffff30"; c.fillRect(x - 14, y - 22, ww + 28, 12); c.fillStyle = "#00000022"; c.fillRect(x - 14, y - 10, ww + 28, 4); }
        c.fillStyle = "#f2eee6"; c.fillRect(x - 7, y - 7, ww + 14, wh + 14);
        const g = c.createLinearGradient(0, y, 0, y + wh); g.addColorStop(0, "#9fb8d4"); g.addColorStop(0.45, "#5c7290"); g.addColorStop(1, "#2a3446"); c.fillStyle = g; c.fillRect(x, y, ww, wh);
        c.fillStyle = "#ffffff30"; c.beginPath(); c.moveTo(x, y + wh * 0.7); c.lineTo(x + ww * 0.55, y); c.lineTo(x + ww * 0.8, y); c.lineTo(x, y + wh); c.fill();
        if (r < 0.3) { c.fillStyle = ["#e8dcc8", "#c8b8a0", "#d8c8e0"][Math.floor(r * 10) % 3]; c.fillRect(x + 2, y + 2, ww * 0.28, wh - 4); c.fillRect(x + ww * 0.72 - 2, y + 2, ww * 0.28, wh - 4); }
        c.fillStyle = "#f2eee6"; c.fillRect(cx - 3, y, 6, wh); c.fillRect(x, y + wh * 0.32, ww, 5);
        c.fillStyle = "#d8d2c6"; c.fillRect(x - 12, y + wh + 6, ww + 24, 9); c.fillStyle = "#00000035"; c.fillRect(x - 12, y + wh + 15, ww + 24, 5);
        if (style === 1 && f > 0 && rnd(seed + f, 31) < 0.6) { c.fillStyle = "#2a2a30cc"; c.fillRect(x - 16, y + wh - 34, ww + 32, 6); for (let b = x - 16; b < x + ww + 16; b += 10) c.fillRect(b, y + wh - 34, 3, 40); c.fillRect(x - 16, y + wh + 4, ww + 32, 8); }
        if (rnd(seed * 3 + f * 5 + k, 41) < 0.38) lit.push([x, y, ww, wh, rnd(seed + f + k, 51)]); } } });
  const emi = ctex(W, Hh, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); for (const [x, y, ww, wh, r] of lit) { const g = c.createRadialGradient(x + ww / 2, y + wh * 0.6, 4, x + ww / 2, y + wh * 0.6, ww); g.addColorStop(0, r < 0.5 ? "#ffd9a0" : "#ffc070"); g.addColorStop(1, r < 0.5 ? "#a86a30" : "#8a4a20"); c.fillStyle = g; c.fillRect(x, y, ww, wh); c.fillStyle = "#000"; c.fillRect(x + ww / 2 - 3, y, 6, wh); c.fillRect(x, y + wh * 0.32, ww, 5); } });
  for (const t of [map, emi]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map, emi }; }
const FAC2 = [["#e2b87a", 0], ["#9ec6a8", 1], ["#d88f7a", 0], ["#a8b8d8", 2], ["#eadcb0", 0], ["#c4a0c8", 1], ["#ece8de", 0], ["#88c4c4", 2], ["#d8c0a0", 0], ["#b8c8a0", 1]].map(([b, st], i) => facade3(b, i * 131 + 7, st));
function facMat(k, r1, r2) { const F = FAC2[k % FAC2.length], m = F.map.clone(), e = F.emi.clone(); for (const x of [m, e]) { x.needsUpdate = true; x.repeat.set(r1, r2); } const M = new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 0.8 }); FACMS.push(M); return M; }
const ROOFM = MAT("#5a5660");
// Erdgeschoss-Läden: Schaufenster, Schilder, beleuchtet
const SHOPT = (() => { const NAMES = ["CAFÉ", "BÄCKER", "APOTHEKE", "MODE", "BUCHLADEN", "BLUMEN", "KIOSK", "FRISEUR", "PIZZA", "ELEKTRO"], C = ["#2a6ad3", "#d33a2a", "#2aa36b", "#1d1d24", "#e8a02a", "#8a5ab0"];
  const draw = (emiss) => ctex(1024, 128, (c, w, h) => { c.fillStyle = emiss ? "#000" : "#5a524a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = i * 256;
      if (!emiss) { c.fillStyle = C[i % 6]; c.fillRect(x + 10, 6, 236, 30); c.fillStyle = "#fff"; c.font = "900 22px Nunito"; c.textAlign = "center"; c.fillText(NAMES[(i * 3) % 10], x + 128, 29); c.fillStyle = "#2a3446"; c.fillRect(x + 18, 44, 220, 80); c.fillStyle = "#ffffff28"; c.fillRect(x + 24, 48, 70, 70); c.fillStyle = "#3a3a40"; c.fillRect(x + 126, 44, 4, 80); }
      else { c.fillStyle = "#ffe2b0"; c.fillRect(x + 18, 44, 220, 80); c.fillStyle = "#fff4e0"; c.fillRect(x + 10, 6, 236, 30); } } }); const a = draw(0), b = draw(1); for (const t of [a, b]) t.wrapS = THREE.RepeatWrapping; return [a, b]; })();
function shopBand(x0, x1, z0, z1) { const w = x1 - x0, d = z0 - z1, mk = (L) => { const m = SHOPT[0].clone(), e = SHOPT[1].clone(); for (const t of [m, e]) { t.needsUpdate = true; t.repeat.set(L / 16, 1); } const M = new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.75, roughness: 0.6 }); SHOPMS.push(M); return M; };
  const mw = mk(w), md = mk(d), b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 4.2, d + 0.3), [md, md, ROOFM, ROOFM, mw, mw]); b.position.set((x0 + x1) / 2, 2.1, (z0 + z1) / 2); b.receiveShadow = true; CITY.add(b);
  BOX(w + 0.9, 0.35, d + 0.9, MAT("#d8d2c6"), (x0 + x1) / 2, 3.3, (z0 + z1) / 2, CITY); }
function blk(x0, x1, z0, z1, h, k, par = CITY) { const w = x1 - x0, d = z0 - z1; const mw = facMat(k, w / 8, h / 16), md = facMat(k + 3, d / 8, h / 16);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, ROOFM, ROOFM, mw, mw]); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; par.add(b); return b; }
const BLDS = []; function bld(x0, x1, z0, z1, h, k) { h = Math.round(h / 3.2) * 3.2; BLDS.push({ x0, x1, z0, z1, h }); blk(x0, x1, z0, z1, h, k); shopBand(x0, x1, z0, z1); BOX(x1 - x0 + 0.7, 0.9, z0 - z1 + 0.7, MAT("#e8e2d6"), (x0 + x1) / 2, h + 0.15, (z0 + z1) / 2, CITY); BOX(x1 - x0 + 0.3, 0.5, z0 - z1 + 0.3, MAT("#4a4650"), (x0 + x1) / 2, h + 0.85, (z0 + z1) / 2, CITY);
  for (let j = 0; j < 1 + Math.floor(rnd(k, 47) * 3); j++) BOX(1 + rnd(k + j, 48) * 2.5, 1.5 + rnd(k + j, 49) * 2, 1 + rnd(k + j, 50) * 2.5, MAT(["#8a8a92", "#6a6a72", "#a0a0a8"][j % 3]), lerp(x0 + 3, x1 - 3, rnd(k + j, 45)), h + 1.6, lerp(z1 + 3, z0 - 3, rnd(k + j, 46)), CITY);
  if (rnd(k, 52) < 0.35) { const ax = lerp(x0 + 4, x1 - 4, rnd(k, 53)), az = lerp(z1 + 4, z0 - 4, rnd(k, 54)); BOX(0.12, 6, 0.12, MAT("#3a3a40"), ax, h + 3.5, az, CITY); } }
const BGM = FAC2.map((F) => { const m = F.map.clone(), e = F.emi.clone(); for (const x of [m, e]) { x.needsUpdate = true; x.repeat.set(2.5, 2.5); } return new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 0.85 }); });
function bgb(x, z, w, d, h, k) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [BGM[k % 10], BGM[k % 10], ROOFM, ROOFM, BGM[(k + 3) % 10], BGM[(k + 3) % 10]]); b.position.set(x, h / 2, z); CITY.add(b); BOX(w + 0.4, 0.6, d + 0.4, MAT("#e8e2d6"), x, h + 0.1, z, CITY); }
// ---------- Boden: Platz (Steinplatten), Straße, Kai, Spree ----------
const PAVE = ctex(256, 256, (c, w, h) => { c.fillStyle = "#8f8a82"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = rnd(x + y * 9, 3) < 0.5 ? "#aaa49a" : "#9a948a"; c.fillRect(x + 1, y + 1, 30, 30); } });
PAVE.wrapS = PAVE.wrapT = THREE.RepeatWrapping; PAVE.repeat.set(60, 60);
const GROUND = PLANE(600, 600, new THREE.MeshStandardMaterial({ map: PAVE, roughness: 0.8 }), CITY, -40, 0, -20, 0, -Math.PI / 2);
{ const t = ctex(256, 512, (c, w, h) => { c.fillStyle = "#3c3c44"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#44444c" : "#36363e"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } c.fillStyle = "#f4f2ea"; for (const x of [0.25, 0.75]) for (let y = 0; y < h; y += 64) c.fillRect(x * w - 3, y, 6, 36); c.fillStyle = "#f2c230"; c.fillRect(w / 2 - 5, 0, 4, h); c.fillRect(w / 2 + 2, 0, 4, h); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 25); const r = PLANE(14, 500, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), CITY, 32, 0.02, 0, 0, -Math.PI / 2); }
BOX(5, 0.18, 500, MAT("#b8b4ac"), 41.5, 0.09, 0, CITY); BOX(4, 0.4, 500, MAT("#8a8478"), 46, 0.2, 0, CITY);
// Spree: Kanal mit Mauern, Wasser sinkt, wenn das Wasser abhebt
BOX(24, 0.2, 500, MAT("#4a4438"), 60, -5, 0, CITY); for (const x of [48, 72]) BOX(0.8, 7.6, 500, MAT("#7a746a"), x, -1.4, 0, CITY);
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
// ---------- Weltzeituhr (neben den Bussen), Brunnen (erhöhtes Becken), Laternen, Bäume, Kioske ----------
const CLK = [11.5, -13.5]; var CLKR;
{ const g = new THREE.Group(); g.position.set(CLK[0], 0, CLK[1]); CITY.add(g); BOX(3.2, 0.5, 3.2, MAT("#8a8a92"), 0, 0.25, 0, g); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 5.4, 12), MAT("#b8b8c0", { metalness: 0.6, roughness: 0.3, flatShading: false })); c.position.y = 2.7; g.add(c);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.4, 24, 1, true), new THREE.MeshStandardMaterial({ map: ctex(512, 64, (cx, w, h) => { const C = ["#e8b23a", "#2e7fc2", "#d94a3a", "#2aa36b", "#f4f2ee", "#8a5ab0"]; for (let i = 0; i < 24; i++) { cx.fillStyle = C[i % 6]; cx.fillRect(i * w / 24, 0, w / 24 + 1, h); cx.fillStyle = "#1a1a1a"; cx.font = "900 20px Nunito"; cx.fillText(String((i + 1) % 24), i * w / 24 + 4, 40); } }), side: THREE.DoubleSide })); ring.position.y = 6.1; g.add(ring); CLKR = ring;
  BOX(3.9, 0.12, 3.9, MAT("#8a8a92"), 0, 5.35, 0, g).visible = false;
  const sp = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), MAT("#d8d8e0", { metalness: 0.7, flatShading: false })); sp.position.y = 8.1; g.add(sp); for (let k = 0; k < 3; k++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.9 + k * 0.35, 0.03, 6, 24), MAT("#d8d8e0", { metalness: 0.7 })); o.position.y = 8.1; o.rotation.set(k * 0.9, k, 0); g.add(o); } }
const FOUNT = [3.5, -22.5]; var FOUNTW;
{ const g = new THREE.Group(); g.position.set(FOUNT[0], 0, FOUNT[1]); CITY.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.5, 1.7, 28, 1, true), MAT("#a89a8a", { side: THREE.DoubleSide })); b.position.y = 0.85; b.castShadow = b.receiveShadow = true; g.add(b); const rim = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.22, 6, 40), MAT("#b8aa98")); rim.rotation.x = Math.PI / 2; rim.position.y = 1.7; g.add(rim);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(4.85, 4.85, 0.1, 28), new THREE.MeshStandardMaterial({ color: "#3a8ac0", roughness: 0.1, metalness: 0.2 })); w.position.y = 1.5; g.add(w); FOUNTW = w;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.0, 3.6, 12), MAT("#9a7a5a", { metalness: 0.5 })); col.position.set(1.6, 2.6, -1.6); g.add(col); }
const LAMPS = []; for (const [x, z] of [[7.6, 13.6], [-8, 6], [-14, -10], [18, 14], [18, -20], [-24, 18], [-36, -6], [10, 30], [-16, 36], [22, 40], [22, -42], [-6, -4]]) { BOX(0.16, 6, 0.16, MAT("#2a2a30"), x, 3, z, CITY); BOX(0.8, 0.3, 0.8, MAT("#2a2a30"), x, 6.05, z, CITY); LAMPS.push(BOX(0.6, 0.2, 0.6, EMI("#fff4d8", 0.6), x, 5.85, z, CITY)); }
function treeR(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); CITY.add(g); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 3, 8), MAT("#6a4a32")); tr.position.y = 1.5; tr.castShadow = true; g.add(tr); for (const [dx, dy, dz, r] of [[0, 4.2, 0, 1.9], [0.9, 3.6, 0.4, 1.3], [-0.8, 3.7, -0.3, 1.4], [0.2, 5.2, -0.2, 1.2]]) { const c = new THREE.Mesh(PG.sph, MATS("#4f9a4a")); c.scale.setScalar(r); c.position.set(dx, dy, dz); c.castShadow = true; g.add(c); } return g; }
for (let z = -66; z < 60; z += 12) if (z < 10 || z > 34) treeR(23.2, z, 0.95 + rnd(z, 1) * 0.2); for (let z = -120; z < 120; z += 14) treeR(76.5, z, 0.9);
function kiosk(x, z, ry, label, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; CITY.add(g); BOX(4, 2.6, 2.6, MAT("#f2ece0"), 0, 1.3, 0, g); BOX(4.4, 0.3, 3.4, MAT(col), 0, 2.75, 0.3, g); BOX(3.4, 0.9, 0.05, MAT("#9ec2e6", { roughness: 0.1 }), 0, 1.6, 1.31, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }); BOX(4, 0.9, 0.08, new THREE.MeshBasicMaterial({ map: t }), 0, 3.4, 1.2, g); return g; }
const KIOSKS = [[-12, 30, Math.PI, "CURRYWURST", "#d33a2a"], [16, 22, -Math.PI / 2, "SPÄTI", "#2a6ad3"], [-16, 8, Math.PI / 2, "DÖNER", "#e8a02a"]]; KIOSKS.forEach((k) => kiosk(...k));
// Großbildschirm an der Westfassade („Guten Morgen“)
function newsDraw(c, w, h) { const s = w / 512; c.textAlign = "center"; c.textBaseline = "middle"; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1a5aa8"); g.addColorStop(1, "#06122a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = `900 ${100 * s}px Nunito`; c.fillText("GUTEN MORGEN", w / 2, h * 0.42); c.fillStyle = "#ffd21a"; c.font = `900 ${44 * s}px Nunito`; c.fillText("BERLIN · 08:14 · 21°C", w / 2, h * 0.68); }
{ const w = 26, h = 15, tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => newsDraw(c, cw, ch)); const g = new THREE.Group(); g.position.set(-49.6, 26, 2); g.rotation.y = Math.PI / 2; CITY.add(g); BOX(w + 0.8, h + 0.8, 0.4, MAT("#121218"), 0, 0, -0.22, g); g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }))); }
// Dampf / Rauch
const PUFFT = ctex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.5, "rgba(240,240,240,0.55)"); g.addColorStop(1, "rgba(240,240,240,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const PUFFS = []; for (let k = 0; k < 110; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false, color: "#d8d0c4" })); s.visible = false; s.renderOrder = 3; SC.add(s); PUFFS.push(s); }
// ---------- Fahrzeuge ----------
const CARC = ["#d94a3a", "#2e7fc2", "#f4f2ee", "#1d1d24", "#e6b23a", "#2aa36b", "#8a8a92", "#e86a9a", "#f08a3a"];
function carR(col) { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.35, metalness: 0.3 }), gl = MATS("#1e2a3a", { roughness: 0.08, metalness: 0.6 });
  PM(PG.cap, body, 0.95, 0.75, 0.55, 0, 0.62, 0, g, Math.PI / 2); PM(PG.sph, gl, 0.78, 0.5, 1.15, 0, 1.08, -0.15, g); PM(PG.sph, body, 0.8, 0.38, 1.2, 0, 1.12, -0.15, g).scale.set(0.82, 0.42, 1.05);
  for (const [wx, wz] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) PM(PG.cyl, MATS("#141418"), 0.36, 0.26, 0.36, wx, 0.36, wz, g, 0, Math.PI / 2);
  for (const sx of [-0.55, 0.55]) { PM(PG.sph, MATS("#fff6d8", { emissive: "#fff6d8", emissiveIntensity: 0.6 }), 0.16, 0.1, 0.05, sx, 0.72, -2.18, g); PM(PG.sph, MATS("#ff3a2a", { emissive: "#ff2a1a", emissiveIntensity: 0.5 }), 0.15, 0.09, 0.05, sx, 0.78, 2.18, g); } return g; }
function busR(col = "#f2c230", label = "M48") { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.4, metalness: 0.2 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.55, 3.0, 11.5), body); b.position.y = 1.85; b.castShadow = b.receiveShadow = true; g.add(b); for (const sx of [-1, 1]) BOX(0.05, 1.1, 10.2, MATS("#1e2a3a", { roughness: 0.08, metalness: 0.5 }), sx * 1.29, 2.4, 0.2, g);
  BOX(2.3, 1.2, 0.05, MATS("#1e2a3a", { roughness: 0.08, metalness: 0.5 }), 0, 2.3, -5.76, g); BOX(2.58, 0.25, 11.55, MATS("#2a2a30"), 0, 0.42, 0, g); BOX(1.4, 0.25, 2.2, MATS("#d8d4cc"), 0, 3.47, 2.5, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = "#111"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffb02a"; c.font = "900 44px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label + " ALEX", w / 2, h / 2 + 2); }); BOX(1.8, 0.4, 0.05, new THREE.MeshBasicMaterial({ map: t }), 0, 3.05, -5.78, g);
  for (const z of [-3.8, 3.6]) for (const sx of [-1.1, 1.1]) PM(PG.cyl, MATS("#141418"), 0.5, 0.32, 0.5, sx, 0.5, z, g, 0, Math.PI / 2); return g; }
// Straße: Autos fahren bis zum Zischen, bremsen, sinken etwas ein
const ROADV = []; for (const [lx, dir] of [[27.5, 1], [30.5, 1], [33.5, -1], [36.5, -1]]) for (let z = -100; z < 100; z += 11 + rnd(lx * 9 + z, 1) * 9) ROADV.push({ g: carR(CARC[Math.floor(rnd(lx + z * 3, 2) * 9)]), x: lx, z, ry: dir > 0 ? Math.PI : 0, v: dir * (9 + rnd(z, 3) * 3), sink: 0.25 + rnd(z, 4) * 0.25, i: ROADV.length });
for (const [x, z, d, l] of [[30.5, 30, 1, "M48"], [33.5, -24, -1, "TXL"], [27.5, -60, 1, "200"]]) ROADV.push({ g: busR("#f2c230", l), x, z, ry: d > 0 ? Math.PI : 0, v: d * 8, sink: 0.3, i: ROADV.length });
// Platz: Kleinkram, der in der Lava versinkt
function benchR() { const g = new THREE.Group(); CITY.add(g); BOX(1.8, 0.08, 0.5, MAT("#8a5a3a"), 0, 0.45, 0, g); BOX(1.8, 0.4, 0.06, MAT("#8a5a3a"), 0, 0.75, -0.24, g); for (const sx of [-0.8, 0.8]) BOX(0.08, 0.45, 0.5, MAT("#2a2a30"), sx, 0.22, 0, g); return g; }
function bin() { const g = new THREE.Group(); CITY.add(g); PM(PG.cyl, MATS("#e8762a"), 0.3, 0.9, 0.3, 0, 0.45, 0, g); return g; }
function bike() { const g = new THREE.Group(); CITY.add(g); for (const z of [-0.5, 0.5]) PM(PG.tor, MATS("#1a1a1e"), 0.33, 0.33, 0.33, 0, 0.36, z, g, 0, 0).rotation.y = Math.PI / 2; BOX(0.05, 0.05, 1.0, MAT(CARC[g.id % 9]), 0, 0.6, 0, g).rotation.x = 0.3; BOX(0.05, 0.5, 0.05, MAT("#1a1a1e"), 0, 0.75, -0.4, g); BOX(0.5, 0.04, 0.04, MAT("#1a1a1e"), 0, 1.0, -0.4, g); return g; }
function planterR() { const g = new THREE.Group(); CITY.add(g); BOX(1, 0.7, 1, MAT("#9a8a7a"), 0, 0.35, 0, g); PM(PG.sph, MATS("#4f9a4a"), 0.6, 0.5, 0.6, 0, 0.9, 0, g); return g; }
// Sperrzonen (dein Weg, Busse, Brunnen, Uhr)
const KEEP = [[-3, 16, -27, 15], [CLK[0] - 3, CLK[0] + 3, CLK[1] - 3, CLK[1] + 3], [-8, 3, 18, 28], [10, 22, 16, 28]], freeAt = (x, z, m = 0) => !KEEP.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m) && Math.hypot(x - FTC[0], z - FTC[1]) > 20;
const SMALL = []; for (let k = 0; k < 60; k++) { const x = -44 + rnd(k, 11) * 66, z = -64 + rnd(k, 12) * 106; if (!freeAt(x, z, 1)) continue; const g = [benchR, bin, bike, planterR][k % 4](); SMALL.push({ g, x, z, ry: rnd(k, 13) * 6, sp: 0.05 + rnd(k, 14) * 0.08, i: k }); }
// Litfaßsäulen (Rettungsinseln)
function litfass(x, z, k) { const g = new THREE.Group(); g.position.set(x, 0, z); CITY.add(g); const tex = ctex(256, 128, (c, w, h) => { const C = ["#e8b23a", "#2e7fc2", "#d94a3a", "#2aa36b", "#8a5ab0", "#f08a3a"]; for (let i = 0; i < 4; i++) { c.fillStyle = C[(i + k) % 6]; c.fillRect(i * w / 4, 0, w / 4, h); c.fillStyle = "#fff"; c.font = "900 22px Nunito"; c.fillText(["KINO", "OPER", "SALE", "ZOO"][(i + k) % 4], i * w / 4 + 8, 70); } });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.8, 18), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); c.position.y = 1.4; c.castShadow = c.receiveShadow = true; g.add(c); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.8, 0.25, 18), MAT("#2a5a3a")); top.position.y = 2.92; g.add(top); return g; }
for (const [x, z] of [[-10, 0], [-22, -8], [-30, 22], [-4, 30], [16, -30], [-26, -24], [8, 40], [-38, 4], [-14, -40]]) litfass(x, z, Math.round(x - z));
const PCARS = []; for (const [x, z, ry, c] of [[-6, 16, 0.4, 2], [-18, 14, 1.2, 4], [-24, -2, 2.0, 1], [-8, -12, 0.7, 7], [18, -6, 1.6, 5], [-32, 12, 2.8, 8]]) { const g = carR(CARC[c]); g.position.set(x, 0, z); g.rotation.y = ry; PCARS.push(g); }
// ---------- Menschen ----------
const ALL = [];
const mk = (i, o = {}, sc = 1) => { const p = person2(i, { boots: ["#2a2a30", "#f4f2ee", "#8a3a2a"][i % 3], ...o }); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); p.sc = sc; return p; };
const KUMPEL = mk(77, { top: "#e6b23a", hat: "#2e7fc2", hat2: "#f4f2ee" }); KUMPEL.seed = 77;
const THIEF = mk(92, GUENTHER_OPT, 1.05); THIEF.seed = 92;
// Günthers Gehstock (in der linken Hand)
const CANE = new THREE.Group(); { const m = MATS("#6a3a1e", { roughness: 0.6 }); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.85, 8), m); s.position.y = -0.425; CANE.add(s); const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12, Math.PI), m); h.position.set(0.07, 0.0, 0); CANE.add(h); }
THIEF.arms[0].add(CANE); CANE.position.set(0, -0.6, 0.08); CANE.rotation.x = 0;
const HATW = THIEF.hatG.clone(); HATW.scale.setScalar(1.05); CITY.add(HATW); HATW.visible = false;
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
const SUNDIR = new THREE.Vector3(-0.55, 0.2, -0.81).normalize();
LAMPS.forEach((l) => (l.material = MAT("#ffe2a8", { emissive: "#ffd28a", emissiveIntensity: 2.2 })));
const WALKERS = []; for (let k = 0; k < 16; k++) { const row = k % 2, p = mk(950 + k, { top: CLO[(k * 3) % 10] }, 0.95 + rnd(k, 321) * 0.1); Object.assign(p, row ? { fx: -50, x0: -46.5, z0: -60 + rnd(k, 322) * 110, dir: rnd(k, 323) < 0.5 ? 1 : -1 } : { fz: 50, x0: -46 + rnd(k, 324) * 66, z0: 47, dir: rnd(k, 325) < 0.5 ? 1 : -1 }, { seed: 950 + k, row }); WALKERS.push(p); }
const MEB = benchR(); MEB.position.set(5.6, 0, 9.6); MEB.rotation.y = 0.15;
const BUSA = busR("#f2c230", "100"), BUSB = busR("#f2c230", "M41"); for (const [b, z] of [[BUSA, -8.0], [BUSB, -13.0]]) { b.position.set(3.5, 0, z); b.rotation.y = Math.PI / 2; }
const PHONET = ctex(256, 512, () => {}); let PHONES = -1;
function phoneDraw(mode, n) { const st = mode * 100 + n; if (PHONES === st) return; PHONES = st; redraw(PHONET, (c, w, h) => { c.textAlign = "center"; c.textBaseline = "middle";
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#1a1a4a"); g.addColorStop(1, "#4a2a6a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 96px Nunito"; c.fillText("06:00", w / 2, h * 0.22); c.font = "900 26px Nunito"; c.fillText("Montag", w / 2, h * 0.31);
  c.fillStyle = n % 2 ? "#ffd21a" : "#ffffff"; c.font = "900 120px Nunito"; c.fillText("⏰", w / 2, h * 0.52); c.fillStyle = "#fff"; c.font = "900 40px Nunito"; c.fillText("WECKER", w / 2, h * 0.68);
  c.fillStyle = "#e3262b"; c.beginPath(); c.arc(w / 2, h * 0.86, 44, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "900 30px Nunito"; c.fillText("AUS", w / 2, h * 0.86); }); }
phoneDraw(0, 0);
function phoneMesh() { const g = new THREE.Group(); const b = BOX(0.075, 0.155, 0.009, MATS("#141418"), 0, 0, 0, g); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.067, 0.142), new THREE.MeshBasicMaterial({ map: PHONET, toneMapped: false })); s.position.z = 0.0052; g.add(s); return g; }
const PHONE = phoneMesh(); SC.add(PHONE); PHONE.scale.setScalar(1.6);
// ---------- Hände (blauer Hoodie, Hautfarbe) ----------
const HANDS = new THREE.Group(); HANDS.scale.setScalar(0.85); HANDS.position.y = 0.065; CAM.add(HANDS);
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); HANDS.add(g); const sl = new THREE.Mesh(capGeo(0.055, 0.34), MATS(ME_OPT.top)); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0, 0.26); g.add(sl); PM(PG.tor, MATS("#24489a"), 0.056, 0.056, 0.07, 0, 0, 0.05, g); PM(PG.sph, MATS(ME_OPT.skin), 0.046, 0.026, 0.07, 0, -0.004, -0.04, g); for (let f = 0; f < 4; f++) PM(PG.cap, MATS(ME_OPT.skin), 0.011, 0.016, 0.011, (f - 1.5) * 0.02 * -sd, -0.002, -0.115, g, Math.PI / 2); PM(PG.cap, MATS(ME_OPT.skin), 0.013, 0.016, 0.013, sd * -0.05, 0.004, -0.06, g, Math.PI / 2, sd * 0.6); return { g, sd }; });
const HPHONE = phoneMesh(); HAND[1].g.add(HPHONE); HPHONE.position.set(0, 0.02, -0.1); HPHONE.rotation.set(-1.2, 0, 0); HPHONE.scale.setScalar(1.1);
function render3D() { R3.render(SC, CAM); return glc; }
// ==================== Video 29: Der Mond verschwindet – Sterne, Mond, Globus, Riff, Nordsee, Balkon ====================
// Riesige Bodenfläche bis zum Horizont (Farbe = Nebel)
const GBM = new THREE.MeshBasicMaterial({ color: "#c89a7a" }); const GBIG = PLANE(30000, 30000, GBM, SC, 0, -0.6, 0, 0, -Math.PI / 2); GBIG.receiveShadow = false;
// ---------- Sterne (Nacht + Weltall) ----------
const STARF = new THREE.Group(); SC.add(STARF); const POLE = V3(0, Math.sin(0.916), -Math.cos(0.916)).normalize();
const STARM = []; { const n = 2400, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const u = rnd(k, 401) * 2 - 1, a = rnd(k, 402) * 6.283, r = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * r * 6000, u * 6000, Math.sin(a) * r * 6000], k * 3); const b = 0.3 + 0.7 * Math.pow(rnd(k, 403), 2.2), w = rnd(k, 404); col.set([b * (w < 0.15 ? 0.75 : 1), b * (w < 0.15 ? 0.88 : 1), b * (w > 0.85 ? 0.7 : 1)], k * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const st = ctex(32, 32, (c) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 32, 32); });
  const m1 = new THREE.PointsMaterial({ size: 6, sizeAttenuation: false, vertexColors: true, map: st, transparent: true, depthWrite: false, fog: false, toneMapped: false }); STARF.add(new THREE.Points(g, m1)); STARM.push(m1);
  const m = 3000, p2 = new Float32Array(m * 3); for (let k = 0; k < m; k++) { const a = rnd(k, 411) * 6.283, d = (rnd(k, 412) + rnd(k, 413) - 1) * 0.16; const v = V3(Math.cos(a), d, Math.sin(a)).normalize().applyAxisAngle(V3(1, 0, 0), 1.1).applyAxisAngle(V3(0, 1, 0), 0.6).multiplyScalar(6000); p2.set([v.x, v.y, v.z], k * 3); }
  const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(p2, 3)); const m2 = new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, color: "#9fb0e0", map: st, transparent: true, opacity: 0.55, depthWrite: false, fog: false, toneMapped: false }); STARF.add(new THREE.Points(g2, m2)); STARM.push(m2); }
// Lichtstrahlen unter Wasser
const RAYT = ctex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(200,250,255,0.55)"); g.addColorStop(1, "rgba(200,250,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const RAYS = []; for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5 + rnd(k, 811) * 3, 40), new THREE.MeshBasicMaterial({ map: RAYT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.visible = false; SC.add(m); RAYS.push(m); }
// Fische
const FISH = []; for (let k = 0; k < 16; k++) { const g = new THREE.Group(), m = MATS(["#9aa6b4", "#e8a03a", "#7a8a6a", "#d8783a"][k % 4], { roughness: 0.35, metalness: 0.3 }); PM(PG.sph, m, 0.09, 0.13, 0.3, 0, 0, 0, g); PM(PG.sph, MATS("#101010"), 0.022, 0.022, 0.022, 0.07, 0.04, 0.2, g); PM(PG.sph, MATS("#101010"), 0.022, 0.022, 0.022, -0.07, 0.04, 0.2, g);
  const tail = new THREE.Group(); tail.position.z = -0.28; g.add(tail); const tm = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4), m); tm.rotation.x = -Math.PI / 2; tm.position.z = -0.08; tm.scale.x = 0.3; tail.add(tm); g.scale.setScalar(3.2); g.visible = false; SC.add(g); FISH.push({ g, tail }); }
const UWL = new THREE.PointLight("#8ae8ff", 0, 40, 1.2); SC.add(UWL);
// ---------- Menschenmenge (Dächer) ----------
const CROWD = []; for (let k = 0; k < 16; k++) { const p = mk(1000 + k, { top: CLO[(k * 3 + 1) % 10], hat: rnd(k, 471) < 0.35 ? CLO[(k + 6) % 10] : undefined }, 0.93 + rnd(k, 473) * 0.12); p.seed = 1000 + k; p.k = k; CROWD.push(p); }
// Sonnenbrille für den Kumpel
const SHADES = new THREE.Group(); { const m = MATS("#101014", { roughness: 0.2, metalness: 0.5 }); for (const sx of [-0.075, 0.075]) BOX(0.11, 0.06, 0.02, m, sx, 0, 0, SHADES); BOX(0.05, 0.015, 0.02, m, 0, 0.015, 0, SHADES); KUMPEL.head.add(SHADES); SHADES.position.set(0, 0.04, 0.2); SHADES.visible = false; }
// ---------- Sonne (Scheibe am Himmel) ----------
const SUNSP = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,252,235,1)"); g.addColorStop(0.18, "rgba(255,245,210,1)"); g.addColorStop(0.24, "rgba(255,210,140,0.55)"); g.addColorStop(1, "rgba(255,160,80,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }));
SUNSP.scale.setScalar(1300); SC.add(SUNSP);
// ---------- Globus im All ----------
const GLO = new THREE.Group(); GLO.position.set(0, 3000, 0); SC.add(GLO); GLO.visible = false; const GR = 40;
const GLOTEX = (() => { const w = 1024, h = 512, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), im = x.createImageData(w, h);
  const B = [[-100, 45, 30, 17], [-85, 31, 12, 9], [-115, 60, 26, 11], [-72, 50, 11, 9], [-92, 17, 7, 6], [-82, 9, 4, 4], [-150, 64, 12, 6], [-42, 73, 13, 8], [-60, -10, 16, 17], [-66, -33, 8, 14], [-42, -8, 8, 8], [-71, -48, 4, 8],
    [14, 50, 15, 7], [26, 57, 10, 8], [-4, 40, 6, 5], [12, 43, 3, 5], [4, 46, 6, 4], [15, 64, 6, 8], [27, 65, 6, 5], [-2, 53, 3, 4], [-8, 53, 2, 2],
    [18, 9, 22, 14], [25, -14, 13, 14], [4, 16, 16, 8], [30, -27, 8, 6], [47, -19, 2, 6], [38, 8, 8, 7], [90, 52, 46, 15], [100, 30, 26, 12], [78, 20, 8, 10], [104, 13, 6, 8], [46, 25, 11, 8], [140, 62, 22, 10], [138, 37, 3, 6], [112, 0, 9, 5], [140, -5, 8, 4], [55, 40, 12, 8], [35, 39, 8, 4], [134, -25, 17, 10], [146, -40, 3, 3], [172, -42, 2, 5]];
  const n2 = (u, v) => { let s = 0, a = 1, f = 1; for (let o = 0; o < 4; o++) { s += a * (noise(u * f * 0.08 + 3.1 * o, 900 + o) + noise(v * f * 0.09 + 1.7 * o, 950 + o)) * 0.5; a *= 0.5; f *= 2.1; } return s; };
  for (let j = 0; j < h; j++) { const lat = 90 - (j + 0.5) / h * 180; for (let i = 0; i < w; i++) { const lon = (i + 0.5) / w * 360 - 180; let L = -1; for (const [bx, by, rx, ry] of B) { let dx = lon - bx; if (dx > 180) dx -= 360; if (dx < -180) dx += 360; L = Math.max(L, 1 - Math.hypot(dx / rx, (lat - by) / ry)); }
      const nn = n2(lon, lat); L += nn * 0.45; if (lat < -68) L = 1; const k = (j * w + i) * 4; let r, g, b;
      if (L > 0) { const des = clamp(1 - Math.abs(Math.abs(lat) - 23) / 12) * clamp(0.5 + nn * 2) * (lon > -20 && lon < 60 && lat > 0 ? 1.3 : 0.6), ice = clamp((Math.abs(lat) - 66) / 6); r = lerp(lerp(70, 200, des), 245, ice); g = lerp(lerp(140, 172, des), 248, ice); b = lerp(lerp(60, 108, des), 255, ice); const sh = 0.85 + 0.3 * nn; r *= sh; g *= sh; b *= sh; }
      else { const sh = clamp(1 + L * 4); r = lerp(22, 40, sh); g = lerp(70, 120, sh); b = lerp(150, 200, sh); if (Math.abs(lat) > 78) { r = 235; g = 245; b = 255; } }
      im.data[k] = r; im.data[k + 1] = g; im.data[k + 2] = b; im.data[k + 3] = 255; } }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const GLOU = { map: { value: GLOTEX }, uIce: { value: 78 }, uHot: { value: 0 }, uSun: { value: V3(1, 0.2, 0.3).normalize() }, uAmb: { value: 0.1 } };
const GLOM = new THREE.ShaderMaterial({ uniforms: GLOU, fog: false,
  vertexShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }",
  fragmentShader: "uniform sampler2D map; uniform float uIce, uHot, uAmb; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; varying vec3 vV;\n void main(){ vec3 c = texture2D(map, vUv).rgb; bool water = c.b > c.r * 1.35 && c.b > c.g * 1.05 && c.r < 0.6; float lat = (vUv.y - 0.5) * 180.; float al = abs(lat);\n float wob = (sin(vUv.x * 40.) + sin(vUv.x * 17. + 2.)) * 1.6; float ice = smoothstep(uIce + wob + 1.5, uIce + wob - 1.5, al) ; ice = 1. - ice; ice = al > uIce + wob ? 1. : 0.; c = mix(c, water ? vec3(0.78, 0.86, 0.95) : vec3(0.94, 0.96, 1.0), ice * 0.92);\n if (!water && al < 62. && ice < 0.5) c = mix(c, vec3(0.72, 0.48, 0.24) * (0.8 + 0.4 * fract(sin(dot(floor(vUv * 200.), vec2(12.9, 78.2))) * 43758.)), uHot * 0.8);\n vec3 n = normalize(vN); float d = dot(n, uSun); float lit = smoothstep(-0.12, 0.25, d); vec3 col = c * (uAmb + 1.05 * lit); vec3 hv = normalize(uSun + vV); col += (water && ice < 0.5 ? 0.5 : 0.08) * pow(max(dot(n, hv), 0.), 40.) * lit; float fr = pow(1. - max(dot(n, vV), 0.), 2.5); col += vec3(0.3, 0.6, 1.0) * fr * (0.15 + 0.85 * lit);\n gl_FragColor = vec4(col, 1.);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }" });
const GTILT = new THREE.Group(); GLO.add(GTILT);
const GLOBE = new THREE.Mesh(new THREE.SphereGeometry(GR, 96, 64), GLOM); GTILT.add(GLOBE);
// Atmosphäre (Leuchtrand)
{ const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 96, 128, 128, 128); g.addColorStop(0, "rgba(120,190,255,0.55)"); g.addColorStop(0.35, "rgba(90,160,255,0.25)"); g.addColorStop(1, "rgba(60,120,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(GR * 2.68); s.renderOrder = -1; GLO.add(s); GLO.userData.atm = s; }
const llv = (lat, lon, r = GR) => { const la = lat * Math.PI / 180, lo = lon * Math.PI / 180; return V3(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r); };
// Berlin-Pin
const BPIN = new THREE.Group(); GLOBE.add(BPIN); { const p = llv(52.5, 13.4); BPIN.position.copy(p); BPIN.lookAt(p.clone().multiplyScalar(2)); const m = new THREE.MeshBasicMaterial({ color: "#ff2a2a", toneMapped: false }); const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 12), m); c.rotation.x = -Math.PI / 2; c.position.z = 1.1; BPIN.add(c); const b = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), m); b.position.z = 2.4; BPIN.add(b); }
// Sonne im All
const SUNSP2 = new THREE.Sprite(SUNSP.material.clone()); SUNSP2.scale.setScalar(260); SC.add(SUNSP2); SUNSP2.visible = false;
// Wolken am Himmel (Tag)
const CLOUDT = ctex(256, 128, (c, w, h) => { for (let i = 0; i < 26; i++) { const x = 30 + rnd(i, 821) * 196, y = 50 + rnd(i, 822) * 40, r = 18 + rnd(i, 823) * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
const CLOUDS = []; for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: CLOUDT, transparent: true, depthWrite: false, fog: false, opacity: 0.85 })); const a = rnd(k, 831) * 6.283, r = 1500 + rnd(k, 832) * 2500; s.position.set(Math.cos(a) * r, 380 + rnd(k, 833) * 500, Math.sin(a) * r); s.scale.set(900 + rnd(k, 834) * 700, 300 + rnd(k, 835) * 200, 1); SC.add(s); CLOUDS.push(s); }

// ==================== Video 29: Mond ====================
const MOONTEX = ctex(512, 256, (c, w, h) => { c.fillStyle = "#cfccc4"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const x = [120, 170, 210, 250, 300, 150, 340, 90, 270][i] / 512 * w, y = [80, 110, 70, 120, 95, 150, 140, 120, 170][i] / 256 * h, r = 18 + rnd(i, 71) * 34; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(90,92,100,0.75)"); g.addColorStop(0.7, "rgba(100,102,110,0.55)"); g.addColorStop(1, "rgba(100,102,110,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r * 1.4, r, 0, 0, 7); c.fill(); }
  for (let i = 0; i < 420; i++) { const x = rnd(i, 72) * w, y = rnd(i, 73) * h, r = 1 + Math.pow(rnd(i, 74), 3) * 14; c.fillStyle = "rgba(60,60,66,0.35)"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,250,0.35)"; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.25, r * 0.7, 0, 7); c.fill(); }
  for (let i = 0; i < 4000; i++) { c.fillStyle = rnd(i, 75) < 0.5 ? "#00000010" : "#ffffff12"; c.fillRect(rnd(i, 76) * w, rnd(i, 77) * h, 2, 2); } });
// Mond am Himmel (Kugel, leicht übergroß) + Halo
const SKYMOON = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ map: MOONTEX, color: "#fff8e8", fog: false, toneMapped: false })); SC.add(SKYMOON);
const HALOT = ctex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, "rgba(220,230,255,0.55)"); g.addColorStop(0.4, "rgba(180,200,255,0.18)"); g.addColorStop(1, "rgba(160,180,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
const MHALO = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALOT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, toneMapped: false })); SC.add(MHALO);
const MOONL = new THREE.DirectionalLight("#a8c0ff", 0); SC.add(MOONL); SC.add(MOONL.target);
// Funken beim Verschwinden
const SPARK = []; for (let k = 0; k < 24; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALOT, color: "#fff6d0", transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.visible = false; SC.add(s); SPARK.push(s); }
// Mond am Globus
const GMU = { map: { value: MOONTEX }, uSun: { value: V3(1, 0, 0) } };
const GMOON = new THREE.Mesh(new THREE.SphereGeometry(GR * 0.27, 48, 32), new THREE.ShaderMaterial({ uniforms: GMU, fog: false, transparent: true,
  vertexShader: "varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.); }",
  fragmentShader: "uniform sampler2D map; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; void main(){ vec3 c = texture2D(map, vUv).rgb; float l = smoothstep(-0.1, 0.3, dot(normalize(vN), uSun)); gl_FragColor = vec4(c * (0.12 + 1.0 * l), 1.);\n #include <colorspace_fragment>\n }" })); GLO.add(GMOON);
// Flutberg (Wasserhülle, zum Mond gestreckt)
const TIDE = new THREE.Mesh(new THREE.SphereGeometry(GR * 1.005, 64, 48), new THREE.ShaderMaterial({ fog: false, transparent: true, depthWrite: false, uniforms: { uO: { value: 0.6 } }, side: THREE.DoubleSide,
  vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }",
  fragmentShader: "uniform float uO; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1. - abs(dot(normalize(vN), vV)), 1.6); gl_FragColor = vec4(vec3(0.3, 0.75, 1.0) * (0.8 + f), uO * (0.45 + 0.5 * f)); }" })); GLO.add(TIDE);
// Erdachse
const AXIS = new THREE.Group(); GTILT.add(AXIS); { const m = new THREE.MeshBasicMaterial({ color: "#ffd21a", toneMapped: false }); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, GR * 2.9, 12), m); AXIS.add(c); for (const sy of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3.2, 12), m); h.position.y = sy * GR * 1.45; if (sy < 0) h.rotation.x = Math.PI; AXIS.add(h); } }
// ==================== Nordsee (Watt, Pegel, Deich) – weit weg ====================
const NORD = new THREE.Group(); NORD.position.set(4000, 0, 0); SC.add(NORD); NORD.visible = false;
{ const mud = ctex(512, 512, (c, w, h) => { c.fillStyle = "#7a6a52"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = rnd(i, 501) < 0.5 ? "rgba(60,50,38,0.25)" : "rgba(170,160,140,0.2)"; c.beginPath(); c.ellipse(rnd(i, 502) * w, rnd(i, 503) * h, 3 + rnd(i, 504) * 18, 1.5 + rnd(i, 505) * 3, 0, 0, 7); c.fill(); } }); mud.wrapS = mud.wrapT = THREE.RepeatWrapping; mud.repeat.set(30, 30);
  const g = new THREE.PlaneGeometry(600, 600, 60, 60); g.rotateX(-Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, -0.035 * z - 1.5 + 0.25 * noise(x * 0.05, 3) + (z < -30 ? 0.02 * (z + 30) : 0)); } g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: mud, roughness: 0.35, metalness: 0.1 })); m.receiveShadow = true; NORD.add(m);
  // Deich (hinten, +z) mit Gras
  const dk = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 600, 24, 1, false, 0, Math.PI), MATS("#6fa04a", { roughness: 0.9 })); dk.rotation.set(0, 0, Math.PI / 2); dk.position.set(0, -2.5, 60); dk.scale.set(1, 1, 0.6); NORD.add(dk);
  // Schafe
  for (let k = 0; k < 9; k++) { const s = new THREE.Group(); s.position.set(-40 + k * 9 + rnd(k, 511) * 4, 3.6 + 0.6 * rnd(k, 512), 57 + rnd(k, 513) * 2); s.rotation.y = rnd(k, 514) * 6.28; PM(PG.sph, MATS("#f4f2ea", { roughness: 1 }), 0.7, 0.5, 0.45, 0, 0.6, 0, s); PM(PG.sph, MATS("#2a2624"), 0.22, 0.2, 0.18, 0.75, 0.75, 0, s); for (const [a, b] of [[0.4, 0.25], [0.4, -0.25], [-0.4, 0.25], [-0.4, -0.25]]) PM(PG.cyl, MATS("#2a2624"), 0.06, 0.4, 0.06, a, 0.2, b, s); NORD.add(s); }
  // Leuchtturm
  const lt = new THREE.Group(); lt.position.set(70, 0, 40); NORD.add(lt); for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(2.6 - k * 0.22, 2.8 - k * 0.22, 4.5, 20), MATS(k % 2 ? "#f4f2ee" : "#d22a2a")); c.position.y = 2.25 + k * 4.5; c.castShadow = true; lt.add(c); } PM(PG.cyl, MATS("#2a3440"), 1.6, 3, 1.6, 0, 28.5, 0, lt); PM(PG.cyl, MATS("#fff6c0", { emissive: "#ffe080", emissiveIntensity: 1 }), 1.3, 2.2, 1.3, 0, 28.5, 0, lt); PM(new THREE.ConeGeometry(1, 1, 20), MATS("#d22a2a"), 2.2, 2.6, 2.2, 0, 31.2, 0, lt);
  // Boote auf dem Watt
  for (let k = 0; k < 3; k++) { const b = new THREE.Group(); b.position.set(-22 + k * 20, 0, -6 - k * 9); b.rotation.set(0, 0.6 * k - 0.4, 0.12 * (k - 1)); NORD.add(b); const hm = MATS(["#2a5a9a", "#c0392b", "#f4f2ee"][k]); PM(PG.sph, hm, 1.4, 0.7, 3.6, 0, 0, 0, b); BOX(2.2, 0.15, 6, MATS("#c8a070"), 0, 0.55, 0, b); BOX(0.15, 7, 0.15, MATS("#e8e4dc"), 0, 4, 0.6, b); BOX(1.2, 1, 1.4, MATS("#f4f2ee"), 0, 1.1, -1.4, b); NORD.userData["b" + k] = b; } }
// Pegel (Messlatte) mit Markierungen 0–4 m
const PEGT = ctex(128, 1024, (c, w, h) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { c.fillStyle = k % 2 ? "#f4f2ee" : "#d22a2a"; c.fillRect(0, h - (k + 1) * h / 16, w * 0.45, h / 16); } c.fillStyle = "#1a1a1a"; c.font = "900 52px Nunito"; c.textAlign = "center"; for (let m = 0; m <= 4; m++) { const y = h - m * h / 4; c.fillRect(0, y - 3, w, 6); if (m > 0 && m < 4) c.fillText(m + " m", w * 0.72, y + 18); } });
const PEGEL = new THREE.Group(); PEGEL.position.set(-3, 0, -2); NORD.add(PEGEL); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.2, 0.25), [MAT("#e8e4dc"), MAT("#e8e4dc"), MAT("#e8e4dc"), MAT("#e8e4dc"), new THREE.MeshStandardMaterial({ map: PEGT, roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: PEGT, roughness: 0.6 })]); b.position.y = -1.5 + 2.6; b.castShadow = true; PEGEL.add(b); BOX(0.3, 3, 0.3, MAT("#5a4a3a"), 0, -2.5, -0.3, PEGEL); }
// Geister-Linie „früher 3 m“
const GHOSTL = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.14), new THREE.MeshBasicMaterial({ color: "#ff4a4a", transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); NORD.add(GHOSTL); GHOSTL.position.set(-3, -1.5 + 3, -1.7); GHOSTL.visible = false;
const NWT = ctex(512, 512, (c, w, h) => { c.fillStyle = "#4a7f9a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd(i, 521) * w, y = rnd(i, 522) * h, r = 6 + rnd(i, 523) * 30; c.strokeStyle = rnd(i, 524) < 0.5 ? "rgba(255,255,255,0.12)" : "rgba(10,40,70,0.14)"; c.lineWidth = 2 + rnd(i, 525) * 3; c.beginPath(); c.ellipse(x, y, r, r * 0.35, 0, 0, 7); c.stroke(); } }); NWT.wrapS = NWT.wrapT = THREE.RepeatWrapping; NWT.repeat.set(80, 80);
const NSEA = PLANE(1200, 1200, new THREE.MeshStandardMaterial({ map: NWT, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.88 }), NORD, 0, -1.5, 0, 0, -Math.PI / 2);
// ==================== Korallenriff (unter Wasser) – weit weg ====================
const REEF = new THREE.Group(); REEF.position.set(-4000, 0, 0); SC.add(REEF); REEF.visible = false; const REEF_TIPS = [];
{ const sand = ctex(256, 256, (c, w, h) => { c.fillStyle = "#d8c8a0"; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = rnd(i, 531) < 0.5 ? "rgba(120,100,70,0.18)" : "rgba(255,250,230,0.2)"; c.fillRect(rnd(i, 532) * w, rnd(i, 533) * h, 3, 2); } }); sand.wrapS = sand.wrapT = THREE.RepeatWrapping; sand.repeat.set(20, 20);
  const g = new THREE.PlaneGeometry(200, 200, 40, 40); g.rotateX(-Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, 0.8 * noise(P.getX(i) * 0.08, 7) + 0.6 * noise(P.getZ(i) * 0.1, 8)); g.computeVertexNormals(); NORD.userData.rg = g; REEF.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: sand, roughness: 0.9 })));
  const CC = ["#ff6a8a", "#ff9a4a", "#b06ad8", "#ffd04a", "#4ad8c0", "#ff5a5a", "#e87ad8", "#6ac0ff"];
  for (let k = 0; k < 70; k++) { const a = rnd(k, 541) * 6.283, r = 1.5 + Math.sqrt(rnd(k, 542)) * 18, x = Math.cos(a) * r, z = Math.sin(a) * r - 4, typ = k % 4, col = CC[k % 8], m = MATS(col, { roughness: 0.6, emissive: col, emissiveIntensity: 0.12 }), g2 = new THREE.Group(); g2.position.set(x, 0.3, z); REEF.add(g2); const i0 = REEF_TIPS.length;
    if (typ === 0) { for (let j = 0; j < 7; j++) { const b = new THREE.Mesh(PG.cyl, m), an = j * 0.9 + rnd(k + j, 543), ln = 0.9 + rnd(k + j, 544) * 1.2; b.scale.set(0.09, ln, 0.09); b.position.set(Math.cos(an) * 0.25, ln / 2, Math.sin(an) * 0.25); b.rotation.set(Math.sin(an) * 0.45, 0, Math.cos(an) * 0.45); g2.add(b); const tip = V3(x + Math.cos(an) * (0.25 + ln * 0.42), 0.3 + ln * 0.95, z + Math.sin(an) * (0.25 + ln * 0.42)); REEF_TIPS.push(tip); PM(PG.sph, m, 0.12, 0.12, 0.12, tip.x - x, tip.y - 0.3, tip.z - z, g2); } }
    else if (typ === 1) { PM(PG.sph, m, 0.55, 0.38, 0.55, 0, 0.12, 0, g2); REEF_TIPS.push(V3(x, 1.0, z)); }
    else if (typ === 2) { const f = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20, 0, Math.PI), MATS(col, { side: THREE.DoubleSide, roughness: 0.7, emissive: col, emissiveIntensity: 0.15 })); f.rotation.y = rnd(k, 545) * 3; f.position.y = 0.1; g2.add(f); REEF_TIPS.push(V3(x, 1.3, z)); }
    else { for (let j = 0; j < 9; j++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.8, 5), m); c.position.set((rnd(k + j, 546) - 0.5) * 0.5, 0.4, (rnd(k + j, 547) - 0.5) * 0.5); c.rotation.set((rnd(k + j, 548) - 0.5) * 0.7, 0, (rnd(k + j, 549) - 0.5) * 0.7); g2.add(c); } REEF_TIPS.push(V3(x, 0.9, z)); }
    g2.scale.setScalar(1.5 + rnd(k, 550) * 1.2); for (let q = i0; q < REEF_TIPS.length; q++) REEF_TIPS[q].sub(g2.position).multiplyScalar(g2.scale.x).add(g2.position); }
  for (let k = 0; k < 14; k++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5 + rnd(k, 551) * 2, 0), MATS("#7a6a5a", { roughness: 1, flatShading: true })); const a = rnd(k, 552) * 6.283, d = 6 + rnd(k, 553) * 24; r.position.set(Math.cos(a) * d, 0.3, Math.sin(a) * d - 4); r.scale.y = 0.6; REEF.add(r); } }
// Wasseroberfläche von unten
const RSURF = PLANE(400, 400, new THREE.MeshBasicMaterial({ color: "#8ad8f0", side: THREE.BackSide, transparent: true, opacity: 0.55, fog: false }), REEF, 0, 16, 0, 0, -Math.PI / 2);
// Eier-Perlen (Laichen)
const EGGS = []; { const t = PUFFT; for (let k = 0; k < 260; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: ["#ffb0c8", "#ffc890", "#fff0f0"][k % 3], transparent: true, depthWrite: false, fog: true, toneMapped: false })); s.visible = false; REEF.add(s); EGGS.push(s); } }
// ==================== Balkon mit Mond-Lampe (Günther) ====================
const BALC = new THREE.Group(); CITY.add(BALC); const BAL_Y = 12.8;
const MLAMP = new THREE.Mesh(new THREE.SphereGeometry(0.75, 40, 28), new THREE.MeshStandardMaterial({ map: MOONTEX, emissiveMap: MOONTEX, emissive: "#fff6e0", emissiveIntensity: 1.25, roughness: 0.9 })); const MLAMPL = new THREE.PointLight("#fff2d8", 0, 12, 2);
const MHALO2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALOT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.9 }));
// Liegestuhl + Zeitung
const DECK = new THREE.Group(); const PAPER = new THREE.Group();
const PAPT = ctex(512, 360, (c, w, h) => { c.fillStyle = "#f2efe6"; c.fillRect(0, 0, w, h); c.fillStyle = "#1a1a1a"; c.font = "900 44px Nunito"; c.textAlign = "center"; c.fillText("BERLINER ABENDPOST", w / 2, 52); c.fillRect(20, 66, w - 40, 4); c.fillStyle = "#c0392b"; c.font = "900 58px Nunito"; c.fillText("MOND SPURLOS", w / 2, 140); c.fillText("VERSCHWUNDEN!", w / 2, 200); c.fillStyle = "#555"; for (let k = 0; k < 9; k++) c.fillRect(30 + (k % 3) * 160, 230 + Math.floor(k / 3) * 36, 140, 10); });
const RB = (() => { const c = BLDS.filter((b) => b.z1 === 50 && b.h < 40 && b.h > 16); return c.sort((a, b) => Math.abs((a.x0 + a.x1) / 2 + 4) - Math.abs((b.x0 + b.x1) / 2 + 4))[0] || BLDS[0]; })();
const RX = (RB.x0 + RB.x1) / 2, BZ = RB.z1;
{ BALC.position.set(RX, BAL_Y, BZ); const cm = MAT("#d8d2c6"), rm = MATS("#2a2a30", { metalness: 0.5, roughness: 0.4 });
  BOX(5.2, 0.25, 2.0, cm, 0, -0.12, -1.0, BALC); BOX(5.2, 0.12, 0.06, rm, 0, 1.05, -1.97, BALC); for (const sx of [-1, 1]) BOX(0.06, 0.12, 2.0, rm, sx * 2.57, 1.05, -1.0, BALC);
  for (let k = 0; k <= 20; k++) BOX(0.035, 1.05, 0.035, rm, -2.55 + k * 0.255, 0.52, -1.97, BALC); for (const sx of [-1, 1]) for (let k = 0; k < 8; k++) BOX(0.035, 1.05, 0.035, rm, sx * 2.57, 0.52, -1.97 + k * 0.25, BALC);
  // Balkontür (warm beleuchtet) + Pflanzen
  BOX(1.2, 2.3, 0.1, MAT("#ffd9a0", { emissive: "#ffc070", emissiveIntensity: 0.8 }), 1.2, 1.15, -0.02, BALC); BOX(1.36, 2.42, 0.06, MAT("#f2eee6"), 1.2, 1.15, 0.0, BALC);
  for (const [x, c] of [[-2.2, "#3a8a3a"], [2.25, "#4a9a3a"]]) { PM(PG.cyl, MATS("#b8643a"), 0.22, 0.35, 0.22, x, 0.17, -1.6, BALC); PM(PG.sph, MATS(c), 0.38, 0.45, 0.38, x, 0.65, -1.6, BALC); }
  // Lampen-Galgen mit Kette, Mond hängt davor
  const gm = MATS("#3a3a40", { metalness: 0.6, roughness: 0.35 }); BOX(0.1, 3.6, 0.1, gm, -1.9, 1.8, -1.85, BALC); BOX(0.1, 0.1, 1.6, gm, -1.9, 3.55, -2.6, BALC);
  for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(PG.tor, gm); r.scale.setScalar(0.06); r.position.set(-1.9, 3.45 - k * 0.09, -3.35); r.rotation.y = k * 1.57; BALC.add(r); }
  MLAMP.position.set(-1.9, 2.15, -3.35); BALC.add(MLAMP); MLAMPL.position.copy(MLAMP.position).add(V3(0.3, 0, 0.4)); BALC.add(MLAMPL); MHALO2.position.copy(MLAMP.position); MHALO2.scale.setScalar(4.2); BALC.add(MHALO2);
  // Liegestuhl
  const wm = MATS("#c8a070"), sm = MATS("#2e7fc2"); DECK.position.set(0.2, 0, -1.0); BALC.add(DECK); BOX(0.75, 0.06, 1.1, sm, 0, 0.42, 0.1, DECK).rotation.x = 0.1; const bk = BOX(0.75, 0.06, 0.9, sm, 0, 0.78, 0.68, DECK); bk.rotation.x = 1.0; for (const sx of [-1, 1]) { BOX(0.05, 0.05, 1.5, wm, sx * 0.4, 0.36, 0.25, DECK).rotation.x = 0.35; BOX(0.05, 0.05, 1.4, wm, sx * 0.4, 0.4, 0.3, DECK).rotation.x = -0.45; }
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshStandardMaterial({ map: PAPT, side: THREE.DoubleSide, roughness: 0.9 })); pp.rotation.y = Math.PI; PAPER.add(pp); SC.add(PAPER); PAPER.visible = false; }
// Sonnenfinsternis-Brillen (Pappe)
const EGL = []; for (const p of [KUMPEL, MEFULL, ...CROWD.slice(0, 10)]) { const g = new THREE.Group(), fm = MATS("#f4f2ee"), lm = MATS("#101014", { roughness: 0.15, metalness: 0.4 }); BOX(0.3, 0.09, 0.012, fm, 0, 0, 0, g); for (const sx of [-0.07, 0.07]) BOX(0.1, 0.055, 0.016, lm, sx, 0, 0.004, g); p.head.add(g); g.position.set(0, 0.04, 0.2); g.visible = false; EGL.push(g); }
// ===== Video 29: 2D-Nachbearbeitung (Tilt-Shift, Bloom, Grading) + HUD =====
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
function sideHud(t, place, l1, v1, c1, l2, v2, t0) { screen(); ctx.save(); const a = clamp((t - t0) / 0.3); ctx.globalAlpha = a; ctx.translate(70 - (1 - a) * 40, 640); ctx.textAlign = "left"; ctx.shadowColor = "#000000b0"; ctx.shadowBlur = 12;
  const tx = (s, y, size, fill) => { ctx.font = `900 ${size}px Nunito`; ctx.fillStyle = fill; ctx.textBaseline = "middle"; ctx.fillText(s, 0, y); };
  tx(place, 0, 36, "#ffffff"); tx(l1, 46, 22, "#ffffffb0"); tx(v1, 84, 46, c1); tx(l2, 132, 22, "#ffffffb0"); tx(v2, 168, 40, "#ffb36a"); ctx.restore(); }
function clockStr(h) { const d = Math.floor(h / 24) + 1, hh = Math.floor(h % 24), mm = Math.floor((h * 60) % 60), p2 = (x) => String(x).padStart(2, "0"); return `TAG ${d} · ${p2(hh)}:${p2(inZR(TNOW) ? Math.floor(mm / 10) * 10 : mm)}`; }
function hud(t, s) {
  if (t < T.s1 + 0.25 || t > T.s11 - 0.1) return;
  const h = HRS(t), t0 = T.s1 + 0.25, a = back(clamp((t - t0) / 0.25)), zr = inZR(t), glob = isGlobe(s), reef = isReef(s), nord = isNord(s);
  let tj = 0; for (const [x] of ZR()) if (t > x) tj = x;
  const clk = !glob && !reef && !sceneIn(s, "split", "sunmoon");
  if (clk) hudBox(nord ? "UHRZEIT AN DER NORDSEE" : "UHRZEIT IN BERLIN", clockStr(h), zr ? "#ffd21a" : "#ffffff", a * (zr ? 1.06 : 1) * pop(t, tj));
  if (s.n === "gtilt") { const yrs = Math.round(lerp(0, 9, ramp(t, s.a, s.b))); hudBox("ZEIT OHNE MOND", "+" + yrs + " MIO. JAHRE", "#ffd21a", pop(t, s.a), 230); }
  if (zr) { screen(); ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 14); ctx.shadowColor = "#000"; ctx.shadowBlur = 10; text("⏩ ZEITRAFFER ⏩", 540, clk || s.n === "gtilt" ? 368 : 240, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); ctx.restore(); }
  factCard(t);
  if (glob || sceneIn(s, "split", "sunmoon")) return;
  const mo = moonOn(t), mv = mo ? "VOLLMOND 🌕" : t > T.g1 ? "BEI GÜNTHER 😅" : "WEG ❌", mc = mo ? "#fff2c0" : "#ff6a5a";
  if (nord) sideHud(t, "NORDSEE", "MOND", s.n === "nord0" ? "VOLLMOND 🌕" : "WEG ❌", s.n === "nord0" ? "#fff2c0" : "#ff6a5a", "TIDENHUB", s.n === "nord0" ? "3 m" : "1 m", s.a);
  else if (reef) sideHud(t, "AUSTRALIEN", "MOND", s.n !== "chaos" ? "VOLLMOND 🌕" : "WEG ❌", s.n !== "chaos" ? "#fff2c0" : "#ff6a5a", "KORALLEN", s.n === "chaos" ? "DURCHEINANDER" : s.n === "spawn" ? "LAICHEN 🥚" : "WARTEN", s.a);
  else if (s.n === "eclipse") sideHud(t, "BERLIN", "MOND", "WEG ❌", "#ff6a5a", "SONNENFINSTERNIS", "NIE WIEDER", s.a);
  else sideHud(t, "BERLIN", "MOND", mv, t > T.g1 ? "#ffd21a" : mc, "NACHTHIMMEL", mo ? "HELL" : "STOCKDUNKEL", t0);
}
// Fakten-Karten („Wusstest du?“)
const FACTS = () => [[T.fturm - 0.05, T.pl - 0.2, "🌕", "Der Mond ist 384.400 km entfernt", "und rund 4,5 Mrd. Jahre alt."], [T.dk - 0.2, T.flut - 0.1, "💡", "Selbst Vollmond ist rund 400.000-mal", "dunkler als die Sonne."], [T.sonne + 0.2, T.nordsee - 0.2, "☀️", "Die Sonne macht nur", "ein Drittel der Gezeiten."], [T.reef + 0.1, T.nacht - 0.4, "🪸", "Über 130 Korallenarten laichen", "dort in derselben Nacht."], [T.denn + 0.1, T.achse - 0.1, "☀️", "Die Sonne ist 400-mal größer als der Mond –", "aber auch 400-mal weiter weg."], [T.erdachse + 0.6, T.mio - 0.2, "🌍", "Heute schwankt die Erdachse nur", "zwischen 22,1° und 24,5°."], [T.lampe, T.s11 - 0.15, "📅", "Übrigens: Das Wort „Monat“", "kommt von „Mond“."]];
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#0c1420E6", { lw: 6, stroke: "#ffd21a" }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5, stroke: "#1a0f10" }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 40, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 40, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
// ===== Video 29: Was passiert, wenn der Mond plötzlich verschwindet? – Nächte, Gezeiten, Korallen, Finsternis, Erdachse, Günthers Balkon =====
let BLACK = 0, WHITE = 0, RED = 0;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const LD = (t, x, y, z, d, fov) => L(t, x, y, z, x + d.x, y + d.y, z + d.z, fov);
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const pl = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
// ---------- Zeit ----------
const ZR = () => [[T.s1 + 0.05, T.fturm - 0.1], [T.meer + 0.3, T.klein - 0.05], [T.nordsee - 0.1, T.tiere - 0.05], [T.mio - 0.1, T.jahres - 0.05]];
const inZR = (t) => ZR().some(([a, b]) => t > a && t < b);
const HK = () => [[T.s1, 18.4], [T.fturm - 0.1, 21.8], [T.x1 + 3, 21.9], [T.flut, 22.0], [T.meer + 0.3, 30.0], [T.klein - 0.05, 36.3], [T.nordsee - 0.1, 702.0], [T.tiere - 0.05, 708.3], [T.finster, 2076.5], [T.achse, 2076.6], [T.wer, 2087.2], [T.ende, 2087.4]];
let _HK = null; const HRS = (t) => pl(_HK || (_HK = HK()), t);
const POP = () => T.pl + 0.12;
// ---------- Himmelsrichtungen ----------
const C_RISE = [95, 3.5, 95];
const MAZ = (() => { const d = V3(FTC[0] + 6 - C_RISE[0], 0, FTC[1] - 10 - C_RISE[2]).normalize(); return d; })();
function moonDir(t) { const el = (t < T.fturm ? lerp(14, 44, eio(ramp(t, T.s1, T.fturm))) : 44) * Math.PI / 180; return V3(MAZ.x * Math.cos(el), Math.sin(el), MAZ.z * Math.cos(el)).normalize(); }
const moonOn = (t) => t < POP();
// ---------- Orte ----------
const MEB_P = [5.6, 9.6], SEATY = 0.49, KUP = [7.3, 11.3];
const GLOBES = ["gtide", "gtide2", "gaxis", "gtilt", "gice"];
const isGlobe = (s) => GLOBES.includes(s.n);
const isNord = (s) => s.n === "nord0" || s.n === "nord";
const isReef = (s) => ["reef1", "spawn", "chaos"].includes(s.n);
const isDay = (s) => ["eclipse", "sunmoon"].includes(s.n) || isNord(s);
// ---------- Szenen (Endzeit, Name) ----------
const SCN = () => [[T.fturm - 0.1, "drone"], [T.pl - 0.15, "rise"], [T.weg + 0.35, "plopp"], [T.x1, "street"], [T.dunkel, "kumpel"], [T.dafuer - 0.1, "split"], [T.flut, "stars"], [T.meer + 0.3, "gtide"], [T.klein, "nord0"], [T.nordsee - 0.1, "gtide2"], [T.tiere, "nord"], [T.nacht - 0.3, "reef1"], [T.verpassen - 0.5, "spawn"], [T.finster, "chaos"], [T.denn - 0.1, "eclipse"], [T.achse, "sunmoon"], [T.mio - 0.1, "gaxis"], [T.jahres, "gtilt"], [T.wer, "gice"], [T.frag - 0.1, "wer"], [T.s10, "gbal"], [T.s11, "read"], [1e9, "end"]];
let _SCN = null; function sceneAt(t) { const S = _SCN || (_SCN = SCN()); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const CUTS = () => (_SCN || (_SCN = SCN())).slice(0, -1).map((s) => s[0]);
const sceneIn = (s, ...n) => n.includes(s.n);
// ---------- Gezeiten ----------
const TIDEH = (t, s) => { if (s.n === "nord0") { const u = ramp(t, s.a, s.b); return -1.5 + 1.5 * (1 - Math.cos(u * Math.PI * 2.0 + 0.2)) ; } const u = ramp(t, s.a, s.b); return -1.5 + 0.5 * (1 - Math.cos(u * Math.PI * 2.0 + 0.2)); };
// ---------- Kamera ----------
const GC = () => GLO.position;
function gcam(t, el, az, dist, fov, ty = 0, tx = 0) { dist *= 1.65; const g = GC(), c = Math.cos(el); return L(t, g.x + Math.sin(az) * c * dist, g.y + Math.sin(el) * dist, g.z + Math.cos(az) * c * dist, g.x + tx, g.y + ty, g.z, fov); }
const BALW = () => BALC.localToWorld(V3(0, 0, 0));
function camFor(s, t) {
  const u = eio(ramp(t, s.a, s.b)), lu = ramp(t, s.a, s.b), ox = NORD.position.x, rx = REEF.position.x;
  switch (s.n) {
    case "drone": return L(t, lerp(170, 120, u), lerp(120, 80, u), lerp(190, 140, u), FTC[0], lerp(120, 150, u), FTC[1], 52);
    case "rise": { const m = moonDir(t).add(V3(0, lerp(-0.2, -0.08, u), 0)); return LD(t, C_RISE[0] - 6, C_RISE[1] + 1, C_RISE[2] - 6, m, lerp(52, 34, u)); }
    case "plopp": { const m = moonDir(t); return LD(t, C_RISE[0] - 6, C_RISE[1] + 1, C_RISE[2] - 6, m.clone().add(V3(0, -0.06, 0)), lerp(30, 26, u)); }
    case "street": return L(t, lerp(17, 16, u), lerp(2.6, 2.2, u), lerp(21, 19, u), 0, 3.6, 2, 56);
    case "kumpel": { const h = headPos(KUMPEL), y = KUMPEL.g.rotation.y, f = [Math.sin(y), Math.cos(y)], d = lerp(2.3, 1.7, u); return L(t, h.x + f[0] * d + f[1] * 0.6, h.y - lerp(0.5, 0.35, u), h.z + f[1] * d - f[0] * 0.6, h.x, h.y + 0.15, h.z, 50); }
    case "split": return L(t, lerp(46, 40, u), lerp(34, 30, u), lerp(70, 62, u), -20, 18, -40, 60);
    case "stars": return L(t, 4, 24, 30, lerp(60, 70, u), lerp(30, 160, eio(lu)), lerp(90, 110, u), 64);
    case "gtide": return gcam(t, lerp(0.75, 0.68, u), lerp(-0.25, 0.05, u), lerp(140, 132, u), 46, 0, 8);
    case "nord0": return L(t, ox + lerp(5, 3, u), lerp(4.5, 4.0, u), lerp(-11, -9.5, u), ox - 3, 0.3, -1.5, 50);
    case "gtide2": return gcam(t, 0.7, lerp(0.05, -0.15, u), lerp(132, 126, u), 46, 0, 8);
    case "nord": return L(t, ox + lerp(-9, -7, u), lerp(4.5, 4.0, u), lerp(-10, -9, u), ox - 3, 0.3, -1.5, 50);
    case "reef1": return L(t, rx + lerp(-10, -5, u), lerp(3.5, 3.0, u), lerp(16, 11, u), rx, lerp(3, 5, u), -6, 62);
    case "spawn": return L(t, rx + lerp(7, 8, u), lerp(4.5, 5, u), lerp(9, 8, u), rx, lerp(3, 5, u), -5, 62);
    case "chaos": return L(t, rx + lerp(-4, -7, u), lerp(4, 5, u), lerp(10, 12, u), rx, 3, -6, 62);
    case "eclipse": return L(t, lerp(3.6, 4.2, u), lerp(0.9, 1.1, u), lerp(17.2, 16.4, u), 6.0, 2.6, 9.8, 54);
    case "sunmoon": { const sd = sunDirFor(s, t); return LD(t, 6, 1.6, 12, sd, lerp(26, 20, u)); }
    case "gaxis": return gcam(t, 0.18, lerp(-0.3, -0.1, u), lerp(140, 128, u), 46);
    case "gtilt": return gcam(t, 0.12, -0.1, lerp(128, 140, u), 48);
    case "gice": return gcam(t, lerp(0.75, 0.82, u), 0.18, lerp(120, 100, u), 42);
    case "wer": { const b = BALW(); return L(t, b.x + lerp(-26, -12, u), lerp(7, 10, u), b.z - lerp(26, 20, u), b.x - 1.5, b.y + 1.6, b.z, 50); }
    case "gbal": { const b = BALW(); return L(t, b.x + lerp(3.6, 3.0, u), b.y + 1.9, b.z - lerp(6.5, 5.6, u), b.x - 0.3, b.y + 1.5, b.z - 1.2, 52); }
    case "read": { const b = BALW(); return L(t, b.x + lerp(-1.0, 1.6, u), b.y + lerp(2.2, 2.0, u), b.z - lerp(4.6, 4.0, u), b.x + 0.1, b.y + 1.15, b.z - 0.9, 52); }
    case "end": { const b = BALW(), w = eio(ramp(t, s.a, T.ende)); return L(t, b.x + lerp(1.6, 30, w), b.y + lerp(2.2, 30, w), b.z - lerp(3.6, 60, w), b.x - 1, b.y + lerp(1, 0, w), b.z - 1, lerp(52, 58, w)); }
  }
  return L(t, 10, 5, 20, 0, 0, 0, 60); }
function shakeAmp(t) { let a = 0; for (const [t0, k, d] of [[POP(), 0.6, 0.4]]) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2; return a; }
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t), a = shakeAmp(t);
  CAM.position.set(x + noise(t * 28, 1) * 0.04 * a, y + noise(t * 28, 2) * 0.04 * a, z); CAM.fov = fov; CAM.near = isGlobe(s) ? 1 : 0.1; CAM.far = 20000; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 24, 3) * 0.02 * a, -yaw + noise(t * 24, 4) * 0.02 * a, roll + Math.sin(t * 0.45) * 0.006 + noise(t * 20, 5) * 0.03 * a); CAM.updateMatrixWorld(true); }
// ---------- Licht + Himmel ----------
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (c, a, b, k) => c.set(a).lerp(_c2.set(b), clamp(k));
function sunDirFor(s, t) { if (sceneIn(s, "eclipse", "sunmoon")) return V3(0.35, 0.8, 0.5).normalize(); if (isNord(s)) return V3(0.5, 0.55, -0.66).normalize();
  if (s.n === "drone") { const el = lerp(6, -8, ramp(t, T.s1, T.fturm)) * Math.PI / 180; return V3(-MAZ.x * Math.cos(el), Math.sin(el), -MAZ.z * Math.cos(el)).normalize(); }
  return V3(-MAZ.x, -0.3, -MAZ.z).normalize(); }
function focusOf(t, s) { switch (s.n) { case "street": case "kumpel": case "eclipse": case "sunmoon": return V3(5.6, 0, 9.6); case "nord0": case "nord": return V3(NORD.position.x - 3, 0, -2); case "wer": case "gbal": case "read": case "end": return BALW(); } return V3(0, 0, 0); }
let SPLITDARK = 0;
function lights(t, s) {
  const glob = isGlobe(s), nord = isNord(s), reef = isReef(s), city = !glob && !nord && !reef;
  const sd = sunDirFor(s, t), e = sd.y, day = clamp((e + 0.05) / 0.3), gold = clamp(1 - Math.abs(e - 0.06) / 0.16), night = clamp(-e / 0.12);
  const mOn = s.n === "split" ? !SPLITDARK : moonOn(t) && city, md = moonDir(t);
  SKY.visible = !glob && !reef; CITY.visible = city; GBIG.visible = city; NORD.visible = nord; REEF.visible = reef; CLOUDS.forEach((c) => (c.visible = (city || nord) && day > 0.3)); GLO.visible = glob; SUNSP.visible = !glob && !reef && e > -0.05; SUNSP2.visible = glob;
  // Himmel
  mixC(skyU.top.value, "#03060f", "#2f6ec0", day); skyU.top.value.lerp(_c1.set("#3a4a8a"), gold * 0.5);
  mixC(skyU.hor.value, "#0e1428", "#cfe2f2", day); skyU.hor.value.lerp(_c1.set("#ff9a5a"), gold * 0.75);
  if (mOn && night > 0.3) { skyU.top.value.lerp(_c1.set("#13254a"), 0.7 * night); skyU.hor.value.lerp(_c1.set("#2a3c66"), 0.65 * night); }
  skyU.sunD.value.copy(sd); skyU.sunK.value = clamp(e * 8 + 0.6); skyU.dark.value = 0;
  const starK = glob ? 1 : city ? clamp(night * 1.2) * (mOn ? 0.18 : 1.0) * (s.n === "stars" ? 1.6 : 1) : 0;
  STARM.forEach((m, k) => (m.opacity = clamp(starK) * (k ? 0.7 : 1))); STARF.visible = starK > 0.02; STARF.quaternion.setFromAxisAngle(POLE, -t * 0.01);
  SUNSP.position.copy(CAM.position).addScaledVector(sd, 5000); SUNSP.material.opacity = clamp((e + 0.05) * 10); SUNSP.scale.setScalar(s.n === "sunmoon" ? 700 : 1300);
  CLOUDS.forEach((c) => { c.material.color.set("#ffffff").lerp(_c1.set("#ffb080"), gold * 0.7).lerp(_c2.set("#20263a"), night); });
  // Mond am Himmel
  const pd = t - POP(), mvis = city && (mOn || (pd >= 0 && pd < 0.12));
  SKYMOON.visible = mvis; MHALO.visible = mvis; if (mvis) { const ms = 160 * (pd < 0 ? 1 : pd < 0.05 ? 1 + 2.4 * pd : lerp(1.12, 0, (pd - 0.05) / 0.07)); SKYMOON.position.copy(CAM.position).addScaledVector(md, 3000); SKYMOON.scale.setScalar(Math.max(0.01, ms)); SKYMOON.rotation.set(0.2, 2.4, 0); MHALO.position.copy(SKYMOON.position); MHALO.scale.setScalar(ms * 5.5); MHALO.material.opacity = 0.85; }
  // Funken
  SPARK.forEach((sp, k) => { const on = city && pd > 0 && pd < 0.9 && sceneIn(s, "plopp"); sp.visible = on; if (!on) return; const a = rnd(k, 61) * 6.283, b = (rnd(k, 62) - 0.5) * 2, dir = V3(Math.cos(a), b * 0.6, Math.sin(a)).normalize(), c = CAM.position.clone().addScaledVector(md, 3000); sp.position.copy(c).addScaledVector(dir, 160 + pd * (300 + 400 * rnd(k, 63))); sp.scale.setScalar(110 * (1 - pd / 0.9)); sp.material.opacity = 1 - pd / 0.9; });
  // Nebel
  FOG.color.copy(skyU.hor.value); FOG.near = 80; FOG.far = 900; if (sceneIn(s, "drone", "split", "end", "wer")) { FOG.near = 200; FOG.far = 2000; }
  if (nord) { FOG.near = 60; FOG.far = 500; }
  if (reef) { FOG.color.set("#0b4a66"); FOG.near = 3; FOG.far = 48; }
  SC.fog = glob ? null : FOG; GBM.color.copy(FOG.color);
  // Licht
  HEMI.color.set("#c8daff").lerp(_c1.set("#ffd0b0"), gold * 0.5); HEMI.groundColor.set("#6a5a4a"); HEMI.intensity = glob ? 0.15 : lerp(0.2, 1.0, day) + 0.15 * gold;
  SUNL.color.set("#fff2dc").lerp(_c1.set("#ffa050"), gold); SUNL.intensity = glob ? 0 : 3.0 * day; R3.toneMappingExposure = glob ? 1.0 : lerp(1.1, 0.95, day);
  MOONL.intensity = city && mOn ? 2.2 * night : 0; MOONL.position.copy(focusOf(t, s)).addScaledVector(md, 150); MOONL.target.position.copy(focusOf(t, s));
  if (city && night > 0.5) { HEMI.intensity = mOn ? 0.85 : 0.12; HEMI.color.set(mOn ? "#9ab4ff" : "#6a78a8"); if (s.n === "split") R3.toneMappingExposure = SPLITDARK ? 0.65 : 1.1; }
  SC.environmentIntensity = city ? lerp(mOn ? 0.5 : 0.18, 1, day) * (s.n === "split" && SPLITDARK ? 0.6 : 1) : 1; MLAMPL.distance = 14;
  if (reef) { HEMI.color.set("#8ae8ff"); HEMI.groundColor.set("#0a3040"); HEMI.intensity = 1.0; SUNL.intensity = 0.7; SUNL.color.set("#bff4ff"); }
  const F = focusOf(t, s), r = sceneIn(s, "drone", "split") ? 60 : 26; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 20, far: 300 }); SUNL.shadow.camera.updateProjectionMatrix();
  const sl = e > 0.03 ? sd : reef ? V3(0.2, 1, 0.1).normalize() : V3(sd.x, 0.03, sd.z).normalize(); SUNL.position.set(F.x + sl.x * 120, F.y + sl.y * 120, F.z + sl.z * 120); SUNL.target.position.copy(F);
  FACMS.forEach((m) => (m.emissiveIntensity = 0.95 * night)); BGM.forEach((m) => (m.emissiveIntensity = 0.95 * night)); SHOPMS.forEach((m) => (m.emissiveIntensity = 0.2 + 0.6 * night)); LAMPS.forEach((l) => (l.material.emissiveIntensity = 2.4 * night));
  if (CLKR) CLKR.rotation.y = -HRS(t) * Math.PI / 12;
  WATER.visible = city;
  // Mond-Lampe am Balkon
  const lampOn = sceneIn(s, "wer", "gbal", "read", "end") || (s.n === "hook3"); MLAMP.visible = lampOn; MHALO2.visible = lampOn; MLAMPL.intensity = lampOn ? 2.5 : 0;
  // Nordsee
  if (nord) { const h = TIDEH(t, s); NSEA.position.y = h; NWT.offset.set(t * 0.01, t * 0.004); GHOSTL.visible = s.n === "nord" && t > T.meter - 0.6; }
  // Riff
  UWL.intensity = reef ? 30 : 0; UWL.position.set(CAM.position.x, 10, CAM.position.z);
  RAYS.forEach((m, k) => { m.visible = reef; if (!reef) return; m.position.set(REEF.position.x - 8 + k * 1.7 + 2 * Math.sin(k * 3.1), -4, -16 + (k % 5) * 3.5); m.rotation.set(0.25 * Math.sin(k), 0.8 + 0.3 * Math.sin(k * 2), 0.18); m.material.opacity = 0.3 + 0.2 * Math.sin(t * 1.5 + k * 1.7); });
  if (glob) globeUpdate(t, s); }
// ---------- Globus ----------
const B_LON = 13.4 * Math.PI / 180, FACE = (lonRad) => -(Math.PI / 2 + lonRad);
const GM_DIR = V3(0.42, 0.84, 0.34).normalize(), GS_DIR = V3(-0.92, 0.25, 0.3).normalize(), GM_D = 78;
function tiltAt(t, s) { if (s.n === "gaxis") return 23.4 + 0.9 * Math.sin((t - s.a) * 2.2); if (s.n === "gtilt") { const u = ramp(t, s.a, s.b); return 23.4 + 42 * Math.sin(u * 9.0) * Math.min(1, u * 3) + 14 * noise(u * 14, 5); } if (s.n === "gice") return 23.4; return 0; }
function globeUpdate(t, s) { let spin = FACE(B_LON) + 0.3, sun = V3(0.55, 0.35, 0.76).normalize(), amb = 0.14, ice = 78, hot = 0, tide = 0, tdir = GM_DIR, moon = false;
  if (s.n === "gtide") { moon = true; tide = 0.17; spin += (t - s.a) * 0.25; sun = V3(0.3, 0.45, 0.84).normalize(); }
  else if (s.n === "gtide2") { const k = eio(ramp(t, T.sonne - 0.35, T.sonne + 0.5)); tide = lerp(0.17, 0.06, eio(ramp(t, T.sonne - 0.2, T.drittel + 0.2))); tdir = GM_DIR.clone().lerp(GS_DIR, k).normalize(); sun = V3(-0.75, 0.3, 0.6).normalize(); spin += (t - s.a) * 0.25 + 1.2; }
  else if (s.n === "gaxis" || s.n === "gtilt") { spin += (t - s.a) * (s.n === "gtilt" ? 9 : 0.8); sun = V3(0.45, 0.25, 0.86).normalize(); amb = 0.18; }
  else if (s.n === "gice") { spin = FACE(B_LON) + 0.05; const a = eio(ramp(t, T.eis - 0.9, T.eis + 0.3)), b = eio(ramp(t, T.hitze - 0.8, T.hitze + 0.2)); ice = lerp(lerp(78, 46, a), 88, b); hot = b; sun = V3(0.35, 0.6, 0.72).normalize(); amb = 0.2; }
  GTILT.rotation.set(0, 0, -tiltAt(t, s) * Math.PI / 180); GLOBE.rotation.set(0, spin, 0); GLOU.uSun.value.copy(sun); GLOU.uAmb.value = amb; GLOU.uIce.value = ice; GLOU.uHot.value = hot;
  AXIS.visible = sceneIn(s, "gaxis", "gtilt");
  GMOON.visible = moon; GMOON.position.copy(GM_DIR).multiplyScalar(GM_D); GMOON.rotation.y = t * 0.2; GMU.uSun.value.copy(sun);
  TIDE.visible = tide > 0; TIDE.quaternion.setFromUnitVectors(V3(1, 0, 0), tdir); TIDE.scale.set(1 + tide * 1.6, 1 - tide * 0.3, 1 - tide * 0.3); TIDE.material.uniforms.uO.value = 1.0;
  SUNSP2.visible = false;
  BPIN.visible = sceneIn(s, "gice", "gaxis"); BPIN.scale.setScalar(1 + 0.25 * Math.abs(Math.sin(t * 5))); }
// 2D-Beschriftungen
function proj(v) { const p = v.clone().project(CAM); return p.z > 1 ? null : [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
function tag2d(x, y, str, col, sz = 46, bg = "#0c1420E0") { ctx.save(); ctx.font = `900 ${sz}px Nunito`; const w = ctx.measureText(str).width + 44; rrect(x - w / 2, y - sz * 0.75, w, sz * 1.5, 20, bg, { lw: 5, stroke: col }); text(str, x, y + 2, sz, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const popIn = (t, t0) => back(clamp((t - t0) / 0.3));
function tagAt(t, t0, x, y, str, col, sz = 62, t1 = 1e9) { if (t < t0 || t > t1) return; const k = popIn(t, t0) * (1 - ramp(t, t1 - 0.2, t1)); if (k < 0.01) return; screen(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); tag2d(0, 0, str, col, sz); ctx.restore(); }
function dashCircle(x, y, r, col, lw = 8) { screen(); ctx.save(); ctx.setLineDash([22, 16]); ctx.lineDashOffset = -TNOW * 60; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function arrow2d(x0, y0, x1, y1, col, lw = 12) { screen(); ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * 18, y1 + Math.sin(a) * 18); ctx.lineTo(x1 + Math.cos(a + 2.4) * 34, y1 + Math.sin(a + 2.4) * 34); ctx.lineTo(x1 + Math.cos(a - 2.4) * 34, y1 + Math.sin(a - 2.4) * 34); ctx.fill(); ctx.restore(); }
function labels(t, s) { GLO.updateMatrixWorld(true);
  const gp = proj(GLO.position.clone()), mp = proj(GLO.position.clone().addScaledVector(GM_DIR, GM_D));
  if (s.n === "gtide") { if (mp) tagAt(t, s.a + 0.2, mp[0], mp[1] - 150, "🌕 MOND", "#fff2c0", 50); if (mp && gp && t > T.zieht - 0.1) { const k = clamp((t - T.zieht + 0.1) / 0.4), q = [lerp(gp[0], mp[0], 0.55), lerp(gp[1], mp[1], 0.55)]; screen(); ctx.save(); ctx.globalAlpha = k; arrow2d(q[0], q[1], lerp(q[0], mp[0], 0.45), lerp(q[1], mp[1], 0.45), "#ffd21a"); ctx.restore(); } tagAt(t, T.meer - 0.1, 540, 470, "🌊 FLUTBERG", "#6ad0ff", 62); }
  if (s.n === "gtide2") { if (mp) { dashCircle(mp[0], mp[1], 95, "#ffffffb0"); tagAt(t, s.a + 0.1, mp[0], mp[1], "❌", "#ff5a4a", 54); } screen(); ctx.save(); ctx.globalAlpha = clamp((t - T.sonne + 0.5) / 0.3); ctx.font = '120px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("☀️", 110, gp ? gp[1] - 60 : 900); ctx.restore(); if (gp && t > T.sonne - 0.2) { const k = clamp((t - T.sonne + 0.2) / 0.4); screen(); ctx.save(); ctx.globalAlpha = k; arrow2d(gp[0] - 330, gp[1] - 40, 190, gp[1] - 55, "#ffd21a"); ctx.restore(); } tagAt(t, T.drittel - 0.1, 540, 470, "GEZEITEN −⅔", "#ffd21a", 70); }
  if (s.n === "gaxis") { tagAt(t, T.erdachse - 0.1, 540, 470, "ERDACHSE 23,4°", "#ffd21a", 64); }
  if (s.n === "gtilt") { tagAt(t, s.a + 0.15, 540, 470, "⚠ ACHSE KIPPT", "#ff5a4a", 66); }
  if (s.n === "gice") { const bp = BPIN.getWorldPosition(_w.set(0, 0, 0)).clone(), q = proj(bp); if (q) tagAt(t, s.a + 0.2, q[0], q[1] - 70, "BERLIN", "#ff5a4a", 40); tagAt(t, T.eis - 0.2, 540, 470, "❄️ MONATELANG EIS", "#bfe8ff", 60, T.hitze - 0.6); tagAt(t, T.hitze - 0.3, 540, 470, "🔥 MONATELANG HITZE", "#ff9a4a", 60); }
  if (s.n === "split") { screen(); ctx.save(); ctx.fillStyle = "#ffffff"; ctx.fillRect(W / 2 - 4, 0, 8, H); ctx.restore(); tagAt(t, s.a + 0.1, 270, 470, "🌕 MIT MOND", "#fff2c0", 46); tagAt(t, s.a + 0.3, 810, 470, "🌑 OHNE MOND", "#9fb0e0", 46); }
  if (isNord(s)) tagAt(t, s.a + 0.1, 540, 470, s.n === "nord0" ? "🌕 MIT MOND" : "🌑 OHNE MOND", s.n === "nord0" ? "#fff2c0" : "#9fb0e0", 54);
  if (s.n === "nord" && t > T.meter - 0.6) { const g = proj(NORD.localToWorld(V3(5, 1.5, -1.7))); if (g) tagAt(t, T.meter - 0.5, Math.min(860, g[0] + 60), g[1] - 60, "FRÜHER: 3 m", "#ff5a4a", 44); }
  if (s.n === "reef1") tagAt(t, s.a + 0.2, 540, 470, "🪸 GREAT BARRIER REEF", "#6ad0ff", 52);
  if (s.n === "spawn") tagAt(t, s.a + 0.2, 540, 470, "🌕 KURZ NACH VOLLMOND", "#fff2c0", 52);
  if (s.n === "chaos") tagAt(t, s.a + 0.15, 540, 470, "❌ KEIN TAKT MEHR", "#ff5a4a", 56);
  if (s.n === "sunmoon") { const sp = proj(CAM.position.clone().addScaledVector(sunDirFor(s, t), 5000)); if (sp) { const r = 150, u = eio(ramp(t, s.a + 0.2, s.b - 0.5)); const rr = 150; dashCircle(sp[0] + lerp(-420, 0, u), sp[1] + lerp(260, 0, u), rr, "#ffffffd0"); tagAt(t, s.a + 0.4, 540, 470, "🌑 KEIN MOND = KEINE FINSTERNIS", "#ffd21a", 44); } }
}
// ---------- Partikel (Spritzer, Kielwasser) ----------
let _pj = 0;
function emit(t, E_) { const { p, t0, t1, rate, life, size, rise = 1.2, col = "#e8e4de", spread = 0.3, op = 0.75, key = 0, vel = [0, 0, 0] } = E_; const n0 = Math.max(0, Math.floor((t - life - t0) * rate)), n1 = Math.floor((Math.min(t, t1) - t0) * rate);
  for (let n = n0; n <= n1 && _pj < PUFFS.length; n++) { const ts = t0 + n / rate, d = t - ts; if (d < 0 || d > life) continue; const u = d / life, q = p(ts), s = PUFFS[_pj++]; s.visible = true; s.material.color.set(col); s.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.08));
    const a = rnd(n + key, 81) * 6.283, r = spread * rnd(n + key, 82); s.position.set(q[0] + Math.cos(a) * r + d * vel[0], q[1] + d * rise + d * vel[1] - (E_.grav ? 4.9 * d * d : 0), q[2] + Math.sin(a) * r + d * vel[2]); s.scale.setScalar(size * (0.6 + 0.9 * eout(u))); } }
const REEFM = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALOT, color: "#fff6d8", transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); REEF.add(REEFM); REEFM.position.set(0, 21, -14); REEFM.scale.setScalar(26);
const REEFM2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: MOONTEX, color: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false, fog: false, toneMapped: false })); REEF.add(REEFM2); REEFM2.position.copy(REEFM.position); REEFM2.scale.setScalar(6);
function updPuffs(t, s) { _pj = 0;
  for (; _pj < PUFFS.length; _pj++) PUFFS[_pj].visible = false;
  // Korallen-Eier
  const reef = isReef(s), TB = T.nacht - 0.25, n = REEF_TIPS.length;
  EGGS.forEach((e, k) => { e.visible = false; if (!reef) return; let tk, tip;
    if (s.n === "chaos") { if (k > 26) return; tk = s.a + 0.1 + rnd(k, 701) * (s.b - s.a); tip = REEF_TIPS[(k * 37) % n]; }
    else { if (s.n !== "spawn") return; tk = TB + rnd(k, 702) * 0.6; tip = REEF_TIPS[k % n]; }
    const d = t - tk; if (d < 0) return; const v = 0.7 + rnd(k, 703) * 0.9; e.visible = true; e.position.set(tip.x + Math.sin(d * 2 + k) * 0.15 * d + (rnd(k, 704) - 0.5) * 0.3, tip.y + d * v, tip.z + Math.cos(d * 1.7 + k) * 0.15 * d); e.scale.setScalar(0.32 + rnd(k, 705) * 0.2); e.material.opacity = Math.min(1, d * 6); });
  const mOn = s.n !== "chaos"; REEFM.visible = reef && mOn; REEFM2.visible = reef && mOn; if (reef) { REEFM.material.opacity = 0.75 + 0.2 * Math.sin(t * 3); REEFM2.material.opacity = 0.55 + 0.15 * Math.sin(t * 2.3); } }
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => { l.rotation.set(0, 0, 0); if (l.knee) l.knee.rotation.set(0, 0, 0); }); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
function flail(p, t, k = 1) { const i = p.seed || p.i || 0; p.arms[0].rotation.set(-1.6 + Math.sin(t * 9.2 + i) * 0.9 * k, 0, -0.9 - Math.sin(t * 7.1 + i) * 0.4); p.arms[1].rotation.set(-1.6 + Math.sin(t * 9.0 + i + 1) * 0.9 * k, 0, 0.9 + Math.sin(t * 7.4 + i) * 0.4); p.legs[0].rotation.x = Math.sin(t * 11 + i) * 0.6 * k; p.legs[1].rotation.x = -Math.sin(t * 11 + i) * 0.6 * k; p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 5 + i)) * 1.5; }
function walkP(p, t, f = 6, amp = 0.45) { const ph = t * f + (p.seed || 0) * 1.7, a = Math.sin(ph) * amp; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; if (p.legs[0].knee) { p.legs[0].knee.rotation.x = Math.max(0, Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; p.legs[1].knee.rotation.x = Math.max(0, -Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; } p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; return Math.abs(Math.cos(ph)) * 0.04 * amp / 0.45; }
function sitP(p) { p.legs.forEach((l) => { l.rotation.x = -1.5; if (l.knee) l.knee.rotation.x = 1.45; }); return -0.42; }
function panic(p, t) { const i = p.seed || 0; p.arms[0].rotation.set(-0.4 + Math.sin(t * 7 + i) * 0.5, 0, -1.2 - Math.sin(t * 5 + i) * 0.3); p.arms[1].rotation.set(-0.4 + Math.sin(t * 6.3 + i) * 0.5, 0, 1.2 + Math.sin(t * 5.5 + i) * 0.3); p.mouth.scale.y = 2.4 + Math.abs(Math.sin(t * 4 + i)); }
function wave(p, t) { const i = p.seed || 0; p.arms[1].rotation.set(-2.7 + 0.35 * Math.sin(t * 9 + i), 0, 0.35 * Math.sin(t * 9 + i)); p.arms[0].rotation.set(-0.3, 0, 0.3); p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 6 + i)); }
const place = (p, x, y, z, yaw) => { p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.order = "YXZ"; p.g.rotation.y = yaw; };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
function applyFly(o, t, k) { const f = flyOff(t, k); if (!f) return; o.position.x += f.dx; o.position.y += f.dy; o.rotation.x += f.rx; o.rotation.z += f.rz; }
function lookUp(p, t, k) { p.head.rotation.x = -0.55 - 0.05 * Math.sin(t * 1.3 + k); }
function pointUp(p, t) { p.arms[1].rotation.set(-2.9 + 0.08 * Math.sin(t * 3), 0, 0.15); }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false)); MEFULL.g.visible = false; SHADES.visible = false; CANE.visible = false; HATW.visible = false; EGL.forEach((g) => (g.visible = false)); PAPER.visible = false;
  const ws = t, city = CITY.visible || sceneIn(s, "drone", "rise", "plopp", "street", "kumpel", "split", "stars", "eclipse", "sunmoon", "wer", "gbal", "read", "end");
  const night1 = sceneIn(s, "drone", "rise", "plopp", "street", "kumpel", "split");
  // Passanten
  if (sceneIn(s, "drone", "rise", "split")) for (const p of WALKERS) { resetP(p); let x, z, ry; const Lp = 110, q = ((p.dir * 1.2 * ws + 1000 * Lp) % Lp); if (p.row) { x = p.x0; z = -60 + (p.dir > 0 ? q : Lp - q); ry = p.dir > 0 ? 0 : Math.PI; } else { x = -46 + (p.dir > 0 ? q * 0.6 : (Lp - q) * 0.6); z = p.z0; ry = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2; } place(p, x, 0, z, ry); p.g.position.y += walkP(p, ws); }
  // Menge
  const CAMP = [CAM.position.x, CAM.position.z];
  CROWD.forEach((p, k) => { resetP(p);
    if (sceneIn(s, "drone", "rise", "split")) { const A = [-30 + rnd(k, 601) * 40, -40 + rnd(k, 602) * 70], B = [-30 + rnd(k, 603) * 40, -40 + rnd(k, 604) * 70], len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (Math.hypot(A[0] - 5, A[1] - 9) < 6 || Math.hypot(B[0] - 5, B[1] - 9) < 6) return; const ph = (ws * 1.3 / len + rnd(k, 605)) % 2, u = ph < 1 ? ph : 2 - ph, q = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]; place(p, q[0], 0, q[1], ph < 1 ? faceTo(A, B) : faceTo(B, A)); p.g.position.y += walkP(p, ws); return; }
    if (sceneIn(s, "street", "plopp")) { const q = [-6 + (k % 6) * 2.4 + rnd(k, 611) * 1.2, -2 + Math.floor(k / 6) * 2.6 + rnd(k, 612)]; place(p, q[0], 0, q[1], faceTo(q, [FTC[0] + 20, FTC[1]]) + 0.4 * (rnd(k, 613) - 0.5)); lookUp(p, t, k); if (k % 3 === 0) pointUp(p, t); if (k % 4 === 1) { p.arms[0].rotation.set(-0.6, 0, -0.9); p.arms[1].rotation.set(-0.6, 0, 0.9); } p.mouth.scale.y = 1.8; return; }
    if (s.n === "eclipse" && k < 10) { const a = -1.0 + (k / 9) * 2.0, q = [5.6 + Math.sin(a) * (4.5 + (k % 2) * 1.6), 9.4 - Math.cos(a) * (4.5 + (k % 2) * 1.6)]; place(p, q[0], 0, q[1], faceTo(q, CAMP) + 0.3 * (rnd(k, 621) - 0.5)); lookUp(p, t, k); EGL[2 + k].visible = true; p.arms[1].rotation.set(-1.9, 0, 0.35); p.arms[1].rotation.x += 0.1 * Math.sin(t * 2 + k); return; } });
  // Kumpel + Du
  { const p = KUMPEL, M = MEFULL; resetP(p); resetP(M);
    if (sceneIn(s, "street", "kumpel")) { place(p, KUP[0], 0, KUP[1], -2.6); place(M, MEB_P[0], SEATY, MEB_P[1] + 0.05, 0.15); M.g.position.y += sitP(M); M.arms.forEach((a, k) => a.rotation.set(-0.95, 0, (k ? -1 : 1) * 0.22)); lookUp(M, t, 1);
      if (s.n === "kumpel") { p.g.rotation.y = -2.9 + 0.25 * Math.sin(t * 1.4); lookUp(p, t, 2); p.arms[0].rotation.set(-0.5, 0, -1.0); p.arms[1].rotation.set(-0.5, 0, 1.0); p.head.rotation.z = 0.15 * Math.sin(t * 2.2); p.mouth.scale.y = talkM(t, T.x1, T.dunkel - 0.1, 3.2) * 1.2; } else { lookUp(p, t, 3); pointUp(p, t); } }
    if (s.n === "eclipse") { const q1 = [6.9, 11.6], q2 = [5.0, 11.2]; place(p, q1[0], 0, q1[1], faceTo(q1, CAMP) - 0.2); place(M, q2[0], 0, q2[1], faceTo(q2, CAMP) + 0.2); lookUp(p, t, 4); lookUp(M, t, 5); EGL[0].visible = true; EGL[1].visible = true; p.arms[1].rotation.set(-1.95, 0, 0.35); M.arms[0].rotation.set(-1.95, 0, -0.35); if (t > T.nie + 0.3) { p.head.rotation.x = -0.2; p.arms[0].rotation.set(-0.3, 0, -0.6); p.mouth.scale.y = 1.6; } } }
  // Günther auf dem Balkon
  { const p = THIEF; resetP(p);
    if (sceneIn(s, "wer", "gbal")) { const b = BALW(), q = [b.x + 0.4, b.z - 1.1]; place(p, q[0], BAL_Y, q[1], Math.PI + 0.15); if (s.n === "gbal") { p.arms[0].rotation.set(-1.3 + 0.3 * Math.sin(t * 7), 0, -0.6); p.arms[1].rotation.set(-0.9, 0, 1.1 + 0.2 * Math.sin(t * 6)); p.head.rotation.x = -0.1; p.mouth.scale.y = t > T.d1 - 0.05 && t < T.s10 ? talkM(t, T.d1, T.s10 - 0.15, 3.2) * 1.3 : 1; p.g.rotation.y = Math.PI + 0.35 + 0.1 * Math.sin(t * 2); } else { p.arms[1].rotation.set(-1.2, 0.2, 0.5); p.head.rotation.y = 0.6; } }
    if (sceneIn(s, "read", "end")) { const b = BALW(); place(p, b.x + 0.2, BAL_Y + 0.5, b.z - 0.95, Math.PI); p.g.position.y += sitP(p); p.g.rotation.x = -0.32; p.arms.forEach((a, k) => a.rotation.set(-0.95, 0, (k ? 1 : -1) * 0.12)); p.head.rotation.x = 0.2; const bl = (t * 0.6) % 1 < 0.06; p.eyes.forEach((e) => (e.scale.y = bl ? 0.1 : 1));
      p.g.updateMatrixWorld(true); PAPER.visible = true; PAPER.position.copy(p.g.localToWorld(V3(0, 0.82, 0.55))); PAPER.rotation.set(0, Math.PI + p.g.rotation.y, 0); PAPER.rotation.order = "YXZ"; PAPER.rotation.x = 0.35; PAPER.position.y += 0.01 * Math.sin(t * 1.5); } }
}
// ---------- Welt-Update ----------
function updateWorld(t, s) { const ws = t;
  for (let i = 0; i < ROADV.length; i++) { const v = ROADV[i], Lr = 200; let z = v.z + v.v * ws; z = -100 + (((z + 100) % Lr) + Lr) % Lr; v.g.visible = true; v.g.position.set(v.x, 0, z); v.g.rotation.set(0, v.ry, 0); }
  for (const [b, z] of [[BUSA, -8.0], [BUSB, -13.0]]) { b.position.set(3.5, 0, z); b.rotation.set(0, Math.PI / 2, 0); }
  MEB.position.set(5.6, 0, 9.6); MEB.rotation.set(0, 0.15, 0); PHONE.visible = false;
  FISH.forEach((f, k) => { const on = isReef(s); f.g.visible = on; if (!on) return; const a = t * (0.3 + 0.08 * (k % 3)) * (k % 2 ? 1 : -1) + k * 0.8, R = 3 + (k % 4) * 1.6, c = [REEF.position.x + (k % 3) * 3 - 3, -6 - (k % 4) * 2.2]; f.g.position.set(c[0] + Math.cos(a) * R, 2.5 + (k % 5) * 1.1 + 0.2 * Math.sin(t * 2 + k), c[1] + Math.sin(a) * R * 0.7); f.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * 0.7) * (k % 2 ? 1 : -1) + (k % 2 ? 0 : Math.PI); f.tail.rotation.y = 0.5 * Math.sin(t * 9 + k); });
  updPuffs(t, s);
  if (typeof ANCHOR !== "undefined") ANCHOR.g.visible = false;
}
// ---------- Rendern ----------
let ready = false, pending = 0, HOOKF = 0, HOOKW = 0;
const HOOKC = [0.76, 1.52];
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.76) return lerp(POP() - 0.45, POP() + 0.3, t / 0.76); if (t < 1.52) return lerp(T.nacht - 0.1, T.nacht + 0.7, (t - 0.76) / 0.76); return lerp(T.balkon - 0.7, T.balkon + 0.35, (t - 1.52) / (T.s1 - 1.52)); }
const HOOKS = () => [[0, "plopp", T.pl - 0.15, T.weg + 0.35], [0.76, "spawn", T.nacht - 0.3, T.verpassen - 0.5], [1.52, "gbal", T.frag - 0.1, T.s10]];
function renderAt(t) { const hm = hookMap(t); if (hm != null) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...HOOKC.map((c) => Math.abs(t - c))) / 0.09) * 0.8; const H_ = HOOKS().filter((x) => t >= x[0]).pop(); renderCore(hm, { n: H_[1], a: H_[2], b: H_[3] }); HOOKF = 0; return; } renderCore(t); }
const splitC = document.createElement("canvas"); splitC.width = W; splitC.height = H; const sctx = splitC.getContext("2d");
function renderCore(t, sOver) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sOver || sceneAt(t); SPLITDARK = 0; lights(t, s); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updatePeople(t, s); updateWorld(t, s); HANDS.visible = false; CAM.updateMatrixWorld(true);
  R3.setClearColor(isReef(s) ? 0x0b4a66 : 0x000000, 1);
  let src = render3D();
  if (s.n === "split") { sctx.drawImage(src, 0, 0, W, H); SPLITDARK = 1; lights(t, s); src = render3D(); sctx.drawImage(src, W / 2, 0, W / 2, H, W / 2, 0, W / 2, H); src = splitC; SPLITDARK = 0; }
  composite(src, { tint: isReef(s) ? "rgba(60,200,220,0.24)" : isGlobe(s) ? "rgba(140,170,255,0.08)" : isDay(s) ? "rgba(255,210,160,0.12)" : "rgba(120,150,255,0.14)", vig: 0.4, soft: 0.06, bloom: isGlobe(s) ? 0.5 : 0.36, blur: 7, mid0: 0.22, mid1: 0.8, speed: inZR(t) ? 0.35 : 0 });
  screen();
  for (const [t0, k, d] of [[T.s1, 0.5, 0.2], [POP(), 0.55, 0.25]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  if (!HOOKF) for (const c of CUTS()) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  labels(t, s);
  if (!HOOKF) hud(t, s);
  if (s.n === "plopp") { const d = t - POP(); if (d > -0.01 && d < 0.6) comicBurst(d, "PLOPP!", "#ffe11a", { pos: CAM.position.clone().addScaledVector(moonDir(t), 3000) }); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); try { await document.fonts.load('40px "Noto Color Emoji"', "🌕🌑🌊🪸❌☀️❄️🔥⚠📅💡"); } catch (e) {} await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
function comicBurst(d, word, col, P) { const h = (P.pos ? P.pos.clone() : headPos(P)).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 300, W - 300), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d) * (word.length > 5 ? 0.8 : 1);
  screen(); ctx.save(); ctx.globalAlpha = 1 - ramp(d, 0.4, 0.55); ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * (word.length > 5 ? 1.5 : 1.15), Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
