// ---------- Besetzung: Held, Frauen, Menschenmenge, Porträt ----------
// Welt-Rotations-Helfer für Knochen
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
function boneDir(b) { const c = b.children.find((o) => o.isBone); b.getWorldPosition(_v); (c ? c.getWorldPosition(_v2) : _v2.copy(_v).add(V(0, 0.1, 0).applyQuaternion(b.getWorldQuaternion(_q)))); return _v2.sub(_v).normalize().clone(); }
function aimBone(b, dir, k = 1) { const from = boneDir(b), to = dir.clone().normalize(); const d = new THREE.Quaternion().setFromUnitVectors(from, to); if (k < 1) d.slerp(new THREE.Quaternion(), 1 - k);
  const w = b.getWorldQuaternion(_q).premultiply(d); const pw = b.parent.getWorldQuaternion(_q2).invert(); b.quaternion.copy(pw.multiply(w)); b.updateMatrixWorld(true); }
function rotWorld(b, axis, ang) { const d = new THREE.Quaternion().setFromAxisAngle(axis, ang); const w = b.getWorldQuaternion(_q).premultiply(d); const pw = b.parent.getWorldQuaternion(_q2).invert(); b.quaternion.copy(pw.multiply(w)); b.updateMatrixWorld(true); }
const yawDir = (yaw, x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), yaw); // lokale Richtung (x rechts? z vorn) → Welt
// Anhängen im Figuren-Rahmen (Welt-Achsen in Ruhepose): pos relativ zum Knochen in Metern, y oben, z vorn
function attach(bone, obj, pos, rot) { bone.updateMatrixWorld(true); const s = bone.getWorldScale(new THREE.Vector3()).x; const g = new THREE.Group(); g.scale.setScalar(1 / s);
  g.quaternion.copy(bone.getWorldQuaternion(new THREE.Quaternion()).invert()); g.add(obj); obj.position.copy(pos); if (rot) obj.rotation.copy(rot); bone.add(g); return g; }
const wpos = (o) => o.getWorldPosition(new THREE.Vector3());
function rbByName(a, n) { let r = null; a.root.traverse((o) => { if (o.name === n) r = o; }); return r; }
// Handy in die rechte Hand: Rückseite auf der Handfläche, Bildschirm zeigt in Richtung Handflächen-Normale
function attachPhone(a, ph, side = "Right") { a.root.updateMatrixWorld(true); const h = a.bones[side + "Hand"]; const hp = wpos(h), mid = wpos(a.bones[side + "HandMiddle1"]), ix = wpos(a.bones[side + "HandIndex1"]), pk = wpos(a.bones[side + "HandPinky1"]);
  const dir = mid.clone().sub(hp).normalize(); let nrm = ix.clone().sub(pk).cross(dir).normalize(); if (side === "Left") nrm.negate(); nrm.multiplyScalar(PHONE_FLIP);
  const x = dir.clone().cross(nrm).normalize(); const m = new THREE.Matrix4().makeBasis(x, dir, nrm); const rq = new THREE.Quaternion().setFromRotationMatrix(m);
  const off = dir.clone().multiplyScalar(0.11).add(nrm.clone().multiplyScalar(0.14)); const g = attach(h, ph, off); ph.quaternion.copy(rq); return g; }
const PHONE_FLIP = 1;
// ---------- Held (Klötzchen: blauer Hoodie mit Blitz, Jeans, Sneaker) ----------
const HERO = actor(G_HERO, CL_H); CITY.add(HERO.g); HERO.root.updateMatrixWorld(true);
// Verkleidung als Klötzchen (Einheiten des Kopfes: Würfel 0.86, Mitte = 0)
const HC = HERO.root.getObjectByName("headC");
const SHADES = new THREE.Group(); { const dm = M("#050507", { roughness: 0.08, metalness: 0.7 }); const l = box(0.8, 0.17, 0.05, dm, 0.02); l.position.set(0, 0.07, 0.47); SHADES.add(l); for (const s of [-1, 1]) { const arm = box(0.05, 0.05, 0.5, M("#050507"), 0.01); arm.position.set(s * 0.43, 0.09, 0.22); SHADES.add(arm); } }
const BEARD = new THREE.Group(); { const hm = M("#3a2214", { roughness: 0.9 }); const b1 = box(0.8, 0.32, 0.12, hm, 0.05); b1.position.set(0, -0.27, 0.45); BEARD.add(b1); const m1 = box(0.44, 0.09, 0.06, hm, 0.02); m1.position.set(0, -0.12, 0.47); BEARD.add(m1); for (const s of [-1, 1]) { const sb = box(0.08, 0.4, 0.4, hm, 0.02); sb.position.set(s * 0.44, -0.12, 0.2); BEARD.add(sb); } }
const HAT = new THREE.Group(); { const cm = M("#c8282e", { roughness: 0.75 }); const c1 = box(0.96, 0.26, 0.96, cm, 0.06); c1.position.set(0, 0.54, 0); HAT.add(c1); const c2 = box(0.72, 0.06, 0.42, cm, 0.02); c2.position.set(0, 0.44, 0.6); HAT.add(c2); const c3 = box(0.98, 0.06, 0.98, M("#f4f2ee"), 0.02); c3.position.set(0, 0.42, 0); HAT.add(c3); }
HC.add(SHADES, BEARD, HAT);
const PHONE = new THREE.Group(); { const b = box(0.075, 0.155, 0.009, M("#111216", { metalness: 0.6, roughness: 0.3 }), 0.008); PHONE.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.145), new THREE.MeshBasicMaterial({ color: new THREE.Color("#9fd0ff").multiplyScalar(1.3), toneMapped: false })); s.position.z = 0.0055; PHONE.add(s); PHONE.userData.screen = s; }
PHONE.scale.setScalar(1.9);
attachPhone(HERO, PHONE);
const QUIFF = HERO.root.getObjectByName("quiffTop");
function heroLook(disguise, phone) { if (QUIFF) QUIFF.visible = !disguise; HAT.visible = !!disguise; BEARD.visible = !!disguise; SHADES.visible = !!disguise; PHONE.visible = !!phone; }
heroLook(false, false);
const headPos = (a) => { const l = rbByName(a, "Bip01_LEye"), r = rbByName(a, "Bip01_REye"); return l && r ? wpos(l).add(wpos(r)).multiplyScalar(0.5).add(V(0, -0.02, 0)) : a.bones.Head.getWorldPosition(new THREE.Vector3()).add(V(0, 0.08, 0)); };
// ---------- Frauen: 13 verschiedene Klötzchen-Frauen (eigene Frisuren, Outfits, Accessoires, Körperformen) ----------
const NWM = G_WOMEN.length; const WORDER = [0, 4, 11, 2, 7, 9, 1, 12, 5, 8, 3, 10, 6];
function woman(k, m = WORDER[k % NWM]) { const a = actor(G_WOMEN[m], CL_WS[m], 0.95 + hash(k, 3) * 0.08); CITY.add(a.g); a.k = k; a.m = m; return a; }
const WOMEN = Array.from({ length: 34 }, (_, k) => woman(k));
const WPHONES = WOMEN.map((w, k) => { const p = PHONE.clone(); p.scale.setScalar(1.9); p.visible = k % 3 === 0; attachPhone(w, p); return p; });
// ---------- Porträt + Sprite-Atlas (in den Haupt-Canvas gerendert, dann kopiert) ----------
function snapCanvas(scene, cam, w, h, bg) { renderer.setRenderTarget(null); renderer.setScissorTest(true); renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); const ob = scene.background; scene.background = bg ? new THREE.Color(bg) : ob;
  renderer.render(scene, cam); scene.background = ob; renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(renderer.domElement, 0, renderer.domElement.height - h, w, h, 0, 0, w, h); return c; }
const STUDIO = new THREE.Scene(); STUDIO.environment = ENV; STUDIO.environmentIntensity = 0.6; { const k = new THREE.DirectionalLight("#fff0e0", 2.4); k.position.set(1.5, 2.5, 3); STUDIO.add(k); const f = new THREE.DirectionalLight("#a8c8ff", 1.0); f.position.set(-2, 1, 1); STUDIO.add(f); STUDIO.add(new THREE.HemisphereLight("#fff", "#555", 0.5)); }
let PORTRAIT;
{ const h = actor(G_HERO, CL_H); STUDIO.add(h.g); h.pose("idle", 0.4); h.face(0.15, 0.85); h.root.updateMatrixWorld(true);
  const hp = headPos(h); const cam = new THREE.PerspectiveCamera(24, 1, 0.05, 50); cam.position.set(hp.x + 0.1, hp.y + 0.02, hp.z + 1.45); cam.lookAt(hp.x, hp.y - 0.02, hp.z);
  PORTRAIT = snapCanvas(STUDIO, cam, 512, 512, "#3b6fb6"); STUDIO.remove(h.g); }
const ATLAS = document.createElement("canvas"); const AC = 128, AR = 256, NF = 8, NV = 3, NVAR = 8; ATLAS.width = AC * NF; ATLAS.height = AR * NV * NVAR;
{ const ac = ATLAS.getContext("2d"); const cam = new THREE.OrthographicCamera(-0.6, 0.6, 2.2, -0.2, 0.1, 30);
  for (let vr = 0; vr < NVAR; vr++) { const w = woman(0, [1, 2, 3, 5, 6, 8, 10, 11][vr]); CITY.remove(w.g); STUDIO.add(w.g);
    for (let v = 0; v < NV; v++) { const ang = [0, Math.PI / 2, Math.PI][v]; cam.position.set(Math.sin(ang) * 6, 0, Math.cos(ang) * 6); cam.lookAt(0, 0, 0);
      for (let f = 0; f < NF; f++) { w.pose("run", (f / NF) * w.acts.run.getClip().duration); const c = snapCanvas(STUDIO, cam, AC * 2, AR * 2, "#ff00ff"); const cx = c.getContext("2d"); const id = cx.getImageData(0, 0, c.width, c.height), d = id.data;
        for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; const key = Math.min(r, b) - g; if (key > 90) d[i + 3] = 0; else if (key > 40) { d[i + 3] = 255 * (1 - (key - 40) / 50); d[i] = Math.min(r, g + 40); d[i + 2] = Math.min(b, g + 40); } }
        cx.putImageData(id, 0, 0); ac.drawImage(c, f * AC, (vr * NV + v) * AR, AC, AR); } } STUDIO.remove(w.g); } }
const ATLAST = new THREE.CanvasTexture(ATLAS); ATLAST.colorSpace = THREE.SRGBColorSpace; ATLAST.repeat.set(1 / NF, 1 / (NV * NVAR));
const CROWD = []; { const r = mulberry32(909); for (let i = 0; i < 300; i++) { const m = new THREE.SpriteMaterial({ map: ATLAST.clone(), transparent: true, alphaTest: 0.3, fog: true }); m.map.repeat.set(1 / NF, 1 / (NV * NVAR)); const s = new THREE.Sprite(m); s.center.set(0.5, 0.2 / 2.4); const sc = 0.96 + r() * 0.1; s.scale.set(1.2 * sc, 2.4 * sc, 1); s.userData = { lane: -5.6 + r() * 11.2 + (r() < 0.25 ? (r() < 0.5 ? 4.5 : -4.5) : 0), lag: 14 + r() * 60, ph: r() * 8, vr: Math.floor(r() * NVAR), sp: 0.9 + r() * 0.2 }; s.visible = false; CITY.add(s); CROWD.push(s); } }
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
// ---------- Tag 3: zwei falsche „Männer“ (Perücke + Mütze + angeklebter Bart) ----------
const FAKE = G_FAKE.map((g, i) => { const a = actor(g, CL_FS[i]); CITY.add(a.g); a.g.visible = false; const hc = a.root.getObjectByName("headC");
  const hm = M(["#3a2214", "#2a1c12"][i], { roughness: 0.9 }); const top = new THREE.Group(), bd = new THREE.Group();
  const wig1 = box(0.92, 0.22, 0.92, hm, 0.04); wig1.position.set(0, 0.48, -0.01); top.add(wig1); const wig2 = box(0.92, 0.5, 0.2, hm, 0.04); wig2.position.set(0, 0.22, -0.37); top.add(wig2);
  if (i === 0) { const cm = M("#1d1f24", { roughness: 0.7 }); const c1 = box(0.96, 0.26, 0.96, cm, 0.06); c1.position.set(0, 0.56, 0); top.add(c1); const c2 = box(0.72, 0.06, 0.42, cm, 0.02); c2.position.set(0, 0.46, -0.6); top.add(c2); }
  else { const bm = M("#7d8790", { roughness: 0.95 }); const b1 = box(0.98, 0.34, 0.98, bm, 0.08); b1.position.set(0, 0.56, 0); top.add(b1); const b2 = box(1.0, 0.12, 1.0, M("#5d666e"), 0.04); b2.position.set(0, 0.4, 0); top.add(b2); }
  const b1 = box(0.8, 0.34, 0.12, hm, 0.05); b1.position.set(0, -0.27, 0.45); bd.add(b1); const m1 = box(0.46, 0.1, 0.06, hm, 0.02); m1.position.set(0, -0.12, 0.475); bd.add(m1);
  for (const s of [-1, 1]) { const sb = box(0.08, 0.42, 0.4, hm, 0.02); sb.position.set(s * 0.44, -0.12, 0.2); bd.add(sb); }
  hc.add(top, bd); a.dis = { top, bd }; a.hairG = a.root.getObjectByName("hairG"); a.lashes = []; a.root.traverse((o) => { if (o.name === "lash") a.lashes.push(o); });
  a.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return a; });
// u: 0 = verkleidet, 0..1 = Perücke/Bart fliegen weg, ≥1 = echt (lange Haare)
function fakeLook(a, u, k) { const { top, bd } = a.dis; const on = u < 1; top.visible = bd.visible = on; a.hairG.visible = u > 0; a.lashes.forEach((l) => (l.visible = u > 0));
  const s = k ? -1 : 1, e = clamp(u); top.position.set(s * e * 0.6, e * 1.6 - e * e * 0.4, -e * 0.3); top.rotation.set(-e * 1.2, 0, s * e * 2.2);
  bd.position.set(s * e * 0.5, -e * 1.4 - e * e * 1.2, e * 0.6); bd.rotation.set(e * 2.0, 0, -s * e * 1.4); }
