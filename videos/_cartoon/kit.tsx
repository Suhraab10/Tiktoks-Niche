// Gemeinsamer Cartoon-Baukasten (ab Video 129 v3): 2D-Figuren (toon.ts aus dem Skill cartoon-3d-short) in einer 3D-Cartoon-Welt,
// three.js in Remotion. Jedes Video liefert build() (Welt) und frame(t, w) (Kamera, Licht, Figuren, Effekte) und seine Overlays.
import React, { useMemo, useState, useEffect } from "react";
import * as THREE from "three";
import { AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Pen, bodyFront, Outfit, ExprIn, FrontOpts } from "./toon";
export { KIRO } from "./toon";
export type { Outfit, ExprIn, FrontOpts };

export const FPS = 30;
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (a: number, b: number, t: number) => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const pop = (t: number, t0: number, d = 0.35) => { const u = cl((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + Math.sin(u * Math.PI) * 0.25 - (1 - u) * 0.6; };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------------- Zeit aus der Stimme ----------------
type Wd = { w: string; s: number; e: number; seg: number };
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, "");
export const makeTime = (WORDS: unknown) => {
  const WS = WORDS as Wd[]; const NSEG = Math.max(...WS.map((w) => w.seg)) + 1;
  const segW = (k: number) => WS.filter((w) => w.seg === k);
  const S = Array.from({ length: NSEG + 1 }, (_, k) => (k < NSEG ? Math.max(0, segW(k)[0].s - 0.08) : WS[WS.length - 1].e + 0.6));
  /** Beginn (s) des n-ten Worts in Satz k, das mit p anfängt */
  const W = (k: number, p: string, n = 0) => { const l = segW(k).filter((w) => norm(w.w).startsWith(norm(p))); return (l[n] ?? l[0] ?? segW(k)[0]).s; };
  const segAt = (t: number) => { let k = 0; for (let i = 0; i < NSEG; i++) if (t >= S[i]) k = i; return k; };
  const END = S[NSEG];
  return { S, W, segAt, END, TOTAL: Math.ceil(END * FPS), NSEG };
};

// ---------------- Geometrie + Material ----------------
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const GRAD = (() => { const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const mats = new Map<string, THREE.MeshToonMaterial>();
/** Cartoon-Material (3 Tonstufen); geteilt, außer `own` */
export const T = (c: string, o: Partial<THREE.MeshToonMaterialParameters> & { own?: boolean } = {}) => {
  const { own, ...p } = o; const k = c + JSON.stringify(p);
  if (own) return new THREE.MeshToonMaterial({ color: c, gradientMap: GRAD, ...p });
  if (!mats.has(k)) mats.set(k, new THREE.MeshToonMaterial({ color: c, gradientMap: GRAD, ...p }));
  return mats.get(k)!;
};
type MatIn = string | THREE.Material;
const mm = (c: MatIn) => (typeof c === "string" ? T(c) : c);
export const mesh = (g: THREE.BufferGeometry, m: MatIn, p: THREE.Object3D, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, mm(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
export const box = (p: THREE.Object3D, w: number, h: number, d: number, c: MatIn, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), c, p, x, y, z);
export const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, c: MatIn, x = 0, y = 0, z = 0, n = 24) => mesh(new THREE.CylinderGeometry(r0, r1, h, n), c, p, x, y, z);
export const sph = (p: THREE.Object3D, r: number, c: MatIn, x = 0, y = 0, z = 0) => mesh(new THREE.SphereGeometry(r, 24, 16), c, p, x, y, z);
export const cone = (p: THREE.Object3D, r: number, h: number, c: MatIn, x = 0, y = 0, z = 0, n = 16) => mesh(new THREE.ConeGeometry(r, h, n), c, p, x, y, z);
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const rnd = (s: number) => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
/** Schild/Plakat mit Text (Lilita One), automatisch eingepasst */
export const sign = (p: THREE.Object3D, text: string, w: number, h: number, bg: string, fg = "#ffffff", x = 0, y = 0, z = 0, border = "#241726") => {
  const W2 = 512, H2 = Math.round((512 * h) / w);
  const tex = canvasTex(W2, H2, (g) => { g.fillStyle = border; g.fillRect(0, 0, W2, H2); g.fillStyle = bg; g.fillRect(10, 10, W2 - 20, H2 - 20);
    const lines = text.split("\n"); let f = H2 * 0.7 / lines.length; g.font = `${f}px 'Lilita One', 'Emoji'`; const mw = Math.max(...lines.map((l) => g.measureText(l).width)); f = Math.min(f, (f * W2 * 0.86) / mw);
    g.font = `${f}px 'Lilita One', 'Emoji'`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = fg; lines.forEach((l, i) => g.fillText(l, W2 / 2, H2 / 2 + (i - (lines.length - 1) / 2) * f * 1.05)); });
  return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), p, x, y, z);
};
export const glowMat = (c: string, op = 0.6) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });

// ---------------- Effekt-Bildchen (auf Karten, immer zur Kamera) ----------------
const INK = "#241726";
export const FXD: Record<string, (g: CanvasRenderingContext2D, t: number) => void> = {
  bulb: (g, t) => { g.lineWidth = 14; g.strokeStyle = INK; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r0 = 170, r1 = 205 + 15 * Math.sin(t * 9 + i); g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 230 + Math.sin(a) * r0); g.lineTo(256 + Math.cos(a) * r1, 230 + Math.sin(a) * r1); g.stroke(); }
    g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(256, 220, 120, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#9aa8b8"; g.fillRect(206, 330, 100, 70); g.strokeRect(206, 330, 100, 70); },
  stink: (g, t) => { g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.lineWidth = 26; g.strokeStyle = INK; const x = 150 + i * 105; g.beginPath(); for (let y = 0; y <= 340; y += 10) g.lineTo(x + 26 * Math.sin(y * 0.03 + t * 6 + i), 470 - y); g.stroke(); g.lineWidth = 14; g.strokeStyle = "#8ad84a"; g.stroke(); } },
  sweat: (g, t) => { for (let i = 0; i < 3; i++) { const y = ((t * 1.2 + i / 3) % 1) * 160; const x = [120, 400, 300][i]; g.fillStyle = "#6ac8ff"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(x, 150 + y); g.quadraticCurveTo(x + 40, 230 + y, x, 250 + y); g.quadraticCurveTo(x - 40, 230 + y, x, 150 + y); g.fill(); g.stroke(); } },
  wind: (g, t) => { g.lineCap = "round"; g.lineWidth = 16; g.strokeStyle = "#ffffff"; for (let i = 0; i < 4; i++) { const o = ((t * 1.4 + i * 0.27) % 1) * 300; g.beginPath(); g.moveTo(30 + o, 120 + i * 90); g.bezierCurveTo(130 + o, 90 + i * 90, 200 + o, 150 + i * 90, 260 + o, 120 + i * 90); g.stroke(); } },
  q: (g) => { g.font = "380px 'Lilita One'"; g.textAlign = "center"; g.lineWidth = 26; g.strokeStyle = INK; g.strokeText("?", 256, 380); g.fillStyle = "#ffe14a"; g.fillText("?", 256, 380); },
  bang: (g) => { g.font = "380px 'Lilita One'"; g.textAlign = "center"; g.lineWidth = 26; g.strokeStyle = INK; g.strokeText("!", 256, 380); g.fillStyle = "#ff5a3a"; g.fillText("!", 256, 380); },
  shiver: (g, t) => { g.lineCap = "round"; g.lineWidth = 14; g.strokeStyle = "#8ad8ff"; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 256 + s * (170 + i * 40) + Math.sin(t * 40) * 6; g.beginPath(); g.moveTo(x, 200 + i * 30); g.lineTo(x + s * 30, 230 + i * 30); g.stroke(); } },
  hearts: (g, t) => { for (let i = 0; i < 3; i++) { const y = 380 - ((t * 0.8 + i / 3) % 1) * 300, x = 140 + i * 115; g.fillStyle = "#ff4a7a"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y + 30); g.bezierCurveTo(x - 60, y - 20, x - 20, y - 60, x, y - 25); g.bezierCurveTo(x + 20, y - 60, x + 60, y - 20, x, y + 30); g.fill(); g.stroke(); } },
  stars: (g, t) => { for (let i = 0; i < 4; i++) { const a = t * 4 + (i * Math.PI) / 2, x = 256 + Math.cos(a) * 180, y = 256 + Math.sin(a) * 60; g.fillStyle = "#ffe14a"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 22 : 50, b = (j / 10) * Math.PI * 2; g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } g.closePath(); g.fill(); g.stroke(); } },
  zzz: (g, t) => { g.font = "150px 'Lilita One'"; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 12; for (let i = 0; i < 3; i++) { const y = 420 - ((t * 0.5 + i / 3) % 1) * 330; g.strokeText("Z", 150 + i * 90, y); g.fillText("Z", 150 + i * 90, y); } },
  boom: (g) => { g.fillStyle = "#ffe14a"; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); for (let j = 0; j < 24; j++) { const r = j % 2 ? 130 : 240, b = (j / 24) * Math.PI * 2; g.lineTo(256 + Math.cos(b) * r, 256 + Math.sin(b) * r); } g.closePath(); g.fill(); g.stroke(); },
  steam: (g, t) => { for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1, x = 256 + sd * (150 + u * 70), y = 300 - u * 220, r = 26 + u * 38; g.globalAlpha = 1 - u; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1; },
  smoke: (g, t) => { for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1, x = 256 + Math.sin(t * 3 + i) * 50, y = 430 - u * 380, r = 40 + u * 60; g.globalAlpha = 0.9 * (1 - u); g.fillStyle = "#8a8a92"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1; },
  notes: (g, t) => { g.font = "170px 'Emoji'"; g.textAlign = "center"; for (let i = 0; i < 2; i++) { const y = 400 - ((t * 0.7 + i / 2) % 1) * 280; g.fillText("🎵", 170 + i * 180, y); } },
};

// ---------------- Figurenkarten ----------------
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
class Card {
  cv = document.createElement("canvas"); tex: THREE.CanvasTexture; mesh: THREE.Mesh; key = "";
  constructor(parent: THREE.Object3D, w: number, h: number, geo: THREE.BufferGeometry, shadow: boolean) {
    this.cv.width = w; this.cv.height = h; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.4, side: THREE.DoubleSide }));
    if (shadow) { this.mesh.castShadow = true; this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.4 }); }
    this.mesh.renderOrder = 2; this.mesh.visible = false; parent.add(this.mesh);
  }
  draw(key: string, k: number, f: (g: CanvasRenderingContext2D) => void) {
    if (key === this.key) return; this.key = key;
    const g = this.cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(k, 0, 0, k, 0, 0); f(g); this.tex.needsUpdate = true;
  }
}
export type Act = { o: Outfit; p: THREE.Vector3; expr?: ExprIn; opts?: FrontOpts; s?: number; yaw?: number; seed?: number; mirror?: boolean; roll?: number; noBlob?: boolean };
export type FxA = { k: string; p: THREE.Vector3; s: number };
export type Env = { bg: string; sky: string; ground: string; hemi: number; sun: number; sunC?: string; fog?: number; exp?: number; sunDir?: [number, number, number] };
export type Frame = { cam: { pos: THREE.Vector3; look: THREE.Vector3; fov?: number; roll?: number }; env: Env; acts: Act[]; fx: FxA[] };

/** Kamera-Fahrt: Liste von Punkten, u = 0..1 */
export type K3 = [number, number, number];
export const path = (a: K3[], u: number) => { if (a.length === 1) return V(...a[0]); const n = a.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return V(...a[i]).lerp(V(...a[i + 1]), f); };
export const off = (o: THREE.Vector3, ...ks: K3[]): K3[] => ks.map((k) => [o.x + k[0], o.y + k[1], o.z + k[2]]);
/** weiche Fahrt im Satz k: u eased */
export const shotU = (t: number, a: number, b: number) => sm(a, b, t) * 0.85 + cl((t - a) / (b - a)) * 0.15;

const NACT = 16, NFX = 8;
const Inner: React.FC<{ build: () => any; frame: (t: number, w: any) => Frame }> = ({ build, frame }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const { camera, scene, gl } = useThree();
  const w = useMemo(() => {
    const W = build(); const root: THREE.Object3D = W.root;
    const hemi = new THREE.HemisphereLight("#fff", "#888", 1.4); root.add(hemi);
    const sun = new THREE.DirectionalLight("#fff", 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
    const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 0.5; sc.far = 60; root.add(sun); root.add(sun.target);
    const acts = Array.from({ length: NACT }, () => new Card(root, 900, 1500, BODY, true));
    const fxs = Array.from({ length: NFX }, () => new Card(root, 512, 512, new THREE.PlaneGeometry(1, 1), false));
    const blobs = Array.from({ length: NACT }, () => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18, depthWrite: false })); b.visible = false; root.add(b); return b; });
    return { ...W, hemi, sun, acts, fxs, blobs };
  }, []);
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; }, [gl]);
  const fr = frame(t, w);
  const e = fr.env; gl.toneMappingExposure = e.exp ?? 1.05;
  scene.background = new THREE.Color(e.bg); scene.fog = e.fog ? new THREE.FogExp2(e.bg, e.fog) : null;
  w.hemi.color.set(e.sky); w.hemi.groundColor.set(e.ground); w.hemi.intensity = e.hemi; w.sun.color.set(e.sunC ?? "#fff4e0"); w.sun.intensity = e.sun;
  const cam = camera as THREE.PerspectiveCamera; cam.fov = fr.cam.fov ?? 42; cam.near = 0.1; cam.far = 600; cam.updateProjectionMatrix();
  cam.position.copy(fr.cam.pos); cam.up.set(0, 1, 0); cam.lookAt(fr.cam.look); if (fr.cam.roll) cam.rotateZ(fr.cam.roll);
  const sd = e.sunDir ?? [3, 7, 5]; w.sun.position.copy(fr.cam.look).add(V(...sd)); w.sun.target.position.copy(fr.cam.look);
  w.acts.forEach((c: Card, i: number) => {
    const a = fr.acts[i]; c.mesh.visible = !!a; w.blobs[i].visible = !!a && !a.noBlob; if (!a) return;
    const s = a.s ?? 1; c.mesh.position.copy(a.p); c.mesh.scale.set(a.mirror ? -s : s, s, s);
    c.mesh.rotation.set(0, a.yaw ?? Math.atan2(cam.position.x - a.p.x, cam.position.z - a.p.z), a.roll ?? 0);
    const blink = ((t + i * 0.7) % 3.3) < 0.1, opts = { mode: "stand" as const, ...a.opts, expr: a.expr ?? "neutral", blink, seed: a.seed ?? i + 3, light: -0.6 };
    c.draw(JSON.stringify([a.o, opts]), 1.5, (g) => bodyFront(new Pen(g), a.o, opts));
    w.blobs[i].position.set(a.p.x, a.p.y + 0.012, a.p.z); w.blobs[i].scale.setScalar(s);
  });
  w.fxs.forEach((c: Card, i: number) => {
    const x = fr.fx[i]; c.mesh.visible = !!x && x.s > 0.01; if (!x) return;
    c.key = "-"; c.draw("", 1, (g) => FXD[x.k](g, t)); c.mesh.position.copy(x.p); c.mesh.scale.setScalar(Math.max(0.001, x.s)); c.mesh.quaternion.copy(cam.quaternion);
  });
  return <primitive object={w.root} dispose={null} />;
};

// ---------------- Overlays ----------------
export const FontCSS: React.FC = () => <style>{`@font-face { font-family: "Lilita One"; src: url(${staticFile("LilitaFull.woff2")}) format("woff2"); } @font-face { font-family: "Emoji"; src: url(${staticFile("NotoColorEmoji.ttf")}); }`}</style>;
export const txt = (size: number, col = "#ffffff", stroke = 16): React.CSSProperties => ({ fontFamily: "'Lilita One', 'Emoji'", fontSize: size, color: col, WebkitTextStroke: stroke ? `${stroke}px ${INK}` : undefined, paintOrder: "stroke fill", textShadow: stroke ? `0 8px 0 ${INK}` : "none", lineHeight: 1.05, textAlign: "center" });
export const Pop: React.FC<{ t: number; a: number; b: number; top: number; children: React.ReactNode; rot?: number }> = ({ t, a, b, top, children, rot = -2 }) => {
  if (t < a || t > b) return null; const s = pop(t, a, 0.3) * (t > b - 0.25 ? cl((b - t) / 0.25) : 1);
  return <div style={{ position: "absolute", left: 50, right: 50, top, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>{children}</div>;
};
export const Box: React.FC<{ bg?: string; col?: string; size?: number; children: React.ReactNode }> = ({ bg = "#ffffff", col = INK, size = 70, children }) => (
  <div style={{ background: bg, border: `10px solid ${INK}`, borderRadius: 34, padding: "14px 38px 22px", boxShadow: `0 12px 0 ${INK}`, ...txt(size, col, 0) }}>{children}</div>
);
export const Chip: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#2a7ab8" }) => <Box bg={bg} col="#ffffff" size={76}>{children}</Box>;
/** Mythos-Stempel (FALSCH / HALB WAHR / RICHTIG) */
export const Stamp: React.FC<{ t: number; a: number; b: number; text: string; col: string }> = ({ t, a, b, text, col }) => {
  if (t < a || t > b) return null; const u = cl((t - a) / 0.22), s = u < 1 ? 2.4 - 1.4 * u : 1;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(-10deg)`, opacity: u }}>
    <div style={{ border: `16px solid ${col}`, borderRadius: 26, padding: "4px 40px 14px", ...txt(150, col, 0), background: "rgba(255,255,255,0.85)" }}>{text}</div></div>;
};
/** Rahmen: 3D-Bühne + Vignette + Overlays */
// Schriften laden, bevor build() Canvas-Texturen (Schilder) zeichnet – sonst greift die Ersatzschrift
let fontsP: Promise<unknown> | null = null;
const loadFonts = () => (fontsP ??= Promise.all([["Lilita One", "LilitaFull.woff2"], ["Emoji", "NotoColorEmoji.ttf"]].map(([n, f]) => new FontFace(n, `url(${staticFile(f)})`).load().then((ff) => { document.fonts.add(ff); }))));
export const Shell: React.FC<{ build: () => any; frame: (t: number, w: any) => Frame; children?: React.ReactNode; bg?: string }> = ({ build, frame, children, bg = "#ffd9a0" }) => {
  const [ready, setReady] = useState(false); const [h] = useState(() => delayRender("fonts"));
  useEffect(() => { loadFonts().then(() => { setReady(true); continueRender(h); }); }, []);
  return (
  <AbsoluteFill style={{ background: bg }}>
    {ready ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 42, near: 0.1, far: 600 }} gl={{ antialias: true }}><Inner build={build} frame={frame} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,15,30,0.28) 100%)" }} />
    <AbsoluteFill style={{ pointerEvents: "none" }}><FontCSS />{children}</AbsoluteFill>
  </AbsoluteFill>);
};
export const useT = () => useCurrentFrame() / FPS;

// ---------------- Standard-Figuren ----------------
export const DU: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", build: "kid", hat: "hair", hair: "#5a3420" };
export const people = (i: number): Outfit => {
  const J = ["#e2453c", "#3a7ad8", "#6ac84a", "#c86ad8", "#f2c84a", "#4ac8c8", "#8a5a3a", "#ff8ab0"], P = ["#2c3446", "#5a4a3a", "#3b5b9a", "#2a2a30"];
  const H = ["#2a1a10", "#8a5a2a", "#e8c86a", "#5a3420", "#1a1a1a"], SK = ["#fbeadf", "#ffe2c2", "#f5c9a0", "#c99067", "#8a5a3a"];
  return { jacket: J[i % 8], pants: P[i % 4], boots: "#f4f1ea", hat: i % 3 ? "hair" : null, hair: H[i % 5], skin: SK[(i * 3) % 5], build: i % 4 === 0 ? "stout" : i % 4 === 1 ? "tall" : "adult" };
};

// ---------------- Ego-Perspektive (Creator-Wunsch): eigene Hände unten im Bild ----------------
/** Hände + Ärmel als Gruppe; `item` (optional) ist eine Textur, die die Hände halten. Mit placePov jedes Frame an die Kamera hängen. */
export const makePov = (root: THREE.Object3D, sleeve = "#a8d8f8", item?: THREE.Texture, itemW = 0.3, itemH = 0.22) => {
  const g = group(root, 0, 0, 0); const sk = T("#f5c8a0", { emissive: "#f5c8a0", emissiveIntensity: 0.45, own: true }), sl = T(sleeve, { emissive: sleeve, emissiveIntensity: 0.3, own: true });
  const hands = [-1, 1].map((s) => { const h = group(g, s * 0.15, -0.25, 0.6); const a = V(s * 0.09, -0.24, -0.26), len = a.length(); const arm = cyl(h, 0.026, 0.032, len, sl, a.x / 2, a.y / 2, a.z / 2, 12); arm.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().normalize());
    const palm = sph(h, 0.032, sk, 0, 0, 0); palm.scale.set(1, 1.15, 0.7); sph(h, 0.014, sk, -s * 0.03, 0.018, -0.006); for (let f = 0; f < 3; f++) sph(h, 0.011, sk, s * (0.004 - f * 0.012), 0.038, -0.01); return h; });
  let held: THREE.Mesh | null = null;
  if (item) { held = new THREE.Mesh(new THREE.PlaneGeometry(itemW, itemH), new THREE.MeshBasicMaterial({ map: item, toneMapped: false })); held.position.set(0, -0.12, 0.6); held.rotation.set(-0.3, Math.PI, 0); g.add(held); }
  g.traverse((o) => { o.castShadow = false; o.renderOrder = 5; }); g.visible = false;
  return { g, hands, held };
};
/** Hände an die Kamera hängen; reach 0..1 hebt die Hände (z. B. greifen), bob = leichtes Gehen */
export const placePov = (p: ReturnType<typeof makePov>, pos: THREE.Vector3, look: THREE.Vector3, t: number, on: boolean, reach = 0) => {
  p.g.visible = on; if (!on) return;
  // Kopf wie ein Mensch: Schritt-Wippen, Atmen, langsames Umschauen + kleine Blicksprünge (verändert pos/look der Kamera mit)
  const fwd = look.clone().sub(pos), d = fwd.length(), side = V(-fwd.z, 0, fwd.x).normalize();
  pos.y += Math.sin(t * 4.4) * 0.018 + Math.sin(t * 1.3) * 0.006; pos.addScaledVector(side, Math.sin(t * 2.2) * 0.012);
  look.addScaledVector(side, d * (Math.sin(t * 0.8) * 0.16 + Math.sin(t * 2.9) * 0.03)); look.y += d * (Math.sin(t * 0.6 + 1) * 0.06 + Math.sin(t * 3.7) * 0.01);
  p.g.position.copy(pos); p.g.lookAt(look); p.g.translateY(Math.sin(t * 2.2) * 0.008);
  p.hands.forEach((h, i) => { h.position.set((i ? 1 : -1) * (0.15 - reach * 0.05), -0.25 + reach * 0.1, 0.6 + reach * 0.05); });
};

/** Creator rule: a new shot every ~2–3 s. Splits a long sentence-shot into sub-shots by cutting to a new angle
 *  around the same look target (orbit ±25–40°, higher/lower, slightly nearer/farther). Call after computing cam. */
export const subCut = (cam: { pos: THREE.Vector3; look: THREE.Vector3 }, t: number, a: number, b: number, k: number, every = 2.4) => {
  const n = Math.max(1, Math.round((b - a) / every)), i = Math.min(n - 1, Math.floor(((t - a) / (b - a)) * n));
  if (i <= 0) return i;
  const v = [[0, 1, 1], [0.6, 1.3, 1.08], [-0.45, 0.8, 1.15], [0.8, 1.1, 1.04]][i % 4], sg = k % 2 ? -1 : 1;
  const d = cam.pos.clone().sub(cam.look); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), v[0] * sg); d.y *= v[1]; d.multiplyScalar(v[2]);
  cam.pos.copy(cam.look).add(d); return i;
};

/** Creator rule: key numbers count up (0 → v in `d` s from `a`, ease-out) with a pop at the end. German number format. */
export const Num: React.FC<{ t: number; a: number; v: number; d?: number; dec?: number }> = ({ t, a, v, d = 0.8, dec = 0 }) => {
  const u = cl((t - a) / d), e = 1 - (1 - u) ** 3, pop = u >= 1 ? 1 + 0.25 * Math.max(0, 1 - (t - a - d) / 0.25) : 1;
  return <span style={{ display: "inline-block", transform: `scale(${pop})` }}>{(v * e).toLocaleString("de-DE", { minimumFractionDigits: dec, maximumFractionDigits: dec })}</span>;
};

/** Creator rule: drone flight between sets. At the end of a shot whose next shot is in another set (look targets > 8 apart),
 *  the camera climbs up and back out of the old set (last `up` s), then the new shot starts high above the new set and dives
 *  down into its framing (first `down` s) – the sets float in empty space, so the camera never crosses the void.
 *  Returns undefined (kept for the env hook). Call after subCut. */
export const droneHop = <E,>(cam: { pos: THREE.Vector3; look: THREE.Vector3 }, t: number, S: number[], k: number,
  SH: { pos: K3[]; look: K3[]; env: E; pov?: unknown }[], up = 0.45, down = 0.85): E | undefined => {
  const end = (q: K3[]) => V(...q[q.length - 1]);
  const far = (a: number, b: number) => !!SH[a] && !!SH[b] && !SH[a].pov && !SH[b].pov && end(SH[a].look).distanceTo(V(...SH[b].look[0])) > 8;
  const aerial = (c: { pos: THREE.Vector3; look: THREE.Vector3 }) => { const d = c.pos.clone().sub(c.look); d.y = 0; const r = Math.max(d.length(), 1); return c.look.clone().add(d.multiplyScalar((r + 5) / r)).add(V(0, 6, 0)); };
  if (far(k, k + 1) && t > S[k + 1] - up) { const e = ((t - (S[k + 1] - up)) / up) ** 2; cam.pos.lerp(aerial(cam), e); return undefined; }
  if (k > 0 && far(k - 1, k) && t < S[k] + down) { const u = (t - S[k]) / down, e = 1 - (1 - u) ** 3; cam.pos.copy(aerial(cam).lerp(cam.pos, e)); }
  return undefined;
};

/** Creator rule: shock frame 0. For the first `d` s the 3D stage shows the climax moment `tc` (the hook text overlay stays
 *  on real time), then it cuts to the normal opening. */
export const shock = <W,>(f: (t: number, w: W) => Frame, tc: number, d = 1.2) => (t: number, w: W) => (t < d ? f(tc + t, w) : f(t, w));

/** Creator rules 8/9: Kiro reacts big to the numbers – steam from the ears, a smoking head, stars or a "!" above him, shocked face. */
export const react = (acts: Act[], fx: FxA[], kind: string | undefined) => {
  if (!kind) return; const a = acts.find((x) => (x.o as any)?.kiroFace); if (!a) return; const s = a.s ?? 1;
  fx.push({ k: kind, p: a.p.clone().add(V(0, (kind === "steam" ? 1.55 : 2.15) * s, 0.05)), s: (kind === "steam" ? 1.1 : 0.8) * s });
  if (kind !== "stars") a.expr = "shock";
};
