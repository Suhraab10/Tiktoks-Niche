// ==================== Video 27: Die Erde hört auf, sich zu drehen – Sonne, Flut, Schwan-Tretboot, Globus ====================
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
// ---------- Flut: Wasserfläche über der ganzen Stadt ----------
const RIPT = ctex(512, 512, (c, w, h) => { c.fillStyle = "#3a7fa8"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd(i, 801) * w, y = rnd(i, 802) * h, r = 6 + rnd(i, 803) * 30; c.strokeStyle = rnd(i, 804) < 0.5 ? "rgba(255,255,255,0.10)" : "rgba(10,40,70,0.12)"; c.lineWidth = 2 + rnd(i, 805) * 3; c.beginPath(); c.ellipse(x, y, r, r * 0.35, 0, 0, 7); c.stroke(); } });
RIPT.wrapS = RIPT.wrapT = THREE.RepeatWrapping; RIPT.repeat.set(900, 900);
const FLOODM = new THREE.MeshStandardMaterial({ map: RIPT, color: "#ffffff", roughness: 0.14, metalness: 0.35, transparent: true, opacity: 0.9, depthWrite: true });
const FLOOD = PLANE(30000, 30000, FLOODM, SC, 0, -5, 0, 0, -Math.PI / 2); FLOOD.receiveShadow = true; FLOOD.renderOrder = 3; FLOOD.visible = false;
// Unterseite (von unten gesehen: helle Wasseroberfläche)
const FLOODU = PLANE(30000, 30000, new THREE.MeshBasicMaterial({ color: "#6ad0e8", side: THREE.BackSide, transparent: true, opacity: 0.85, fog: true }), SC, 0, -5, 0, 0, -Math.PI / 2); FLOODU.visible = false;
// Lichtstrahlen unter Wasser
const RAYT = ctex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(200,250,255,0.55)"); g.addColorStop(1, "rgba(200,250,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const RAYS = []; for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5 + rnd(k, 811) * 3, 40), new THREE.MeshBasicMaterial({ map: RAYT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.visible = false; SC.add(m); RAYS.push(m); }
// Fische
const FISH = []; for (let k = 0; k < 16; k++) { const g = new THREE.Group(), m = MATS(["#9aa6b4", "#e8a03a", "#7a8a6a", "#d8783a"][k % 4], { roughness: 0.35, metalness: 0.3 }); PM(PG.sph, m, 0.09, 0.13, 0.3, 0, 0, 0, g); PM(PG.sph, MATS("#101010"), 0.022, 0.022, 0.022, 0.07, 0.04, 0.2, g); PM(PG.sph, MATS("#101010"), 0.022, 0.022, 0.022, -0.07, 0.04, 0.2, g);
  const tail = new THREE.Group(); tail.position.z = -0.28; g.add(tail); const tm = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4), m); tm.rotation.x = -Math.PI / 2; tm.position.z = -0.08; tm.scale.x = 0.3; tail.add(tm); g.scale.setScalar(3.2); g.visible = false; SC.add(g); FISH.push({ g, tail }); }
const UWL = new THREE.PointLight("#8ae8ff", 0, 40, 1.2); SC.add(UWL);
// ---------- Schwan-Tretboot ----------
const TBOAT = new THREE.Group(); SC.add(TBOAT); TBOAT.visible = false;
{ const wm = MATS("#f6f4ee", { roughness: 0.4 }), bm = MATS("#f08a1a"), sm = MATS("#2e7fc2", { roughness: 0.5 });
  const hull = new THREE.Mesh(PG.sph, wm); hull.scale.set(0.95, 0.42, 1.45); hull.position.y = 0.12; hull.castShadow = true; TBOAT.add(hull);
  BOX(1.5, 0.18, 2.1, MATS("#e8e4da"), 0, 0.42, -0.1, TBOAT); BOX(1.1, 0.12, 0.7, sm, 0, 0.62, -0.25, TBOAT); BOX(1.1, 0.55, 0.12, sm, 0, 0.9, -0.62, TBOAT);
  // Flügel
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(PG.sph, wm); w.scale.set(0.18, 0.38, 1.0); w.position.set(sx * 0.82, 0.55, -0.45); w.rotation.set(0.35, 0, sx * -0.25); w.castShadow = true; TBOAT.add(w); }
  // Hals + Kopf
  const P = [V3(0, 0.45, 1.05), V3(0, 1.1, 1.35), V3(0, 1.75, 1.2), V3(0, 2.0, 1.45)]; const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 20, 0.15, 10, false), wm); neck.castShadow = true; TBOAT.add(neck);
  PM(PG.sph, wm, 0.24, 0.22, 0.32, 0, 2.05, 1.5, TBOAT); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 10), bm); bk.rotation.x = Math.PI / 2; bk.position.set(0, 2.0, 1.86); TBOAT.add(bk);
  for (const sx of [-1, 1]) PM(PG.sph, MATS("#101010"), 0.04, 0.05, 0.04, sx * 0.17, 2.12, 1.62, TBOAT);
  // Schaufelrad hinten
  const wh = new THREE.Group(); wh.position.set(0, 0.3, -1.45); TBOAT.add(wh); TBOAT.userData.wheel = wh; for (let k = 0; k < 6; k++) { const b = BOX(0.5, 0.06, 0.4, MATS("#c0392b"), 0, 0, 0, wh); b.rotation.x = k * Math.PI / 3; b.position.set(0, Math.sin(k * Math.PI / 3) * 0.25, Math.cos(k * Math.PI / 3) * 0.25); } }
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
const GLOU = { map: { value: GLOTEX }, uF: { value: 0 }, uSun: { value: V3(1, 0.2, 0.3).normalize() }, uAmb: { value: 0.1 } };
const GLOM = new THREE.ShaderMaterial({ uniforms: GLOU, fog: false,
  vertexShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }",
  fragmentShader: "uniform sampler2D map; uniform float uF, uAmb; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; varying vec3 vV;\n float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }\n void main(){ vec3 c = texture2D(map, vUv).rgb; bool water = c.b > c.r * 1.35 && c.b > c.g * 1.05 && c.r < 0.6; float lat = (vUv.y - 0.5) * 180.; float al = abs(lat);\n float wob = (sin(vUv.x * 40.) + sin(vUv.x * 17. + 2.)) * 1.6; float front = mix(92., 36., uF) + wob; float drain = 36. * uF + wob;\n vec3 deep = vec3(0.02, 0.09, 0.32); if (al > front) { c = mix(deep, vec3(0.05, 0.2, 0.5), 0.3 + 0.2 * sin(vUv.x * 60.)); if (al > 82.) c = mix(c, vec3(0.85,0.9,0.95), 0.6); } else if (water && al < drain) { c = mix(vec3(0.62, 0.5, 0.3), vec3(0.45, 0.33, 0.2), h1(floor(vUv * 300.))); }\n if (abs(al - front) < 1.2 && uF > 0.01 && uF < 0.99) c = mix(c, vec3(0.9, 0.97, 1.0), 0.7);\n vec3 n = normalize(vN); float d = dot(n, uSun); float lit = smoothstep(-0.12, 0.25, d); vec3 col = c * (uAmb + 1.05 * lit); vec3 hv = normalize(uSun + vV); bool w2 = al > front || (water && !(al < drain)); col += (w2 ? 0.5 : 0.08) * pow(max(dot(n, hv), 0.), 40.) * lit; float fr = pow(1. - max(dot(n, vV), 0.), 2.5); col += vec3(0.3, 0.6, 1.0) * fr * (0.15 + 0.85 * lit);\n gl_FragColor = vec4(col, 1.);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }" });
const GLOBE = new THREE.Mesh(new THREE.SphereGeometry(GR, 96, 64), GLOM); GLO.add(GLOBE);
// Atmosphäre (Leuchtrand)
{ const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 96, 128, 128, 128); g.addColorStop(0, "rgba(120,190,255,0.55)"); g.addColorStop(0.35, "rgba(90,160,255,0.25)"); g.addColorStop(1, "rgba(60,120,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(GR * 2.68); s.renderOrder = -1; GLO.add(s); GLO.userData.atm = s; }
const llv = (lat, lon, r = GR) => { const la = lat * Math.PI / 180, lo = lon * Math.PI / 180; return V3(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r); };
// Berlin-Pin
const BPIN = new THREE.Group(); GLOBE.add(BPIN); { const p = llv(52.5, 13.4); BPIN.position.copy(p); BPIN.lookAt(p.clone().multiplyScalar(2)); const m = new THREE.MeshBasicMaterial({ color: "#ff2a2a", toneMapped: false }); const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 12), m); c.rotation.x = -Math.PI / 2; c.position.z = 1.1; BPIN.add(c); const b = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), m); b.position.z = 2.4; BPIN.add(b); }
// Drehpfeil um den Äquator
const SPIN = new THREE.Group(); GLO.add(SPIN); { const m = new THREE.MeshBasicMaterial({ color: "#ffd21a", toneMapped: false, transparent: true, opacity: 0.95 }); for (let k = 0; k < 3; k++) { const a = new THREE.Mesh(new THREE.TorusGeometry(GR * 1.18, 0.55, 8, 40, 1.4), m); a.rotation.set(Math.PI / 2, 0, k * 2.094); SPIN.add(a); const h = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.6, 12), m); const an = k * 2.094 + 1.4; h.position.set(Math.cos(an) * GR * 1.18, 0, -Math.sin(an) * GR * 1.18); h.rotation.set(0, an, Math.PI / 2); h.rotateZ(0); SPIN.add(h); } }
// Hurrikan-Wirbel
const HURT = ctex(256, 256, (c) => { c.translate(128, 128); for (let k = 0; k < 3; k++) { c.rotate(2.094); c.beginPath(); for (let a = 0; a < 7; a += 0.05) { const r = 8 + a * 16; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 26; c.shadowColor = "rgba(20,40,90,0.9)"; c.shadowBlur = 8; c.lineCap = "round"; c.stroke(); } const g = c.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, "rgba(30,60,120,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); });
const HURR = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: HURT, transparent: true, depthWrite: false, fog: false })); { const hg = new THREE.Group(); GLOBE.add(hg); const p = llv(22, -62, GR + 0.4); hg.position.copy(p); hg.lookAt(p.clone().multiplyScalar(2)); hg.add(HURR); HURR.scale.setScalar(14); GLO.userData.hurG = hg; }
// Wolkenband (leicht) – dreht mit
// Sonne im All
const SUNSP2 = new THREE.Sprite(SUNSP.material.clone()); SUNSP2.scale.setScalar(260); SC.add(SUNSP2); SUNSP2.visible = false;
// Wellen-Ring (Aufprall am Turm) + Kollisions-Sterne
const RINGM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }); const RING = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48), RINGM); RING.rotation.x = -Math.PI / 2; RING.visible = false; SC.add(RING);
// Wolken am Himmel (Tag)
const CLOUDT = ctex(256, 128, (c, w, h) => { for (let i = 0; i < 26; i++) { const x = 30 + rnd(i, 821) * 196, y = 50 + rnd(i, 822) * 40, r = 18 + rnd(i, 823) * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
const CLOUDS = []; for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: CLOUDT, transparent: true, depthWrite: false, fog: false, opacity: 0.85 })); const a = rnd(k, 831) * 6.283, r = 1500 + rnd(k, 832) * 2500; s.position.set(Math.cos(a) * r, 380 + rnd(k, 833) * 500, Math.sin(a) * r); s.scale.set(900 + rnd(k, 834) * 700, 300 + rnd(k, 835) * 200, 1); SC.add(s); CLOUDS.push(s); }
