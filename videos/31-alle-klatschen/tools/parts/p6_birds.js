// ===== Video 31: Tauben (instanziert) + Schallringe =====
const NPG = 300, PGS = 1.35;
const pgGeo = (g, sx, sy, sz) => { g.scale(sx, sy, sz); return g; };
const PGM = { body: instM(pgGeo(new THREE.SphereGeometry(0.16, 12, 9), 1, 0.85, 1.55), NPG, "#8d93a0"), neck: instM(new THREE.SphereGeometry(0.1, 10, 8), NPG, "#5f8a7a"), head: instM(new THREE.SphereGeometry(0.085, 10, 8), NPG, "#646d7d"),
  beak: instM(new THREE.ConeGeometry(0.024, 0.07, 6), NPG, "#e0a040"), wingL: instM(new THREE.BoxGeometry(0.36, 0.025, 0.18), NPG, "#a5abb7"), wingR: instM(new THREE.BoxGeometry(0.36, 0.025, 0.18), NPG, "#a5abb7"), tail: instM(new THREE.BoxGeometry(0.14, 0.02, 0.17), NPG, "#5a606c"),
  eyes: instM(new THREE.BoxGeometry(0.13, 0.03, 0.03), NPG, "#ff8a3a") };
const OC = [-14, -18];
const PGP = []; for (let k = 0; PGP.length < NPG && k < 6000; k++) { const x = 21.8 + rnd(k, 1501) * 3.6, z = -34 + rnd(k, 1502) * 50; if (PGP.some((q) => Math.hypot(q.x - x, q.z - z) < 0.42)) continue;
  PGP.push({ x, z, yaw: rnd(k, 1503) * 6.283, to: 0.25 + rnd(k, 1504) * 0.6, oa: rnd(k, 1505) * 6.283, orr: 12 + rnd(k, 1506) * 20, oh: 9 + rnd(k, 1507) * 16, ow: (0.35 + rnd(k, 1508) * 0.25) * (rnd(k, 1509) < 0.85 ? 1 : -1), ph: rnd(k, 1510) * 6.283, out: Math.PI * (0.25 + rnd(k, 1511) * 0.5) }); }
const _pq = new THREE.Quaternion(), _pe = new THREE.Euler(), _pv = V3(), _pw = V3();
function pgPos(p, t, out) { const TO = T.tauben + p.to, u = t - TO; if (u <= 0) return out.set(p.x, 0, p.z);
  const dir = [Math.sin(p.out), Math.cos(p.out)], cl = [p.x + dir[0] * u * 4, Math.min(u, 2.2) * 5.5 + u * 0.8, p.z + dir[1] * u * 4];
  const a = p.oa + p.ow * u, ob = [OC[0] + Math.sin(a) * p.orr, p.oh + Math.sin(t * 0.9 + p.ph) * 1.5, OC[1] + Math.cos(a) * p.orr], k = eio(ramp(u, 0.9, 4.0));
  return out.set(lerp(cl[0], ob[0], k), lerp(cl[1], ob[1], k), lerp(cl[2], ob[2], k)); }
function pgSet(i, p, t, cam) { const pos = pgPos(p, t, _pv), fly = t > T.tauben + p.to;
  if (cam && Math.hypot(pos.x - cam.x, pos.y - cam.y, pos.z - cam.z) < 0.9) { for (const k in PGM) PGM[k].setMatrixAt(i, ZERO); return; }
  let yaw = p.yaw, pit = 0; if (fly) { const n = pgPos(p, t + 0.05, _pw); yaw = Math.atan2(n.x - pos.x, n.z - pos.z); pit = -Math.atan2(n.y - pos.y, Math.hypot(n.x - pos.x, n.z - pos.z)) * 0.6; } else { yaw += 0.4 * Math.sin(t * 0.7 + p.ph); }
  const base = new THREE.Matrix4(); _pe.set(pit, yaw, 0, "YXZ"); base.compose(_T.set(pos.x, pos.y + 0.15 * PGS, pos.z), _pq.setFromEuler(_pe), _S.setScalar(PGS)); const bm = base.clone();
  const peck = fly ? 0 : Math.max(0, Math.sin(t * 5 + p.ph * 3)) ** 6 * 0.7, f = fly ? Math.sin(t * 26 + p.ph) * 0.95 + 0.15 : 0;
  PGM.body.setMatrixAt(i, partM(bm, 0, 0, 0, 0, 0, 0, 0, 0, 0)); PGM.neck.setMatrixAt(i, partM(bm, 0, 0.08, 0.14, 0, 0, 0, 0, 0, 0));
  PGM.head.setMatrixAt(i, partM(bm, 0, 0.13, 0.17, peck, 0, 0, 0, 0.04, 0.04)); PGM.eyes.setMatrixAt(i, partM(bm, 0, 0.13, 0.17, peck, 0, 0, 0, 0.065, 0.06)); PGM.beak.setMatrixAt(i, partM(bm, 0, 0.13, 0.17, peck + Math.PI / 2, 0, 0, 0, 0.03, 0.12));
  PGM.tail.setMatrixAt(i, partM(bm, 0, 0.02, -0.22, -0.25, 0, 0, 0, 0, -0.06));
  if (fly) { PGM.wingL.setMatrixAt(i, partM(bm, -0.05, 0.06, 0, 0, 0, -f, -0.18, 0, 0)); PGM.wingR.setMatrixAt(i, partM(bm, 0.05, 0.06, 0, 0, 0, f, 0.18, 0, 0)); }
  else { PGM.wingL.setMatrixAt(i, partM(bm, -0.1, 0.05, 0.02, 0, 1.45, 0.25, -0.14, 0, 0)); PGM.wingR.setMatrixAt(i, partM(bm, 0.1, 0.05, 0.02, 0, -1.45, -0.25, 0.14, 0, 0)); } }
function updatePigeons(t, vis) { for (const k in PGM) PGM[k].visible = vis; if (!vis) return; const c = CAM.position; PGP.forEach((p, i) => pgSet(i, p, t, c)); for (const k in PGM) PGM[k].instanceMatrix.needsUpdate = true; }
// Schallringe
const RINGS = []; for (let k = 0; k < 60; k++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 128), new THREE.MeshBasicMaterial({ color: "#d8f2ff", transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.NormalBlending })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 4; m.frustumCulled = false; SC.add(m); RINGS.push(m); }
let RI = 0; const ringsReset = () => { RI = 0; RINGS.forEach((r) => (r.visible = false)); };
function ring3(x, y, z, R, op, col = "#d8f2ff") { if (RI >= RINGS.length || R <= 0.05 || op <= 0.01) return; const m = RINGS[RI++]; m.visible = true; m.position.set(x, y, z); m.scale.setScalar(R); m.material.opacity = clamp(op); m.material.color.set(col); }
// wiederholte Wellen: Quelle (x,z), Start t0, Geschwindigkeit v, Periode per, max. Radius
function waves(t, x, y, z, t0, v, per, Rmax, op = 0.7, col) { if (t < t0) return; const d = t - t0; for (let n = 0; n * per <= d; n++) { const R = (d - n * per) * v; if (R > Rmax) continue; ring3(x, y, z, R, op * (1 - R / Rmax), col); } }
