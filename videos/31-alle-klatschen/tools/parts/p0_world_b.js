// ==================== Video 30: Alle springen – Sterne, Menge, Globus, Erdbebenstation ====================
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
// Halo-Textur (Leuchtpunkte)
const HALOT = ctex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.35, "rgba(255,255,255,0.3)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
// ==================== Riesige Menschenmenge (instanziert, runde Figuren) ====================
const MN = 1700;
const MSP = []; { const free = (x, z) => Math.hypot(x - FTC[0], z - FTC[1]) > 12 && Math.hypot(x - CLK[0], z - CLK[1]) > 3.6 && Math.hypot(x - 6.4, z - 10.5) > 3.2 && Math.hypot(x - 3.5, z + 10.5) > 2 + 0 && !(x > 0 && x < 7 && z > -16 && z < -5) && [[-10, 0], [-22, -8], [-30, 22], [-4, 30], [16, -30], [-26, -24], [8, 40], [-38, 4], [-14, -40]].every(([a, b]) => Math.hypot(x - a, z - b) > 1.4);
  let k = 0; for (let gz = -56; gz < 38 && MSP.length < MN; gz += 1.55) for (let gx = -42; gx < 21 && MSP.length < MN; gx += 1.5) { k++; const x = gx + (rnd(k, 901) - 0.5) * 0.9, z = gz + (rnd(k, 902) - 0.5) * 0.9; if (!free(x, z)) continue; const d = Math.hypot(x + 8, z + 4); if (rnd(k, 903) > 1.25 - d / 70) continue; MSP.push({ x, z, k: MSP.length, yaw: (rnd(k, 904) - 0.5) * 1.2, jt: (rnd(k, 905) - 0.5) * 0.12, hj: 0.42 + rnd(k, 906) * 0.2, sc: 0.92 + rnd(k, 907) * 0.14, app: rnd(k, 908), ex: (rnd(k, 909) - 0.5) * 2, road: 0 }); } }
const MQ = MSP.length;
const MSKIN = ["#f1c7a0", "#e3b08a", "#c68a5e", "#8d5a3a", "#5e3a24", "#f6d2b4"], MHAIR = ["#2a1a10", "#5a3a22", "#d8b060", "#1d1d24", "#a9a9a9", "#8a3a1a"], MPANTS = ["#24242c", "#2a3a5a", "#3a3a40", "#4a3a2a", "#1d1d24"];
const MTOPS = ["#d94a3a", "#2e7fc2", "#e6b23a", "#2aa36b", "#f4f2ee", "#8a5ab0", "#f08a3a", "#e86a9a", "#1d1d24", "#4ac0c0", "#c0d040", "#ff6a5a"];
const PJ = ["#9fc8ff", "#ffb0d0", "#b8e8c0", "#d8c8ff", "#fff0a0"];
function instM(geo, n, col) { const m = new THREE.InstancedMesh(geo, MATS(col || "#ffffff", { roughness: 0.6 }), n); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); SC.add(m); return m; }
const MG = { torso: instM(new THREE.CapsuleGeometry(0.27, 0.42, 4, 10), MQ), head: instM(new THREE.SphereGeometry(0.235, 14, 10), MQ), hair: instM(new THREE.SphereGeometry(0.245, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), MQ), legL: instM(new THREE.CapsuleGeometry(0.1, 0.42, 3, 8), MQ), legR: instM(new THREE.CapsuleGeometry(0.1, 0.42, 3, 8), MQ), armL: instM(new THREE.CapsuleGeometry(0.075, 0.42, 3, 8), MQ), armR: instM(new THREE.CapsuleGeometry(0.075, 0.42, 3, 8), MQ), eyes: instM(new THREE.BoxGeometry(0.2, 0.05, 0.02), MQ, "#1a1a1e") };
const MPH = instM(new THREE.BoxGeometry(0.08, 0.15, 0.015), MQ); MPH.material = new THREE.MeshBasicMaterial({ color: "#bfe6ff", toneMapped: false });
const MPAL = (pj) => { const c = new THREE.Color(); for (const p of MSP) { const i = p.k; MG.torso.setColorAt(i, c.set(pj ? PJ[i % 5] : MTOPS[(i * 7) % 12])); MG.armL.setColorAt(i, c.set(pj ? PJ[i % 5] : MTOPS[(i * 7) % 12])); MG.armR.setColorAt(i, c.set(pj ? PJ[i % 5] : MTOPS[(i * 7) % 12])); MG.legL.setColorAt(i, c.set(pj ? PJ[(i + 2) % 5] : MPANTS[i % 5])); MG.legR.setColorAt(i, c.set(pj ? PJ[(i + 2) % 5] : MPANTS[i % 5])); MG.head.setColorAt(i, c.set(MSKIN[(i * 5) % 6])); MG.hair.setColorAt(i, c.set(MHAIR[(i * 3) % 6])); }
  for (const k of ["torso", "armL", "armR", "legL", "legR", "head", "hair"]) MG[k].instanceColor.needsUpdate = true; };
MPAL(false); let MPJ = false;
const _M = new THREE.Matrix4(), _P = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _S = V3(1, 1, 1), _T = V3();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
function partM(base, px, py, pz, rx, ry, rz, ox, oy, oz) { _E.set(rx, ry, rz, "XYZ"); _P.compose(_T.set(px, py, pz), _Q.setFromEuler(_E), _S.set(1, 1, 1)); _M.multiplyMatrices(base, _P); _P.makeTranslation(ox, oy, oz); return _M.multiply(_P); }
// pose: {x,y,z,yaw,aL:[rx,rz],aR:[rx,rz],lx,rxBody,phone}
function setMass(i, st) { if (!st) { for (const k in MG) MG[k].setMatrixAt(i, ZERO); MPH.setMatrixAt(i, ZERO); return; }
  const base = new THREE.Matrix4(); _E.set(st.lean || 0, st.yaw, 0, "YXZ"); base.compose(_T.set(st.x, st.y, st.z), _Q.setFromEuler(_E), _S.setScalar(st.sc)); const bm = base.clone();
  MG.torso.setMatrixAt(i, partM(bm, 0, 1.08, 0, 0, 0, 0, 0, 0, 0)); MG.head.setMatrixAt(i, partM(bm, 0, 1.68, 0, st.hx || 0, 0, 0, 0, 0, 0)); MG.hair.setMatrixAt(i, partM(bm, 0, 1.7, -0.01, (st.hx || 0) - 0.25, 0, 0, 0, 0, 0)); MG.eyes.setMatrixAt(i, partM(bm, 0, 1.7, 0, st.hx || 0, 0, 0, 0, 0, 0.225));
  MG.legL.setMatrixAt(i, partM(bm, -0.13, 0.62, 0, st.lL || 0, 0, 0, 0, -0.28, 0)); MG.legR.setMatrixAt(i, partM(bm, 0.13, 0.62, 0, st.lR || 0, 0, 0, 0, -0.28, 0));
  MG.armL.setMatrixAt(i, partM(bm, -0.34, 1.36, 0, st.aL[0], 0, st.aL[1], 0, -0.26, 0)); MG.armR.setMatrixAt(i, partM(bm, 0.34, 1.36, 0, st.aR[0], 0, st.aR[1], 0, -0.26, 0));
  MPH.setMatrixAt(i, st.phone ? partM(bm, 0.34, 1.36, 0, st.aR[0], 0, st.aR[1], 0, -0.56, 0.06) : ZERO); }
function flushMass(vis) { for (const k in MG) { MG[k].visible = vis; MG[k].instanceMatrix.needsUpdate = true; } MPH.visible = vis; MPH.instanceMatrix.needsUpdate = true; }
// ==================== Handy-Bildschirm (Countdown / Chat / kein Netz) ====================
let PHST = "";
function phoneScr(mode, v) { const st = mode + ":" + v; if (PHST === st) return; PHST = st; redraw(PHONET, (c, w, h) => { c.textAlign = "center"; c.textBaseline = "middle";
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#1a2a5a"); g.addColorStop(1, "#5a2a7a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff";
  if (mode === "cd") { c.font = "900 23px Nunito"; c.fillText("👏 WELT-KLATSCHEN", w / 2, h * 0.14); c.fillStyle = "#ffffffb0"; c.font = "900 22px Nunito"; c.fillText("ALLE · GLEICHZEITIG", w / 2, h * 0.21); c.fillStyle = v <= 3 ? "#ffd21a" : "#ffffff"; c.font = "900 150px Nunito"; c.fillText(String(v), w / 2, h * 0.5); c.fillStyle = "#fff"; c.font = "900 30px Nunito"; c.fillText("SEKUNDEN", w / 2, h * 0.68); c.fillStyle = "#2aa36b"; c.beginPath(); c.roundRect(40, h * 0.8, w - 80, 62, 30); c.fill(); c.fillStyle = "#fff"; c.font = "900 30px Nunito"; c.fillText("BEREIT ✔", w / 2, h * 0.8 + 32); }
  else { c.fillStyle = "#101418"; c.fillRect(0, 0, w, h); c.fillStyle = "#1f2a34"; c.fillRect(0, 0, w, 70); c.fillStyle = "#fff"; c.font = "900 26px Nunito"; c.fillText("Mama ❤️", w / 2, 38); c.textAlign = "right"; c.font = "900 18px Nunito"; c.fillStyle = v ? "#ff5a4a" : "#8fe08f"; c.fillText(v ? "✖ KEIN NETZ" : "▂▄▆ LTE", w - 10, 14); c.textAlign = "center";
    c.fillStyle = "#2a6ad3"; c.beginPath(); c.roundRect(46, 150, w - 60, 80, 22); c.fill(); c.fillStyle = "#fff"; c.font = "900 26px Nunito"; c.fillText("Hast du's gespürt?? 😱", w / 2 + 8, 190);
    c.fillStyle = v ? "#ff5a4a" : "#ffffffa0"; c.font = "900 20px Nunito"; c.textAlign = "right"; c.fillText(v ? "❗ Nicht zugestellt" : "wird gesendet …", w - 16, 250); c.textAlign = "center";
    if (v) { c.fillStyle = "#ff5a4a"; c.font = "900 90px Nunito"; c.fillText("📵", w / 2, h * 0.68); c.font = "900 30px Nunito"; c.fillText("KEIN NETZ", w / 2, h * 0.82); } } }); }
// ==================== Globus: Städte-Pins ====================
function cityPin(lat, lon, col) { const g = new THREE.Group(); GLOBE.add(g); const p = llv(lat, lon); g.position.copy(p); g.lookAt(p.clone().multiplyScalar(2)); const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }); const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.0, 12), m); c.rotation.x = -Math.PI / 2; c.position.z = 1.0; g.add(c); const b = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), m); b.position.z = 2.2; g.add(b); return g; }
const NYPIN = cityPin(40.7, -74, "#ffd21a"), SYDPIN = cityPin(-33.9, 151.2, "#6ad0ff");
// Menschen-Punkte auf dem Globus (alle springen)
const GDOTS = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 6, 4), new THREE.MeshBasicMaterial({ color: "#ffe9a0", toneMapped: false }), 900); GDOTS.frustumCulled = false; GLOBE.add(GDOTS); const GDP = [];
{ const C = [[52, 13], [48, 2], [51, 0], [40, -74], [34, -118], [19, -99], [-23, -46], [-34, -58], [35, 139], [31, 121], [39, 116], [28, 77], [19, 73], [23, 90], [-6, 107], [14, 100], [30, 31], [6, 3], [-26, 28], [55, 37], [41, 29], [-33, 151], [37, 127], [24, 46], [-1, 37], [4, -74], [-12, -77], [43, -79], [41, -87], [25, -80]];
  for (let k = 0; k < 900; k++) { const c = C[k % C.length], la = c[0] + (rnd(k, 931) - 0.5) * 9, lo = c[1] + (rnd(k, 932) - 0.5) * 11; GDP.push({ la, lo, ph: rnd(k, 933) }); } }
function gdots(lift) { for (let k = 0; k < GDP.length; k++) { const d = GDP[k], p = llv(d.la, d.lo, GR + 0.15 + lift * (0.6 + 0.4 * d.ph)); _M.makeTranslation(p.x, p.y, p.z); GDOTS.setMatrixAt(k, _M); } GDOTS.instanceMatrix.needsUpdate = true; }
// ==================== Erdbebenstation (weit weg) ====================
const LAB = new THREE.Group(); LAB.position.set(8000, 0, 0); SC.add(LAB); LAB.visible = false;
const SEIST = ctex(1024, 256, () => {});
const SDRUM = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.3, 48, 1, true), new THREE.MeshStandardMaterial({ map: SEIST, roughness: 0.7 }));
const SNEED = new THREE.Group();
const SMON = ctex(512, 320, () => {});
const LABL = new THREE.PointLight("#fff2dc", 0, 18, 1.5); LAB.add(LABL); LABL.position.set(0.5, 3.2, 1.5);
{ const wood = MATS("#8a5a3a", { roughness: 0.6 }), wall = MATS("#d8d2c4"), dark = MATS("#2a2a30", { metalness: 0.5, roughness: 0.35 });
  PLANE(20, 20, MATS("#6a5a4a"), LAB, 0, 0, 0, 0, -Math.PI / 2); BOX(20, 6, 0.2, wall, 0, 3, -2.2, LAB); BOX(0.2, 6, 20, wall, -4, 3, 0, LAB);
  BOX(3.2, 0.08, 1.4, wood, 0, 1.0, -0.6, LAB); for (const [x, z] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 0], [1.5, 0]]) BOX(0.08, 1.0, 0.08, dark, x, 0.5, z - 0.05, LAB);
  // Seismograph: Sockel, Trommel (Papier), Arm mit Nadel
  BOX(1.8, 0.12, 0.8, dark, 0, 1.1, -0.6, LAB); for (const sx of [-0.75, 0.75]) BOX(0.08, 0.5, 0.08, dark, sx, 1.4, -0.75, LAB);
  SDRUM.rotation.z = Math.PI / 2; SDRUM.position.set(0, 1.55, -0.75); LAB.add(SDRUM);
  SNEED.position.set(0.15, 1.62, -0.1); LAB.add(SNEED); BOX(0.05, 0.05, 0.62, MATS("#c0c0c8", { metalness: 0.7, roughness: 0.3 }), 0, 0, -0.31, SNEED); const tip = PM(PG.cyl, MATS("#e3262b"), 0.025, 0.06, 0.025, 0, -0.02, -0.62, SNEED); BOX(0.12, 0.12, 0.12, dark, 0, 0, 0, SNEED);
  BOX(0.4, 0.4, 0.4, dark, 0.15, 1.45, 0.02, LAB);
  // Monitor mit Weltkarte
  BOX(1.5, 0.95, 0.06, dark, -2.2, 2.2, -2.05, LAB); const mon = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.85), new THREE.MeshBasicMaterial({ map: SMON, toneMapped: false })); mon.position.set(-2.2, 2.2, -2.01); LAB.add(mon);
  // Schild
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({ map: ctex(512, 108, (c, w, h) => { c.fillStyle = "#1d3a6a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 52px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("ERDBEBENWARTE", w / 2, h / 2 + 3); }) })); sg.position.set(1.2, 3.2, -2.08); LAB.add(sg);
  // Regal + Lampe
  for (let k = 0; k < 3; k++) { BOX(1.6, 0.06, 0.4, wood, 2.6, 1.6 + k * 0.6, -1.9, LAB); for (let j = 0; j < 5; j++) BOX(0.12 + rnd(k * 5 + j, 951) * 0.1, 0.4, 0.3, MATS(["#d94a3a", "#2e7fc2", "#e6b23a", "#2aa36b"][(k + j) % 4]), 2.0 + j * 0.28, 1.83 + k * 0.6, -1.9, LAB); }
  PM(PG.cyl, dark, 0.04, 0.6, 0.04, -1.1, 1.35, -0.9, LAB); PM(PG.hemi, MATS("#e3262b"), 0.2, 0.15, 0.2, -1.1, 1.62, -0.85, LAB, Math.PI); }
const SEISA = (tt) => { const d = tt - T.knall; let a = 0.03 * noise(tt * 30, 3) + 0.02 * Math.sin(tt * 47); if (d > 0) a += Math.exp(-d * 1.3) * (0.9 * Math.sin(d * 38) + 0.35 * noise(d * 60, 7)) * Math.min(1, d * 25); return a; };
function seisDraw(t) { redraw(SEIST, (c, w, h) => { c.fillStyle = "#f4f0e4"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c8d8e8"; c.lineWidth = 2; for (let y = 16; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = (-(t * 120) % 64 + 64) % 64; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  c.strokeStyle = "#1a1a2a"; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w * 0.55; x += 2) { const tt = t - (w * 0.55 - x) / 240; const y = h / 2 - SEISA(tt) * h * 0.45; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
  SEIST.offset.set(0, 0); SNEED.rotation.y = -SEISA(t) * 0.22; }
function monDraw(t) { redraw(SMON, (c, w, h) => { c.drawImage(GLOTEX.image, 0, 0, w, h); c.fillStyle = "#00000060"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 26px Nunito"; c.textAlign = "left"; c.fillText("SEISMISCHE AKTIVITÄT · LIVE", 14, 30); const on = t > T.knall;
  for (let k = 0; k < 60; k++) { const d = GDP[k * 7], x = (d.lo + 180) / 360 * w, y = (90 - d.la) / 180 * h, p = on ? 0.5 + 0.5 * Math.sin(t * 8 + k) : 0.2; c.fillStyle = on ? "#ff3a2a" : "#6ad06a"; c.beginPath(); c.arc(x, y, 4 + 6 * p * (on ? 1 : 0.3), 0, 7); c.fill(); }
  if (on && Math.sin(t * 10) > 0) { c.fillStyle = "#ff3a2a"; c.font = "900 34px Nunito"; c.textAlign = "center"; c.fillText("⚠ ALARM: WELTWEIT", w / 2, h - 24); } }); }
