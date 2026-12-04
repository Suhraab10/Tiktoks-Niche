// ---------- Realistische 3D-Menschen (GLTF) mit Welt-Rotations-Retargeting ----------
// Held: Ready-Player-Me-Avatar (Mund-Morphs), Frauen: Mixamo „Michelle“. Bewegungen: Mixamo X-Bot / Soldier.
import { GLTFLoader } from "./lib/addons/GLTFLoader.js";
import * as SkeletonUtils from "./lib/addons/SkeletonUtils.js";
const gltfL = new GLTFLoader(); const loadG = (f) => new Promise((ok, no) => gltfL.load("assets/models/" + f, ok, undefined, no));
const [G_HERO, G_WOMAN, G_SOLDIER, G_XBOT] = await Promise.all(["readyplayer.me.glb", "Michelle.glb", "Soldier.glb", "Xbot.glb"].map(loadG));
const bname = (n) => n.replace(/^mixamorig:?/, "");
function bonesOf(root) { const out = []; root.traverse((o) => { if (o.isBone) out.push(o); }); return out; } // traverse = Eltern vor Kindern
// Pose aus einem Clip zur Zeit t auf ein Objekt anwenden (nur Quaternionen)
function applyClip(root, clip, t, skip = () => false) { const by = {}; for (const b of bonesOf(root)) by[bname(b.name)] = b;
  for (const tr of clip.tracks) { const [node, prop] = tr.name.split("."); if (prop !== "quaternion") continue; const b = by[bname(node)]; if (!b || skip(b)) continue;
    const v = tr.createInterpolant(); const r = v.evaluate(t); b.quaternion.set(r[0], r[1], r[2], r[3]); } root.updateMatrixWorld(true); }
const worldQ = (o) => o.getWorldQuaternion(new THREE.Quaternion());
// Ziel in T-Pose bringen
function tposeHero(root) { applyClip(root, G_WOMAN.animations.find((a) => a.name === "TPose"), 0, (b) => b.name === "Hips"); }
function tposeWoman(root) { applyClip(root, G_WOMAN.animations.find((a) => a.name === "TPose"), 0); }
// Quelle in T-Pose
const SRC = { xbot: { g: G_XBOT, tpose: (r) => r.updateMatrixWorld(true) }, soldier: { g: G_SOLDIER, tpose: (r) => applyClip(r, G_SOLDIER.animations.find((a) => a.name === "TPose"), 0) }, woman: { g: G_WOMAN, tpose: tposeWoman } };
function bake(srcKey, clip, dstScene, dstTpose, fps = 30) {
  const S = SRC[srcKey]; const src = SkeletonUtils.clone(S.g.scene), dst = SkeletonUtils.clone(dstScene);
  S.tpose(src); dstTpose(dst);
  const sB = {}; for (const b of bonesOf(src)) sB[bname(b.name)] = b; const dB = bonesOf(dst);
  const sT = {}, dT = new Map(), dLocalT = new Map(); for (const k in sB) sT[k] = worldQ(sB[k]); for (const b of dB) { dT.set(b, worldQ(b)); dLocalT.set(b, b.quaternion.clone()); }
  const rootParentQ = new Map(); for (const b of dB) if (!b.parent.isBone) rootParentQ.set(b, worldQ(b.parent));
  const n = Math.max(2, Math.round(clip.duration * fps) + 1); const times = new Float32Array(n); const vals = new Map(dB.map((b) => [b, new Float32Array(n * 4)]));
  const mixer = new THREE.AnimationMixer(src); const act = mixer.clipAction(clip); act.play();
  const W = new Map(), inv = new THREE.Quaternion(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const t = Math.min(clip.duration, i / fps); times[i] = t; mixer.setTime(t); src.updateMatrixWorld(true);
    for (const b of dB) { const k = bname(b.name), s = sB[k]; const pw = b.parent.isBone ? W.get(b.parent) : rootParentQ.get(b); let w;
      if (s) { w = worldQ(s).multiply(inv.copy(sT[k]).invert()).multiply(dT.get(b)); } else w = pw.clone().multiply(dLocalT.get(b));
      W.set(b, w); q.copy(pw).invert().multiply(w); vals.get(b).set([q.x, q.y, q.z, q.w], i * 4); } }
  const tracks = dB.map((b) => new THREE.QuaternionKeyframeTrack(b.name + ".quaternion", times, vals.get(b)));
  return new THREE.AnimationClip(clip.name.toLowerCase(), clip.duration, tracks);
}
function bakeAll(dstScene, dstTpose) { const out = {};
  for (const c of G_XBOT.animations) out[c.name.toLowerCase()] = bake("xbot", c, dstScene, dstTpose);
  for (const c of G_SOLDIER.animations) if (c.name !== "TPose") out["s_" + c.name.toLowerCase()] = bake("soldier", c, dstScene, dstTpose);
  out.samba = bake("woman", G_WOMAN.animations.find((a) => a.name === "SambaDance"), dstScene, dstTpose);
  out.tpose = bake("xbot", new THREE.AnimationClip("tpose", 0.1, []), dstScene, dstTpose);
  return out; }
const CL_H = bakeAll(G_HERO.scene, tposeHero), CL_W = bakeAll(G_WOMAN.scene, tposeWoman);
// Akteur: deterministisch – pose(a, zeitA, b, zeitB, mix)
function actor(src, clips, scale = 1) {
  const root = SkeletonUtils.clone(src.scene); root.scale.setScalar(scale); root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  const holder = new THREE.Group(); holder.add(root); const mixer = new THREE.AnimationMixer(root); const acts = {};
  for (const k in clips) { const a = mixer.clipAction(clips[k]); a.play(); a.setEffectiveWeight(0); acts[k] = a; }
  const bones = {}; root.traverse((o) => { if (o.isBone) bones[bname(o.name)] = o; });
  const morph = []; root.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) morph.push(o); });
  return { g: holder, root, mixer, acts, bones, morph,
    pose(a, ta, b, tb, m = 0) { for (const k in acts) acts[k].setEffectiveWeight(0); const A = acts[a]; A.setEffectiveWeight(1 - m); A.time = ta % A.getClip().duration; if (b && m > 0) { const B = acts[b]; B.setEffectiveWeight(m); B.time = tb % B.getClip().duration; } mixer.update(0); root.updateMatrixWorld(true); },
    face(open = 0, smile = 0) { for (const o of morph) { const d = o.morphTargetDictionary; if (d.mouthOpen !== undefined) o.morphTargetInfluences[d.mouthOpen] = open; if (d.mouthSmile !== undefined) o.morphTargetInfluences[d.mouthSmile] = smile; } } };
}
