// ---------- Besetzung: Held, Frauen, Menschenmenge, Porträt ----------
// Welt-Rotations-Helfer für Knochen
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
function boneDir(b) { const c = b.children.find((o) => o.isBone); b.getWorldPosition(_v); (c ? c.getWorldPosition(_v2) : _v2.copy(_v).add(V(0, 0.1, 0).applyQuaternion(b.getWorldQuaternion(_q)))); return _v2.sub(_v).normalize().clone(); }
function aimBone(b, dir, k = 1) { const from = boneDir(b), to = dir.clone().normalize(); const d = new THREE.Quaternion().setFromUnitVectors(from, to); if (k < 1) d.slerp(new THREE.Quaternion(), 1 - k);
  const w = b.getWorldQuaternion(_q).premultiply(d); const pw = b.parent.getWorldQuaternion(_q2).invert(); b.quaternion.copy(pw.multiply(w)); b.updateMatrixWorld(true); }
function rotWorld(b, axis, ang) { const d = new THREE.Quaternion().setFromAxisAngle(axis, ang); const w = b.getWorldQuaternion(_q).premultiply(d); const pw = b.parent.getWorldQuaternion(_q2).invert(); b.quaternion.copy(pw.multiply(w)); b.updateMatrixWorld(true); }
const yawDir = (yaw, x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), yaw); // lokale Richtung (x rechts? z vorn) → Welt
function attach(bone, obj, pos, rot) { const s = bone.getWorldScale(new THREE.Vector3()).x; const g = new THREE.Group(); g.scale.setScalar(1 / s); g.add(obj); obj.position.copy(pos); if (rot) obj.rotation.copy(rot); bone.add(g); return g; }
// ---------- Held ----------
const HERO = actor(G_HERO, CL_H); CITY.add(HERO.g);
const HAT = HERO.root.getObjectByName("Wolf3D_Headwear"), BEARD = HERO.root.getObjectByName("Wolf3D_Beard");
const SHADES = new THREE.Group(); { const lm = new THREE.MeshPhysicalMaterial({ color: "#0b0b0d", roughness: 0.05, metalness: 0.8 }); for (const x of [-0.034, 0.034]) { const l = box(0.056, 0.036, 0.008, lm, 0.006); l.position.x = x; SHADES.add(l); } const br = box(0.03, 0.006, 0.006, M("#111")); SHADES.add(br); const fr = box(0.15, 0.008, 0.008, M("#111")); fr.position.y = 0.016; SHADES.add(fr); }
const PHONE = new THREE.Group(); { const b = box(0.075, 0.155, 0.009, M("#111216", { metalness: 0.6, roughness: 0.3 }), 0.008); PHONE.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.145), new THREE.MeshBasicMaterial({ color: new THREE.Color("#9fd0ff").multiplyScalar(1.3), toneMapped: false })); s.position.z = 0.0055; PHONE.add(s); PHONE.userData.screen = s; }
HERO.root.updateMatrixWorld(true);
attach(HERO.bones.Head, SHADES, V(0, 0.085, 0.1));
attach(HERO.bones.RightHand, PHONE, V(0.0, 0.09, 0.03), new THREE.Euler(0, 0, 0));
function heroLook(disguise, phone) { HAT.visible = true; BEARD.visible = !!disguise; SHADES.visible = !!disguise; PHONE.visible = !!phone; }
heroLook(false, false);
const headPos = (a) => a.bones.Head.getWorldPosition(new THREE.Vector3()).add(V(0, 0.08, 0));
// ---------- Frauen: Hosen-/Oberteil-Farben per Farbton-Verschiebung ----------
const HSV_GLSL = `vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1.0e-10;return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x);}
vec3 hsv2rgb(vec3 c){vec4 K=vec4(1.,2./3.,1./3.,3.);vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www);return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y);}`;
const WVAR = [[0, 1, 1], [0.78, 1, 0.95], [0.45, 1, 0.9], [0.86, 1.1, 0.85], [0.55, 0.7, 0.75], [0.2, 0.9, 0.8], [0, 0.05, 1.15], [0.66, 0.9, 0.8]];
const WMATS = WVAR.map(([h, s, v]) => { let base; G_WOMAN.scene.traverse((o) => { if (o.isMesh) base = o.material; }); const m = base.clone(); m.roughness = 0.75; m.metalness = 0;
  m.onBeforeCompile = (sh) => { sh.fragmentShader = HSV_GLSL + "\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
    { vec3 hc = rgb2hsv(diffuseColor.rgb); if (hc.y > 0.42 && hc.x > 0.09 && hc.x < 0.2 && hc.z > 0.35) { hc.x = fract(hc.x + ${h.toFixed(3)}); hc.y = clamp(hc.y * ${s.toFixed(3)}, 0., 1.); hc.z *= ${(v * 0.82).toFixed(3)}; diffuseColor.rgb = hsv2rgb(hc); } }`); };
  m.customProgramCacheKey = () => "wv" + h + s + v; return m; });
function woman(k) { const a = actor(G_WOMAN, CL_W, 0.97 + hash(k, 3) * 0.08); a.root.traverse((o) => { if (o.isMesh) o.material = WMATS[k % WMATS.length]; }); CITY.add(a.g); a.k = k; return a; }
const WOMEN = Array.from({ length: 34 }, (_, k) => woman(k));
const WPHONES = WOMEN.map((w, k) => { const p = PHONE.clone(); p.visible = k % 3 === 0; w.root.updateMatrixWorld(true); attach(w.bones.RightHand, p, V(0, 0.09, 0.03)); return p; });
// ---------- Porträt + Sprite-Atlas (in den Haupt-Canvas gerendert, dann kopiert) ----------
function snapCanvas(scene, cam, w, h, bg) { renderer.setRenderTarget(null); renderer.setScissorTest(true); renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); const ob = scene.background; scene.background = bg ? new THREE.Color(bg) : ob;
  renderer.render(scene, cam); scene.background = ob; renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(renderer.domElement, 0, renderer.domElement.height - h, w, h, 0, 0, w, h); return c; }
const STUDIO = new THREE.Scene(); STUDIO.environment = ENV; STUDIO.environmentIntensity = 0.6; { const k = new THREE.DirectionalLight("#fff0e0", 2.4); k.position.set(1.5, 2.5, 3); STUDIO.add(k); const f = new THREE.DirectionalLight("#a8c8ff", 1.0); f.position.set(-2, 1, 1); STUDIO.add(f); STUDIO.add(new THREE.HemisphereLight("#fff", "#555", 0.5)); }
let PORTRAIT;
{ const h = actor(G_HERO, CL_H); STUDIO.add(h.g); h.pose("idle", 0.4); h.face(0.15, 0.85); h.root.getObjectByName("Wolf3D_Beard").visible = false; h.root.updateMatrixWorld(true);
  const hp = headPos(h); const cam = new THREE.PerspectiveCamera(24, 1, 0.05, 50); cam.position.set(hp.x + 0.1, hp.y + 0.02, hp.z + 1.45); cam.lookAt(hp.x, hp.y - 0.02, hp.z);
  PORTRAIT = snapCanvas(STUDIO, cam, 512, 512, "#3b6fb6"); STUDIO.remove(h.g); }
const ATLAS = document.createElement("canvas"); const AC = 128, AR = 256, NF = 8, NV = 3, NVAR = 4; ATLAS.width = AC * NF; ATLAS.height = AR * NV * NVAR;
{ const ac = ATLAS.getContext("2d"); const w = woman(0); CITY.remove(w.g); STUDIO.add(w.g); const cam = new THREE.OrthographicCamera(-0.55, 0.55, 2.0, -0.2, 0.1, 30);
  for (let vr = 0; vr < NVAR; vr++) { w.root.traverse((o) => { if (o.isMesh) o.material = WMATS[[0, 1, 2, 3][vr] + (vr === 3 ? 3 : 0)]; });
    for (let v = 0; v < NV; v++) { const ang = [0, Math.PI / 2, Math.PI][v]; cam.position.set(Math.sin(ang) * 6, 1.0, Math.cos(ang) * 6); cam.lookAt(0, 1.0, 0);
      for (let f = 0; f < NF; f++) { w.pose("run", (f / NF) * CL_W.run.duration); const c = snapCanvas(STUDIO, cam, AC * 2, AR * 2, "#ff00ff"); const cx = c.getContext("2d"); const id = cx.getImageData(0, 0, c.width, c.height), d = id.data;
        for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; const key = Math.min(r, b) - g; if (key > 90) d[i + 3] = 0; else if (key > 40) { d[i + 3] = 255 * (1 - (key - 40) / 50); d[i] = Math.min(r, g + 40); d[i + 2] = Math.min(b, g + 40); } }
        cx.putImageData(id, 0, 0); ac.drawImage(c, f * AC, (vr * NV + v) * AR, AC, AR); } } }
  STUDIO.remove(w.g); }
const ATLAST = new THREE.CanvasTexture(ATLAS); ATLAST.colorSpace = THREE.SRGBColorSpace; ATLAST.repeat.set(1 / NF, 1 / (NV * NVAR));
const CROWD = []; { const r = mulberry32(909); for (let i = 0; i < 300; i++) { const m = new THREE.SpriteMaterial({ map: ATLAST.clone(), transparent: true, alphaTest: 0.3, fog: true }); m.map.repeat.set(1 / NF, 1 / (NV * NVAR)); const s = new THREE.Sprite(m); s.center.set(0.5, 0.09); const sc = 0.96 + r() * 0.1; s.scale.set(1.1 * sc, 2.2 * sc, 1); s.userData = { lane: -5.6 + r() * 11.2 + (r() < 0.25 ? (r() < 0.5 ? 4.5 : -4.5) : 0), lag: 14 + r() * 60, ph: r() * 8, vr: Math.floor(r() * NVAR), sp: 0.9 + r() * 0.2 }; s.visible = false; CITY.add(s); CROWD.push(s); } }
function spriteFrame(s, f, heading) { // heading: Laufrichtung (Welt-Yaw); Ansicht nach Kamerawinkel
  const dx = camera.position.x - s.position.x, dz = camera.position.z - s.position.z; let a = Math.atan2(dx, dz) - heading; a = Math.atan2(Math.sin(a), Math.cos(a));
  const v = Math.abs(a) < Math.PI / 4 ? 0 : Math.abs(a) > (3 * Math.PI) / 4 ? 2 : 1; const flip = v === 1 && a < 0;
  const m = s.material.map; const row = s.userData.vr * NV + v; m.offset.set(((Math.floor(f) % NF) + (flip ? 1 : 0)) / NF, 1 - (row + 1) / (NV * NVAR)); m.repeat.x = (flip ? -1 : 1) / NF; }
// ---------- Plakate + Bildschirm-Inhalte mit dem Gesicht ----------
function posterTex(kind) { return canvasTex(512, 720, (c, w, h) => { const bg = ["#d81e3a", "#ffe14a", "#1d1f24", "#ff5fa2"][kind]; c.fillStyle = bg; c.fillRect(0, 0, w, h); c.drawImage(PORTRAIT, 36, 120, 440, 440);
  c.strokeStyle = "#fff"; c.lineWidth = 10; c.strokeRect(36, 120, 440, 440); c.textAlign = "center"; c.fillStyle = kind === 1 ? "#1d1f24" : "#fff";
  c.font = 'bold 74px "Lilita One"'; c.fillText(["LETZTER MANN", "HEIRATE MICH!", "GESUCHT", "SINGLE?! 💍"][kind], w / 2, 92); c.font = 'bold 50px "Lilita One"'; c.fillText(["DER WELT GEFUNDEN!", "Bitte meld dich 💌", "Belohnung: ❤️❤️❤️", "Ruf an: 0800-MANN"][kind], w / 2, 640); }); }
const POSTERS = []; { const r = mulberry32(55); for (let k = 0; k < 18; k++) { const x = 40 + k * 2.1 + r() * 0.4; const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.83), new THREE.MeshStandardMaterial({ map: posterTex(k % 4), roughness: 0.6 })); p.position.set(x, 2.35 + (k % 3 === 1 ? 0.25 : 0), 10.44); p.rotation.set(0, Math.PI, (r() - 0.5) * 0.08); CITY.add(p); POSTERS.push(p); }
  for (let k = 0; k < 10; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.83), new THREE.MeshStandardMaterial({ map: posterTex((k + 1) % 4), roughness: 0.6 })); p.position.set(120 + k * 2.2, 2.4, -10.44); p.rotation.z = (r() - 0.5) * 0.08; CITY.add(p); POSTERS.push(p); } }
const NEWS = canvasTex(1024, 576, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0b1c3d"); g.addColorStop(1, "#14306b"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.drawImage(PORTRAIT, 40, 70, 400, 400); c.strokeStyle = "#ffd23a"; c.lineWidth = 8; c.strokeRect(40, 70, 400, 400);
  c.fillStyle = "#d81e3a"; c.fillRect(470, 80, 520, 90); c.fillStyle = "#fff"; c.font = 'bold 72px "Lilita One"'; c.textBaseline = "middle"; c.fillText("EILMELDUNG", 495, 128);
  c.font = 'bold 66px "Lilita One"'; c.fillStyle = "#fff"; c.fillText("LETZTER MANN", 475, 245); c.fillText("DER WELT", 475, 320); c.fillStyle = "#ffd23a"; c.fillText("GEFUNDEN!", 475, 395);
  c.fillStyle = "#d81e3a"; c.fillRect(0, 490, w, 86); c.fillStyle = "#fff"; c.font = 'bold 44px "Lilita One"'; c.fillText("LIVE  •  +++ ER IST SINGLE +++ ALLE SENDER BERICHTEN +++", 24, 535);
  c.fillStyle = "#fff"; c.beginPath(); c.arc(w - 60, 40, 14, 0, 7); c.fill(); c.font = 'bold 34px "Lilita One"'; c.fillText("LIVE", w - 150, 42); });
NEWS.wrapS = THREE.RepeatWrapping;
BUSAD.material.map = posterTex(1); BUSAD.material.emissiveMap = BUSAD.material.map; BUSAD.material.needsUpdate = true;
function screensOn(t, t0) { SCREENS.forEach((s, k) => { const u = t - t0 - k * 0.12; if (u < 0) { s.m.map = null; s.m.color.set("#0c0d10"); s.m.needsUpdate = true; return; }
    const fl = u < 0.45 ? (Math.sin(u * 90) > 0 ? 1 : 0.15) : 1; if (!s.m.map) { s.m.map = NEWS; s.m.needsUpdate = true; } s.m.color.setScalar(1.15 * fl); }); }
