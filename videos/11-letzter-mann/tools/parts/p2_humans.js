// ---------- Realistische 3D-Menschen mit Welt-Rotations-Retargeting ----------
// Held + Frauen: Microsoft Rocketbox (MIT-Lizenz, FBX, 3ds-Max-Biped-Skelett). Bewegungen: Mixamo X-Bot (GLTF).
import { GLTFLoader } from "./lib/addons/GLTFLoader.js";
import { FBXLoader } from "./lib/addons/FBXLoader.js";
import * as SkeletonUtils from "./lib/addons/SkeletonUtils.js";
const gltfL = new GLTFLoader(); const loadG = (f) => new Promise((ok, no) => gltfL.load("assets/models/" + f, ok, undefined, no));
// Texturen der FBX ignorieren (eigene Materialien unten)
const FBXM = new THREE.LoadingManager(); FBXM.setURLModifier((u) => (/\.fbx$/i.test(u) ? u : "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="));
const fbxL = new FBXLoader(FBXM); const TL = new THREE.TextureLoader();
const tex = (u, srgb = true) => new Promise((ok) => TL.load(u, (t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, () => ok(null)));
async function loadRB(name, facial = false) {
  const dir = "assets/models/rb/" + name + "/"; const g = await new Promise((ok, no) => fbxL.load(dir + name + (facial ? "_facial" : "") + ".fbx", ok, undefined, no));
  g.scale.setScalar(0.01); const strip = []; g.traverse((o) => { if (o.isLight || o.isCamera) strip.push(o); }); strip.forEach((o) => o.parent.remove(o)); const mats = new Map();
  for (const m of (() => { const a = []; g.traverse((o) => { if (o.isMesh) a.push(...(Array.isArray(o.material) ? o.material : [o.material])); }); return a; })()) mats.set(m.name, null);
  for (const mn of mats.keys()) { const op = /opacity/.test(mn);
    const [map, nrm] = await Promise.all([tex(dir + mn + "_color." + (op ? "png" : "jpg")), op ? null : tex(dir + mn + "_normal.jpg", false)]);
    const m = new THREE.MeshStandardMaterial({ name: mn, map, normalMap: nrm, roughness: /head/.test(mn) ? 0.62 : 0.8, metalness: 0 });
    if (nrm) m.normalScale.set(0.7, 0.7); if (op) { m.alphaTest = 0.4; m.side = THREE.DoubleSide; m.roughness = 0.7; }
    mats.set(mn, m); }
  g.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => mats.get(m.name)) : mats.get(o.material.name); });
  return { scene: g, animations: [] };
}
const WNAMES = ["Female_Adult_01", "Female_Adult_03", "Female_Adult_04", "Female_Adult_05", "Female_Adult_07", "Female_Adult_08", "Female_Adult_09", "Female_Adult_12", "Female_Adult_13", "Female_Adult_15", "Female_Adult_17", "Female_Party_01", "Female_Party_02"];
const [G_XBOT, G_HERO, ...G_WOMEN] = await Promise.all([loadG("Xbot.glb"), loadRB("Male_Adult_17", true), ...WNAMES.map((n, k) => loadRB(n, k === 0))]);
// Biped → Mixamo-Namen
const RBMAP = { Bip01_Pelvis: "Hips", Bip01_Spine: "Spine", Bip01_Spine1: "Spine1", Bip01_Spine2: "Spine2", Bip01_Neck: "Neck", Bip01_Head: "Head" };
for (const [s, S] of [["L", "Left"], ["R", "Right"]]) { Object.assign(RBMAP, { [`Bip01_${s}_Clavicle`]: S + "Shoulder", [`Bip01_${s}_UpperArm`]: S + "Arm", [`Bip01_${s}_Forearm`]: S + "ForeArm", [`Bip01_${s}_Hand`]: S + "Hand",
  [`Bip01_${s}_Thigh`]: S + "UpLeg", [`Bip01_${s}_Calf`]: S + "Leg", [`Bip01_${s}_Foot`]: S + "Foot", [`Bip01_${s}_Toe0`]: S + "ToeBase" });
  ["Thumb", "Index", "Middle", "Ring", "Pinky"].forEach((f, i) => { for (let j = 0; j < 3; j++) RBMAP[`Bip01_${s}_Finger${i}${j ? j : ""}`] = S + "Hand" + f + (j + 1); }); }
const bname = (n) => RBMAP[n] || n.replace(/^mixamorig:?/, "");
function bonesOf(root) { const out = []; root.traverse((o) => { if (o.isBone) out.push(o); }); return out; } // traverse = Eltern vor Kindern
const worldQ = (o) => o.getWorldQuaternion(new THREE.Quaternion());
// Rocketbox-A-Pose → T-Pose (Arme waagerecht, Beine senkrecht), wie X-Bot
function tposeRB(root) { root.updateMatrixWorld(true); const by = {}; for (const b of bonesOf(root)) by[bname(b.name)] = b;
  const aim = (b, c, dir) => { const p = b.getWorldPosition(new THREE.Vector3()), q = by[c].getWorldPosition(new THREE.Vector3()); const d = new THREE.Quaternion().setFromUnitVectors(q.sub(p).normalize(), dir);
    const w = worldQ(b).premultiply(d); b.quaternion.copy(worldQ(b.parent).invert().multiply(w)); b.updateMatrixWorld(true); };
  for (const [S, x] of [["Left", 1], ["Right", -1]]) { const X = new THREE.Vector3(x, 0, 0), D = new THREE.Vector3(0, -1, 0);
    aim(by[S + "Arm"], S + "ForeArm", X); aim(by[S + "ForeArm"], S + "Hand", X); aim(by[S + "Hand"], S + "HandMiddle1", X);
    aim(by[S + "UpLeg"], S + "Leg", D); aim(by[S + "Leg"], S + "Foot", D); } }
function bake(src, clip, dstScene, fps = 30) {
  const sr = SkeletonUtils.clone(src.scene), dst = SkeletonUtils.clone(dstScene); sr.updateMatrixWorld(true); tposeRB(dst);
  const sB = {}; for (const b of bonesOf(sr)) sB[bname(b.name)] = b; const dB = bonesOf(dst);
  const sT = {}, dT = new Map(), dLocalT = new Map(); for (const k in sB) sT[k] = worldQ(sB[k]); for (const b of dB) { dT.set(b, worldQ(b)); dLocalT.set(b, b.quaternion.clone()); }
  const rootParentQ = new Map(); for (const b of dB) if (!b.parent.isBone) rootParentQ.set(b, worldQ(b.parent));
  const n = Math.max(2, Math.round(clip.duration * fps) + 1); const times = new Float32Array(n); const vals = new Map(dB.map((b) => [b, new Float32Array(n * 4)]));
  const mixer = new THREE.AnimationMixer(sr); const act = mixer.clipAction(clip); act.play();
  const W = new Map(), inv = new THREE.Quaternion(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const t = Math.min(clip.duration, i / fps); times[i] = t; mixer.setTime(t); sr.updateMatrixWorld(true);
    for (const b of dB) { const k = bname(b.name), s = sB[k]; const pw = b.parent.isBone ? W.get(b.parent) : rootParentQ.get(b); let w;
      if (s) { w = worldQ(s).multiply(inv.copy(sT[k]).invert()).multiply(dT.get(b)); } else w = pw.clone().multiply(dLocalT.get(b));
      W.set(b, w); q.copy(pw).invert().multiply(w); vals.get(b).set([q.x, q.y, q.z, q.w], i * 4); } }
  const tracks = dB.map((b) => new THREE.QuaternionKeyframeTrack(b.name + ".quaternion", times, vals.get(b)));
  return new THREE.AnimationClip(clip.name.toLowerCase(), clip.duration, tracks);
}
const CLIPS_USED = ["run", "walk", "idle", "headshake", "sad_pose", "agree"];
function bakeAll(dstScene) { const out = {}; for (const c of G_XBOT.animations) if (CLIPS_USED.includes(c.name.toLowerCase())) out[c.name.toLowerCase()] = bake(G_XBOT, c, dstScene); return out; }
const CL_H = bakeAll(G_HERO.scene); const CL_WS = G_WOMEN.map((g) => bakeAll(g.scene)); const CL_W = CL_WS[0];
// Akteur: deterministisch – pose(a, zeitA, b, zeitB, mix)
function actor(src, clips, scale = 1) {
  const root = SkeletonUtils.clone(src.scene); root.scale.multiplyScalar(scale); root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  const holder = new THREE.Group(); holder.add(root); const mixer = new THREE.AnimationMixer(root); const acts = {};
  for (const k in clips) { const a = mixer.clipAction(clips[k]); a.play(); a.setEffectiveWeight(0); acts[k] = a; }
  const bones = {}; root.traverse((o) => { if (o.isBone) bones[bname(o.name)] = o; });
  const morph = []; root.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) morph.push(o); });
  const mk = (o, re) => Object.keys(o.morphTargetDictionary).filter((k) => re.test(k)).map((k) => o.morphTargetDictionary[k]);
  return { g: holder, root, mixer, acts, bones, morph,
    pose(a, ta, b, tb, m = 0) { for (const k in acts) acts[k].setEffectiveWeight(0); const A = acts[a]; A.setEffectiveWeight(1 - m); A.time = ta % A.getClip().duration; if (b && m > 0) { const B = acts[b]; B.setEffectiveWeight(m); B.time = tb % B.getClip().duration; } mixer.update(0); root.updateMatrixWorld(true); },
    face(open = 0, smile = 0, blink = 0) { for (const o of morph) { const I = o.morphTargetInfluences;
      for (const i of mk(o, /JawOpen$/)) I[i] = open * 0.55; for (const i of mk(o, /AA_VI_10_aa$/)) I[i] = open * 0.6;
      for (const i of mk(o, /MouthSmile(Left|Right)$/)) I[i] = smile * 0.75; for (const i of mk(o, /EyeBlink(Left|Right)$/)) I[i] = blink; } } };
}
