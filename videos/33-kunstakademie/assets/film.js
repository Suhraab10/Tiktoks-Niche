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
// ===== Video 33: Kunstakademie – Basis-Helfer aus Video 32 =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const SK = "#f0c8a6", SLEEVE = "#5b6f8f", ARM = { sleeve: SLEEVE, skin: SK };
const ARM23 = { sleeve: "#6a5a4a", skin: SK };
function note(x, y, s, rot, col = "#9ab89a") { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rect(-60, -30, 120, 60, col, { lw: 3 }); ell(0, 0, 18, 18, shade(col, 0.8), { lw: 2 }); line([[-48, -18], [-30, -18]], { lw: 2 }); line([[30, 18], [48, 18]], { lw: 2 }); ctx.restore(); }
function bundle(x, y, s, rot = 0, col = "#9ab89a") { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rect(-62, -40, 124, 52, shade(col, 0.85), { lw: 3.5 }); rect(-62, -52, 124, 22, col, { lw: 3.5 }); for (let k = 0; k < 4; k++) line([[-58, -30 + k * 10], [58, -30 + k * 10]], { lw: 1.6, stroke: "#3b1d1660" });
  rect(-12, -54, 24, 68, "#e8dcc0", { lw: 3 }); ctx.restore(); }
function bread(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ell(0, 0, 90, 46, "#c98a46", { lw: 5 }); for (let k = -1; k <= 1; k++) line([[k * 36 - 14, -26], [k * 36 + 14, 22]], { lw: 4, stroke: "#8a5428" }); flatEll(-20, -18, 40, 12, "#ffffff", 0.22); ctx.restore(); }
function bgOld(t, o = {}) { sky("#cfc4ae", "#e8dcc4", -2600, -600); const W0 = 470;
  for (let i = -7; i <= 7; i++) { const h = 1350 + (hash(i, 1, 23) * 400) | 0, x = i * W0 - W0 / 2, col = ["#b8a488", "#a89a84", "#c4b090", "#9a8a74"][(i + 20) % 4];
    if (o.ruin && hash(i, 5, 23) < 0.6) { const r = h * (0.45 + hash(i, 6, 23) * 0.3); shape([[x, 0], [x, -r], [x + W0 * 0.3, -r - 120], [x + W0 * 0.45, -r + 60], [x + W0 * 0.7, -r - 200], [x + W0 - 6, -r + 30], [x + W0 - 6, 0]], shade(col, 0.85), { lw: 6 }); for (let k = 0; k < 3; k++) windowBox(x + 60 + k * 120, -r + 150, 70, 110, "#2a2420", shade(col, 0.7)); continue; }
    rect(x, -h, W0 - 6, h, col, { lw: 6 }); shape([[x - 20, -h], [x + W0 / 2, -h - 120], [x + W0 + 14, -h]], "#6a4a3a", { lw: 6 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) windowBox(x + 60 + c * 200, -h + 140 + r * 260, 130, 170, "#7a8a8a", "#e8dcc0");
    rect(x + 40, -340, W0 - 86, 340, shade(col, 0.8), { lw: 5 }); if (o.signs?.[i]) { rect(x + 60, -430, W0 - 126, 76, "#2a2420", { lw: 5 }); text(o.signs[i], x + W0 / 2 - 3, -392, 46, { fill: "#e8dcc0" }); } }
  ground("#8a8070", 0); for (let r = 0; r < 14; r++) for (let k = -30; k < 30; k++) { const y = 30 + r * r * 8, x = k * (60 + r * 12) + (r % 2) * 30; ell(x, y, 24 + r * 5, 10 + r * 2, "#9a9080", { lw: 2.5, wob: 1 }); }
  for (let i = -5; i <= 5; i += 2) { const x = i * 470; rect(x - 10, -640, 20, 640, "#2a2a2a", { lw: 4 }); shape([[x - 50, -640], [x + 50, -640], [x + 30, -720], [x - 30, -720]], "#3a3a3a", { lw: 4 }); flatEll(x, -680, 26, 30, "#f6e0a0", 0.8); }
}
function wheelbarrow(t, shake) { screen(); const b = Math.sin(t * 9) * 8 * shake;
  shape([[160, 1500 + b], [920, 1500 + b], [1010, 1120 + b], [70, 1120 + b]], "#6a5a48", { lw: 8 });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - (r % 2); k++) bundle(200 + k * 140 + (r % 2) * 70 + hash(r, k, 3) * 20, 1170 - r * 60 + b, 1.25, (hash(r, k, 4) - 0.5) * 0.3);
  ell(540, 1080 + b, 70, 70, "#3a3a3a", { lw: 7 }); tube([[60, 2100], [250, 1480 + b]], 50, 40, "#7a5a3a", { lw: 7 }); tube([[1020, 2100], [830, 1480 + b]], 50, 40, "#7a5a3a", { lw: 7 }); }
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#14080aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#14080aE6", { lw: 6 }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5 }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 38, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
// ===== Video 33: Figuren, Welten, HUD =====
ARM.sleeve = "#4a4a5a";
CAST.adolf = { skin: "#efd2bc", hair: "#2a1d16", style: "sidepart", brush: true, top: "#2e2e36", topStyle: "jacket", pants: "#2a2a30", shoes: "#1a1a1a", bw: 0.95, hw: 68 };
CAST.prof1 = { skin: "#eec4a2", hair: "#c9c4c0", style: "short", top: "#3a3a42", topStyle: "jacket", pants: "#2a2a30", shoes: "#1a1a1a", bw: 1.2, glasses: true, stache: true, hw: 74 };
CAST.prof2 = { skin: "#e3b08a", hair: "#8a8580", style: "short", top: "#4a3a3a", topStyle: "jacket", pants: "#2a2a30", shoes: "#1a1a1a", bw: 1.1, stache: true, hw: 72 };
const STUD = Array.from({ length: 6 }, (_, i) => ({ ...EXTRA[i + 2], topStyle: "jacket", top: ["#4a4a5a", "#5a4a3a", "#3a4a4a", "#6a5a4a", "#4a3a4a", "#3a3a3a"][i], style: ["short", "bowl", "short", "curly", "short", "bowl"][i], pants: "#3a3a3a" }));
// Redner-Gestik (Faust schütteln, Zeigefinger) – nie ein gestreckter Arm
function orator(c, t, on = 1) { const k = on * (0.6 + 0.4 * Math.abs(Math.sin(t * 5))); c.armR = { a: lerp(0.15, 2.2 + 0.25 * Math.sin(t * 9), k), b: lerp(-0.1, 1.0, k), h: "fist" }; c.armL = { a: lerp(-0.15, -1.1 + 0.3 * Math.sin(t * 6), on), b: lerp(0.1, -1.1, on), h: "point" }; c.lean = 0.08 * on * Math.sin(t * 3); c.brow = 0.9 * on; c.eyeS = 1 + 0.25 * on; return c; }
function adolf(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0, mo: talk("A", t), look: o.look || [0, 0.1], smile: o.smile ?? -0.1, blinkSeed: 13, hairWind: 0 }); idle(c, t, 13); if (o.orate) orator(c, t, o.orate);
  if (o.paint) { c.armR = { a: 1.4 + 0.2 * Math.sin(t * 4), b: 0.5 + 0.3 * Math.sin(t * 7), h: "fist" }; c.armL = { a: -0.6, b: -1.2, h: "open" }; c.extra = (R, AL, AR) => { line([AR.w, [AR.w[0] + 40, AR.w[1] - 70]], { lw: 7, stroke: "#8a5a3a" }); ell(AR.w[0] + 42, AR.w[1] - 74, 8, 8, o.col || "#c8323a", { lw: 2 }); ell(AL.w[0] - 10, AL.w[1] + 10, 60, 40, "#d8b88a", { lw: 4 }); for (let k = 0; k < 4; k++) ell(AL.w[0] - 40 + k * 22, AL.w[1] + 4, 9, 9, ["#c8323a", "#3a6ab0", "#f0c23a", "#3ec97a"][k], { lw: 2 }); }; }
  if (o.cheer) { const j = Math.abs(Math.sin(t * 7)); c.hop = j * 26; c.armL = { a: -2.7, b: 0.25, h: "fist" }; c.armR = { a: 2.7, b: -0.25, h: "fist" }; c.smile = 1; c.mo = Math.max(c.mo, 0.5); c.brow = 0; }
  if (o.sheet) { c.armL = { a: -0.9, b: -1.0, h: "open" }; c.extra = (R, AL, AR) => { rect(AL.w[0] - 140, AL.w[1] - 200, 160, 210, "#f4efe4", { lw: 4 }); for (let k = 0; k < 3; k++) rect(AL.w[0] - 120 + k * 45, AL.w[1] - 120 - k * 20, 38, 90 + k * 20, "#c8b8a0", { lw: 2.5 }); }; }
  drawChar(c, CAST.adolf); return c; }
// Gemälde (Häuser / Kirche / Brücke)
function painting(x, y, w, h, kind, frame = "#8a5a3a") { rect(x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28, frame, { lw: 5 }); rect(x - w / 2, y - h / 2, w, h, "#cfe0e6", { lw: 4 });
  flat([[x - w / 2, y + h * 0.2], [x + w / 2, y + h * 0.2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], "#9ab87a", 1);
  if (kind === 0) for (let k = 0; k < 3; k++) { const bx = x - w * 0.38 + k * w * 0.27; rect(bx, y - h * 0.15, w * 0.22, h * 0.4, ["#e8c8a0", "#d8a898", "#c8d0b8"][k], { lw: 2.5 }); shape([[bx - 6, y - h * 0.15], [bx + w * 0.11, y - h * 0.32], [bx + w * 0.22 + 6, y - h * 0.15]], "#9a5a4a", { lw: 2.5 }); }
  else if (kind === 1) { rect(x - w * 0.18, y - h * 0.1, w * 0.36, h * 0.35, "#e8dcc0", { lw: 2.5 }); rect(x - w * 0.07, y - h * 0.4, w * 0.14, h * 0.32, "#e8dcc0", { lw: 2.5 }); shape([[x - w * 0.09, y - h * 0.4], [x, y - h * 0.48], [x + w * 0.09, y - h * 0.4]], "#5a8a7a", { lw: 2.5 }); }
  else { flat([[x - w / 2, y + h * 0.05], [x + w / 2, y + h * 0.05], [x + w / 2, y + h * 0.25], [x - w / 2, y + h * 0.25]], "#6a9ac0", 1); shape([[x - w * 0.45, y + h * 0.08], [x - w * 0.2, y - h * 0.12], [x + w * 0.2, y - h * 0.12], [x + w * 0.45, y + h * 0.08]], null, { lw: 5, closed: false }); for (let k = -2; k <= 2; k++) line([[x + k * w * 0.1, y - h * 0.1], [x + k * w * 0.1, y + h * 0.08]], { lw: 3 }); } }
function easel(x, y, s, kind, back = false) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line([[-90, 0], [0, -520]], { lw: 8, stroke: "#8a5a3a" }); line([[90, 0], [0, -520]], { lw: 8, stroke: "#8a5a3a" }); line([[0, 0], [0, -500]], { lw: 7, stroke: "#7a4a2a" });
  if (back) rect(-150, -480, 300, 260, "#d8c8a8", { lw: 5 }); else if (kind < 0) { rect(-150, -480, 300, 260, "#f4efe4", { lw: 5 }); ell(0, -350, 50, 64, null, { lw: 3, closed: true }); } else painting(0, -350, 270, 230, kind); rect(-160, -220, 320, 20, "#8a5a3a", { lw: 4 }); ctx.restore(); }
// Prüfungssaal der Akademie
function bgAcademy(t) { ctx.fillStyle = "#e6dcc8"; ctx.fillRect(-4000, -3200, 8000, 3300);
  for (let k = -3; k <= 3; k++) { const x = k * 620; shape([[x - 160, -700], [x - 160, -1700], [x, -1900], [x + 160, -1700], [x + 160, -700]], "#bcd4dc", { lw: 7 }); line([[x, -1880], [x, -700]], { lw: 5 }); line([[x - 160, -1300], [x + 160, -1300]], { lw: 5 }); flat([[x - 160, -700], [x + 160, -700], [x + 260, 0], [x - 60, 0]], "#fff6d8", 0.2); rect(x + 270, -2000, 70, 2000, "#d8ccb4", { lw: 6 }); }
  rect(-4000, -2100, 8000, 100, "#c8b89a", { lw: 6 }); ground("#a88a6a", 0); for (let k = -20; k <= 20; k++) line([[k * 180, 0], [k * 300, 2200]], { lw: 3, stroke: "#3b1d1624" });
  for (let k = -2; k <= 2; k++) { rect(k * 520 - 40, -640, 80, 200, "#e8e2d6", { lw: 5 }); ell(k * 520, -700, 60, 70, "#f4f0e8", { lw: 5 }); }
  // Prüfertisch
  rect(-500, -340, 1000, 60, "#6a4a32", { lw: 6 }); rect(-480, -280, 960, 280, "#7a5a3a", { lw: 6 }); for (let k = 0; k < 5; k++) rect(-420 + k * 170, -370, 130, 34, "#f4efe4", { lw: 3 }); }
function examiners(t, y = -300, s = 0.95) { for (const [x, sp, k] of [[-220, CAST.prof1, 21], [200, CAST.prof2, 22]]) { const c = pose({ x, y, s, look: [0, 0.2], brow: 0.5, smile: -0.2, blinkSeed: k }); idle(c, t, k); c.armL = { a: -0.6, b: -1.4, h: "open" }; c.armR = { a: 0.6, b: 1.4, h: "fist" }; drawChar(c, sp); } rect(-500, -340, 1000, 60, "#6a4a32", { lw: 6 }); rect(-480, -280, 960, 280, "#7a5a3a", { lw: 6 }); }
function myBoard(t) { screen(); shape([[60, 1960], [140, 1220], [940, 1220], [1020, 1960]], "#f4efe4", { lw: 7 }); ell(540, 1520, 120, 150, null, { lw: 4, closed: true, stroke: "#3b1d1690" }); line([[480, 1480], [520, 1500]], { lw: 3 }); line([[560, 1500], [600, 1480]], { lw: 3 }); line([[540, 1500], [530, 1580], [550, 1585]], { lw: 3 });
  const x = 760 + Math.sin(t * 3) * 40, y = 1600 + Math.cos(t * 4) * 30; povArm(1, x, y, "fist", ARM); line([[x - 10, y - 40], [x - 60, y - 110]], { lw: 12, stroke: "#2a2a2a" }); }
// Aushang
function bgBoard(t, o = {}) { ctx.fillStyle = "#d8ccb4"; ctx.fillRect(-4000, -3200, 8000, 3300); for (let y = -3000; y < 0; y += 220) line([[-4000, y], [4000, y]], { lw: 3, stroke: "#3b1d1620" }); ground("#9a8a74", 0);
  rect(-520, -1900, 1040, 1250, "#8a6a4a", { lw: 8 }); rect(-470, -1850, 940, 1150, "#f4efe4", { lw: 5 }); text("K. K. AKADEMIE DER BILDENDEN KÜNSTE", 0, -1780, 36, { fill: "#3b1d16" }); text("AUFNAHME 1907 · MALERSCHULE", 0, -1720, 44, { fill: "#3b1d16" });
  const N = ["Franz B.", "Karl W.", "Josef M.", "Adolf H.", "Emil T.", "Rudolf K.", "Anton S.", "Ludwig P."]; N.forEach((n, k) => { const y = -1620 + k * 105; if (n === "Adolf H." && o.hi > 0) flat([[-300, y - 40], [300, y - 40], [300, y + 40], [-300, y + 40]], "#ffe14a", 0.8 * o.hi); text(n, -180, y, 54, { fill: "#2a2a2a", align: "left" }); text("aufgenommen", 230, y, 30, { fill: "#6a6a6a" }); });
  if (o.stamp > 0) { ctx.save(); ctx.translate(180, -1080); ctx.rotate(-0.15); ctx.scale(lerp(2.2, 1, eout(o.stamp)), lerp(2.2, 1, eout(o.stamp))); ctx.globalAlpha = clamp(o.stamp * 3); rrect(-260, -70, 520, 140, 16, null, { lw: 10, stroke: "#2a9a4a" }); text("AUFGENOMMEN", 0, 0, 70, { font: "Nunito", weight: "900", fill: "#2a9a4a" }); ctx.restore(); } }
// Atelier unterm Dach
function bgAtelier(t, o = {}) { const day = o.day ?? 1; ctx.fillStyle = mixc("#3a3448", "#e8d8bc", day); ctx.fillRect(-4000, -3200, 8000, 3300);
  shape([[-900, -2200], [-300, -1500], [-300, -900], [-900, -900]], mixc("#1a2040", "#bcd8e8", day), { lw: 7 }); line([[-600, -1850], [-600, -900]], { lw: 5 }); line([[-900, -1300], [-300, -1300]], { lw: 5 });
  if (day < 0.5) for (let k = 0; k < 8; k++) ell(-850 + hash(k, 1, 7) * 500, -1800 + hash(k, 2, 7) * 800, 4, 4, "#fff6c8", { lw: 0 });
  flat([[-900, -900], [-300, -900], [0, 0], [-1200, 0]], "#fff2c8", 0.25 * day); ground(mixc("#4a3a2a", "#a8845e", day), 0);
  const n = o.n ?? 6; for (let k = 0; k < n; k++) { const x = 250 + (k % 4) * 260, y = -1500 + Math.floor(k / 4) * 330; painting(x, y, 200, 170, k % 3); }
  for (let k = 0; k < Math.max(0, n - 6); k++) painting(-700 + k * 90, -140 - k * 8, 220, 180, k % 3);
  if (day < 0.6) flatEll(200, -700, 300, 300, "#ffd88a", (0.6 - day) * 0.5); }
const mixc = (a, b, u) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); return "#" + [16, 8, 0].map((s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, clamp(u))).toString(16).padStart(2, "0")).join(""); };
// Zeitung
function newspaper(x, y, s, head, sub, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rect(-300, -400, 600, 800, "#f0e8d4", { lw: 6 }); text("WIENER EXTRABLATT", 0, -330, 46, { fill: "#2a2a2a" }); line([[-270, -290], [270, -290]], { lw: 4 });
  text(head, 0, -190, Math.min(130, 900 / head.length), { font: "Nunito", weight: "900", fill: "#1a1a1a" }); text(sub, 0, -90, 36, { fill: "#3a3a3a" }); for (let k = 0; k < 9; k++) line([[-260, 0 + k * 38], [k % 3 === 2 ? 60 : 260, 0 + k * 38]], { lw: 4, stroke: "#9a9488" }); ctx.restore(); }
// Leere Halle (ohne Symbole)
function bgHallEmpty(t) { ctx.fillStyle = "#2a2a34"; ctx.fillRect(-5000, -4000, 10000, 4100); for (let k = -6; k <= 6; k++) rect(k * 500 - 30, -2600, 60, 2600, "#3a3a46", { lw: 5 });
  ground("#3a3430", 0); for (let r = 0; r < 9; r++) for (let k = -12; k <= 12; k++) { const y = 100 + r * r * 14 + r * 60, x = k * (70 + r * 14); rect(x - 22 - r * 2, y - 40 - r * 4, 44 + r * 4, 40 + r * 4, "#5a4a42", { lw: 2.5 }); }
  rect(-500, -600, 1000, 560, "#4a4a56", { lw: 6 }); rect(-90, -900, 180, 300, "#5a5a66", { lw: 6 }); for (const x of [-1600, 1600]) { shape([[x, -2600], [x - 400, 0], [x + 400, 0]], "#fff6d8", { lw: 0, alpha: 0.06 }); } flatEll(0, -700, 900, 700, "#fff6d8", 0.22); for (let k = 0; k < 3; k++) flatEll(0, -300 - k * 120, 420 - k * 80, 260 - k * 40, "#fff6d8", 0.12); }
// Geschichtsbuch
function historyBook(t, flip) { ctx.fillStyle = "#5a4a3a"; ctx.fillRect(-4000, -3200, 8000, 3300); for (let k = 0; k < 14; k++) line([[-4000, -2600 + k * 220], [4000, -2600 + k * 220]], { lw: 3, stroke: "#4a3a2a" });
  shape([[-760, -1100], [0, -1000], [760, -1100], [760, 200], [0, 300], [-760, 200]], "#f4efe4", { lw: 7 }); line([[0, -1000], [0, 300]], { lw: 5 });
  text("KAPITEL 1933", -380, -900, 52, { fill: "#3b1d16" }); for (let k = 0; k < 12; k++) line([[-680, -780 + k * 70], [-80 - (k % 4) * 60, -780 + k * 70]], { lw: 5, stroke: "#b8ac98" });
  ctx.save(); ctx.globalAlpha = clamp(flip); text("?", 380, -400, 520, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); text("1939 – 1945", 380, 50, 52, { fill: "#3b1d16" }); }
// Friedliche Straße (Familien)
function peaceStreet(t, dark) { bgOld(t, { signs: { "-1": "CAFÉ", "1": "SCHULE" } }); screen(); ctx.fillStyle = `rgba(20,20,40,${0.55 * dark})`; ctx.fillRect(0, 0, W, H); }
// Flohmarkt
function fleamarket(t) { sky("#a8cde0", "#eef0dc", -2600, -400); cloud(-400, -1500, 1.2); ground("#b8a890", 0); bgStreetFar(t);
  rect(-900, -320, 1800, 60, "#c8945a", { lw: 6 }); rect(-880, -260, 1760, 260, "#9a6a4a", { lw: 6 }); for (let k = 0; k < 5; k++) rect(-800 + k * 340, -470, 140, 150, ["#c45a4a", "#5a8a7a", "#d0a24a", "#6a7fb0", "#8a6a9a"][k], { lw: 4 });
  for (let k = 0; k < 3; k++) painting(-600 + k * 560, -760, 240, 200, (k + 1) % 3, "#c8a060");
  rrect(-400, -1250, 800, 120, 14, "#f4ecdc", { lw: 6 }); text("FLOHMARKT · ALLES MUSS RAUS", 0, -1190, 54, { fill: "#3b1d16" }); }
function bgStreetFar(t) { for (let i = -6; i <= 6; i++) { const x = i * 420, h = 900 + hash(i, 3, 3) * 400; rect(x - 200, -h, 400, h, ["#e8c8a0", "#d8b8c8", "#c8d8b8", "#e8dcc0"][(i + 9) % 4], { lw: 5 }); for (let r = 0; r < 3; r++) windowBox(x - 140, -h + 100 + r * 220, 100, 130); } }

// ---------- HUD ----------
function hud(t) {
  if (t < T.s1 + 0.3 || t > T.s13 - 0.1) return;
  if (t < T.s4) hudBox("WIEN", t > T.zweimal && t < T.urteil ? (t < T.acht ? "1907" : "1908") : "1907", "#ffe14a");
  else if (t < T.a3) { const y = Math.floor(lerp(1907, 1913.99, ramp(t, T.s4 + 0.3, T.a3 - 0.3))); hudBox("JAHR", String(y), "#ffe14a");
    if (t < T.s5) { screen(); ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 14); text("⏩ ZEITRAFFER ⏩", 540, 368, 38, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#000", sw: 8 }); ctx.restore(); } }
  else if (t > T.s6 && t < T.s7) hudBox("JAHR", "1914", "#ff5a4a");
  else if (t > T.s7 && t < T.s8) hudBox("JAHR", String(t < T.nieder ? 1915 + Math.floor(3 * ramp(t, T.s7, T.nieder)) : t < T.hyper ? 1918 : 1923), "#ff5a4a");
  else if (t > T.s12 + 0.2) hudBox("HEUTE", "2026", "#ffffff");
  factCard(t);
}
const FACTS = () => [[T.atelier, T.s5 - 0.1, "🏛️", "Laut eigener Aussage riet ihm der Rektor", "zur Architektur – doch ihm fehlte das Abitur."], [T.s5 + 0.1, T.s6 - 0.1, "🖼️", "In Wien verkaufte er gemalte Ansichten", "an Touristen und Rahmenhändler."]];
const OLD = Array.from({ length: 8 }, (_, i) => ({ ...EXTRA[i], top: ["#5a4a3a", "#3a3a42", "#6a5a4a", "#4a4a3a", "#7a6a5a", "#3a3430", "#5a5048", "#6a6258"][i], topStyle: "coat", style: i % 3 === 2 ? "bun" : "cap", cap: ["#3a3430", "#4a4038", "#2a2a2a"][i % 3], pants: "#3a3430" }));
// ===== Shots Video 33: Was wäre, wenn Adolf H. an der Kunstakademie angenommen worden wäre? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, SEPIA = 0, DARK = 0, CHIP = null;
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
function chip(str, col, t0, t) { const a = pop(t, t0, 0.25); screen(); ctx.save(); ctx.translate(540, 390); ctx.scale(a, a); const w = str.length * 26 + 70; rrect(-w / 2, -36, w, 72, 36, col, { lw: 5 }); text(str, 0, 2, 40, { font: "Nunito", weight: "900", fill: "#ffffff" }); ctx.restore(); }

// --- Hook: Flash-Forward ---
S(0, 1.9, (t, lt) => { head(t, [[0, -150, -950, 0.72], [1.9, -100, -900, 0.78]]); bgBoard(t, { hi: 1, stamp: 1 }); adolf(t, 330, 250, 1.4, { cheer: 1 }); confettiFall(t, 0); });
S(1.9, T.s1, (t, lt) => { head(t, [[1.9, 0, -470, 1.0], [T.s1, 0, -460, 1.08]], 0.5); bgAtelier(t, { day: 1, n: 8 }); easel(-260, 60, 1.4, 1); splats(t, 1.9, -260, -430); adolf(t, 260, 60, 1.2, { orate: 1, turn: -0.4, look: [-0.5, 0], smile: -0.4 }); });
// --- Wien 1907: Aufnahmeprüfung (Ich-Perspektive) ---
S(T.s1, T.a1, (t, lt) => { head(t, [[T.s1, -200, -1150, 0.52], [T.pruef, 0, -1050, 0.58], [T.neben - 0.1, 100, -1000, 0.62], [T.neben + 0.5, 620, -300, 1.05], [T.a1, 640, -290, 1.1]]);
  bgAcademy(t); examiners(t); [[-1100, 0], [-650, 1], [-1300, 3], [1150, 4], [1500, 5]].forEach(([x, k]) => { const c = pose({ x, y: 150, s: 0.95, turn: x < 0 ? 0.5 : -0.5, blinkSeed: k + 40, look: [x < 0 ? 0.4 : -0.4, 0.2] }); idle(c, t, k); c.armR = { a: 1.3, b: 0.4, h: "fist" }; drawChar(c, STUD[k]); easel(x + (x < 0 ? 260 : -260), 220, 1.0, -1); });
  easel(420, 230, 1.05, 0); adolf(t, 700, 200, 1.05, { turn: -0.5, look: [-0.4, 0.2], paint: 1 }); ctx.save(); ctx.translate(0, 900 * eio(ramp(t, T.neben - 0.1, T.neben + 0.5))); myBoard(t); ctx.restore(); });
S(T.a1, T.s2, (t, lt) => { head(t, [[T.a1, 620, -360, 1.45], [T.meister, 640, -330, 1.6], [T.s2, 650, -330, 1.65]], 0.2); bgAcademy(t); easel(420, 230, 1.05, 0);
  adolf(t, 700, 200, 1.05, t < T.meister - 0.4 ? { sheet: 1, look: [-0.2, 0] } : { orate: 1, turn: -0.2, look: [-0.3, 0] }); });
// --- In Wirklichkeit: abgelehnt (Sepia) ---
S(T.s2, T.s3, (t, lt) => { SEPIA = 1; WHITE = 0.6 * (1 - clamp(lt / 0.3)); view(0, 0, 1, 0); screen(); ctx.fillStyle = "#7a5a3a"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 12; k++) line([[0, 120 + k * 170], [W, 150 + k * 170]], { lw: 4, stroke: "#6a4a2a" });
  const z = t > T.urteil ? lerp(1, 1.35, eout(ramp(t, T.urteil, T.urteil + 0.6))) : 1; ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.rotate(-0.04);
  rect(-380, -460, 760, 620, "#f2ead6", { lw: 6 }); painting(0, -170, 600, 480, 0, "#f2ead6"); text("A. H.", 250, 110, 40, { fill: "#3b1d16" });
  if (t > T.urteil - 0.1) { ctx.save(); ctx.translate(0, 330); ctx.rotate(0.03); const a = clamp((t - T.urteil + 0.1) * 4); ctx.globalAlpha = a; rect(-400, -110, 800, 250, "#fbf6ea", { lw: 6 }); text("Probezeichnung ungenügend.", 0, -40, 54, { fill: "#2a2a6a" }); text("Wenig Köpfe.", 0, 40, 60, { fill: "#2a2a6a" }); ctx.restore(); }
  if (t > T.durch) { const s = lerp(2.4, 1, eout(clamp((t - T.durch) / 0.18))); ctx.save(); ctx.translate(0, -160); ctx.rotate(-0.18); ctx.scale(s, s); ctx.globalAlpha = clamp((t - T.durch) * 6); rrect(-280, -80, 560, 160, 16, null, { lw: 12, stroke: "#c8323a" }); text("ABGELEHNT", 0, 0, 92, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); }
  ctx.restore(); if (t > T.zweimal && t < T.urteil) { comic("1907 ✖", 330, 1350, 100, -0.06, pop(t, T.zweimal), "#ff5a4a"); comic("1908 ✖", 760, 1350, 100, 0.05, pop(t, T.acht), "#ff5a4a"); }
  CHIP = ["IN WIRKLICHKEIT", "#6a5a4a", T.s2]; });
// --- Unsere Geschichte: aufgenommen ---
S(T.s3, T.a2, (t, lt) => { WHITE = 0.7 * (1 - clamp(lt / 0.3)); head(t, [[T.s3, 0, -1250, 0.95], [T.liste, 0, -1300, 1.25], [T.a2, 0, -1250, 1.35]]); bgBoard(t, { hi: ramp(t, T.liste, T.liste + 0.3), stamp: ramp(t, T.aufg, T.aufg + 0.2) });
  const g = eout(ramp(t, T.s3 + 0.3, T.liste)); screen(); povArm(1, lerp(1000, 420, g), lerp(2200, 1140, g), "point", ARM); CHIP = ["UNSERE GESCHICHTE", "#2a8a4a", T.s3]; });
S(T.a2, T.s4, (t, lt) => { head(t, [[T.a2, 120, -560, 1.0], [T.genie - 1.2, 220, -300, 1.4], [T.s4, 240, -300, 1.45]], t > T.genie - 1.2 ? 0.4 : 0); bgBoard(t, { hi: 1, stamp: 1 });
  adolf(t, 260, 200, 1.15, t < T.genie - 1.6 ? { cheer: 1 } : { orate: 1, turn: -0.15, look: [-0.2, 0] }); });
// --- Atelier im Zeitraffer ---
S(T.s4, T.a3, (t, lt) => { const zr = t < T.s5, day = zr ? 0.5 + 0.5 * Math.cos((t - T.s4) * 4) : 1, n = Math.floor(lerp(2, 13, ramp(t, T.s4, T.s5)));
  head(t, [[T.s4, 0, -560, 0.72], [T.s5, 60, -520, 0.8], [T.pinsel, 200, -470, 1.1], [T.a3, 200, -460, 1.15]]); bgAtelier(t, { day, n });
  easel(-200, 60, 1.3, Math.floor(n) % 3); adolf(t, 260, 60, 1.15, { paint: 1, turn: -0.5, look: [-0.5, 0.1], smile: 0.3, col: ["#c8323a", "#3a6ab0", "#f0c23a"][n % 3] });
  screen(); povArm(-1, 220, 1720, "fist", ARM); rect(150, 1520, 150, 170, "#f4f2ee", { lw: 6 }); flatEll(225, 1530, 70, 18, "#5a3a22", 1);
  if (t > T.pinsel) { comic("🖌️", 760, 620, 130, 0.1, pop(t, T.pinsel)); comic("🎨", 900, 760, 120, -0.1, pop(t, T.pinsel + 0.2)); } });
S(T.a3, T.s6, (t, lt) => { head(t, [[T.a3, 100, -470, 1.4], [T.kata, 120, -450, 1.55], [T.s6, 140, -450, 1.6]], 0.6); bgAtelier(t, { day: 1, n: 13 }); easel(-200, 60, 1.3, 2); splats(t, T.a3 + 0.3, -200, -400);
  adolf(t, 260, 60, 1.15, { orate: 1, turn: -0.4, look: [-0.6, 0], smile: -0.4 }); });
// --- 1914: Krieg trotzdem ---
S(T.s6, T.s7, (t, lt) => { SEPIA = 0.45; head(t, [[T.s6, -300, -560, 0.68], [T.s7, 100, -560, 0.72]]); bgOld(t, { signs: { "0": "ZEITUNGEN", "-2": "CAFÉ" } });
  for (let k = 0; k < 6; k++) { const c = pose({ x: -900 + k * 380, y: 250 + (k % 2) * 90, s: 0.95, turn: k % 2 ? 0.3 : -0.3, blinkSeed: k + 50, brow: 0.7, smile: -0.3, look: [0, 0.4] }); idle(c, t, k); c.armL = { a: -0.9, b: -1.2, h: "open" }; drawChar(c, OLD[k % OLD.length]); }
  const u = eout(ramp(t, T.s6, T.s6 + 0.5)); screen(); newspaper(540, lerp(2400, 1250, u), 1.15, "KRIEG!", "Österreich-Ungarn erklärt Serbien den Krieg", -0.03); povArm(-1, 230, lerp(2600, 1500, u), "open", ARM23); povArm(1, 850, lerp(2600, 1500, u), "open", ARM23); });
S(T.s7, T.hyper - 0.1, (t, lt) => { SEPIA = 0.6; head(t, [[T.s7, 200, -560, 0.7], [T.hyper, 0, -580, 0.72]]); bgOld(t, { signs: { "0": "ZEITUNGEN", "2": "BÄCKEREI" } }); screen(); const u = eout(ramp(t, T.nieder - 0.4, T.nieder));
  newspaper(540, lerp(2400, 1250, u), 1.15, "WAFFENSTILLSTAND", "Der Krieg ist verloren", 0.03); povArm(-1, 230, lerp(2600, 1500, u), "open", ARM23); povArm(1, 850, lerp(2600, 1500, u), "open", ARM23); });
S(T.hyper - 0.1, T.s8, (t, lt) => { SEPIA = 1; view(-900 + lt * 140, -620, 0.64, 0.5); bgOld(t, { signs: { "-2": "BÄCKEREI", "0": "FLEISCHER" } }); wheelbarrow(t, 1); povArm(-1, 210, 1560 + Math.sin(t * 9) * 8, "fist", ARM23); povArm(1, 870, 1560 + Math.sin(t * 9) * 8, "fist", ARM23);
  if (t > T.video - 0.2) comic("📺 LETZTES VIDEO", 540, 600, 100, -0.05, pop(t, T.video - 0.2), "#ffe14a"); });
// --- Leere Halle → er steht an der Staffelei ---
S(T.s8, T.staff - 0.2, (t, lt) => { head(t, [[T.s8, 0, -900, 0.5], [T.staff, 0, -800, 0.75]]); bgHallEmpty(t); });
S(T.staff - 0.2, T.s9, (t, lt) => { head(t, [[T.staff - 0.2, 0, -480, 0.95], [T.s9, 40, -470, 1.05]]); bgAtelier(t, { day: 1, n: 10 }); easel(-200, 60, 1.3, 1); adolf(t, 260, 60, 1.15, { paint: 1, turn: -0.5, look: [-0.5, 0.1], smile: 0.4 }); });
// --- Historiker ---
S(T.s9, T.s10, (t, lt) => { head(t, [[T.s9, 0, -450, 0.9], [T.s10, 0, -450, 1.0]]); historyBook(t, ramp(t, T.redner - 0.3, T.redner + 0.3)); screen(); povArm(-1, 180, 1700, "open", ARM); povArm(1, 900, 1700, "open", ARM); });
// --- Was hätte sein können ---
S(T.s10, T.s12, (t, lt) => { const dk = ramp(t, T.sicher, T.hass + 0.3); head(t, [[T.s10, -400, -620, 0.66], [T.s11, 300, -620, 0.7], [T.s12, 300, -600, 0.75]], dk * 0.3); bgOld(t, { signs: { "-1": "CAFÉ", "1": "SCHULE", "3": "KINO" } });
  for (let k = 0; k < 8; k++) { const d = k % 2 ? 1 : -1, x = ((-1200 + k * 330 + d * (t - T.s10) * 90) % 2600 + 2600) % 2600 - 1300, kid = k % 3 === 2; const c = pose({ x, y: 250 + (k % 3) * 80, s: kid ? 0.62 : 0.95, turn: d, blinkSeed: k + 60, smile: 0.7 - dk }); walkPose(c, t + k, 0.7); drawChar(c, kid ? EXTRA[k] : OLD[k % OLD.length]); }
  screen(); ctx.fillStyle = `rgba(20,20,40,${0.6 * dk})`; ctx.fillRect(0, 0, W, H); SEPIA = 0.3 + 0.5 * dk; });
// --- Heute: Flohmarkt ---
S(T.s12, T.ende + 1, (t, lt) => { WHITE = 0.6 * (1 - clamp(lt / 0.3)); head(t, [[T.s12, 0, -700, 0.8], [T.maler, 0, -650, 0.9], [T.s13, 0, -620, 0.95], [T.ende, 0, -700, 0.85]]); fleamarket(t);
  const c = pose({ x: 520, y: -200, s: 0.95, turn: -0.4, smile: 0.5, blinkSeed: 71, look: [-0.3, 0.2] }); idle(c, t, 71); c.armL = { a: -0.9 - 0.3 * Math.sin(t * 2), b: -1.4, h: "open" }; c.armR = { a: 0.9 + 0.3 * Math.sin(t * 2), b: 1.4, h: "open" }; drawChar(c, EXTRA[3]);
  const u = eout(ramp(t, T.maler - 0.6, T.maler)); screen(); const y = lerp(2300, 1250, u); painting(540, y, 560, 440, 1, "#c8a060"); text("A. H.", 740, y + 170, 36, { fill: "#3b1d16" }); povArm(-1, 260, y + 300, "open", ARM); povArm(1, 820, y + 300, "open", ARM);
  if (t > T.euro - 0.1) { ctx.save(); ctx.translate(320, y - 250); ctx.rotate(-0.2); const a = pop(t, T.euro - 0.1); ctx.scale(a, a); rrect(-110, -60, 220, 120, 14, "#fff6c8", { lw: 6 }); text("20 €", 0, 2, 70, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); }
  DARK = 0.45 * ramp(t, T.s13, T.s13 + 0.5); });

// Effekte
function splats(t, t0, x, y) { for (let k = 0; k < 6; k++) { const tk = t0 + k * 0.35; if (t < tk) continue; ell(x + (hash(k, 1, 91) - 0.5) * 220, y + (hash(k, 2, 91) - 0.5) * 180, 18 + hash(k, 3, 91) * 16, 14 + hash(k, 4, 91) * 12, ["#c8323a", "#3a6ab0", "#f0c23a", "#2a2a2a"][k % 4], { lw: 2 }); } }
function confettiFall(t, t0) { screen(); const u = t - t0; for (let k = 0; k < 50; k++) { const x = hash(k, 1, 31) * 1080 + Math.sin(u * 3 + k) * 40, y = -100 + (hash(k, 2, 31) * 900 + u * (400 + hash(k, 3, 31) * 500)); ctx.save(); ctx.translate(x, y); ctx.rotate(u * 6 + k); ctx.fillStyle = ["#ffd21a", "#3ec97a", "#ff5a6a", "#5b8def", "#ffffff"][k % 5]; ctx.fillRect(-10, -5, 20, 10); ctx.restore(); } }

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; SEPIA = 0; DARK = 0; CHIP = null;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, `rgba(10,10,14,${0.35 + SEPIA * 0.2})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = SEPIA > 0 ? `sepia(${0.85 * SEPIA}) contrast(${1 + 0.06 * SEPIA}) brightness(${1 - 0.05 * SEPIA})` : "none";
  main.drawImage(buf, 0, 0); main.filter = "none";
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); if (CHIP) chip(CHIP[0], CHIP[1], CHIP[2], t); main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
