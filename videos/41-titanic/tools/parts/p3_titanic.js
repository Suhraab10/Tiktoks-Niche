
// =====================================================================
// TITANIC: Nacht 14./15. April 1912 – spiegelglattes Meer, kein Mond, Sterne.
// Einheiten Meter, y = oben, Wasserlinie y = 0. Schiff fährt Richtung −z (Bug lokal z = −135).
// Zwei Hälften F (Bug) und A (Heck), Bruchstelle lokal z = ZB.
// =====================================================================
const SEA = new THREE.Scene(); SEA.environment = ENV; SEA.environmentIntensity = 0.1;
const FOG_AIR = new THREE.Color("#060a14"), FOG_UNDER = new THREE.Color("#021820"), FOG_DAWN = new THREE.Color("#9a8494");
SEA.fog = new THREE.FogExp2(FOG_AIR.clone(), 0.0011);
const ZB = 32;
// ---------- Sterne (Himmel + Spiegelung im Wasser) ----------
const GLSL_STARS = `
  float sh1(vec3 q){ return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453); }
  float starL(vec3 d, float sc, float th){ vec3 q=d*sc; vec3 c=floor(q); float h=sh1(c); if(h<th) return 0.; vec3 o=vec3(sh1(c+1.3),sh1(c+2.7),sh1(c+4.1))*0.6+0.2; float r=length(fract(q)-o); return smoothstep(0.24,0.,r)*(0.35+0.65*sh1(c+9.1)); }
  float stars(vec3 d){ return starL(d,150.,0.978)*1.7 + starL(d,290.,0.972)*0.9 + starL(d,470.,0.968)*0.5; }
  vec3 dawnSky(vec3 d){ float y=clamp(d.y,0.,1.); float e=max(dot(normalize(vec3(d.x,0.,d.z)+1e-4), vec3(1.,0.,0.)),0.);
    vec3 c=mix(vec3(1.0,0.56,0.42), vec3(0.45,0.5,0.72), smoothstep(0.,0.3,y)); c=mix(c, vec3(0.2,0.26,0.45), smoothstep(0.3,0.9,y)); return c + vec3(1.,0.62,0.3)*pow(e,5.)*exp(-y*9.)*0.9; }`;
const skyU = { time: { value: 0 }, dawn: { value: 0 }, fogC: { value: FOG_AIR.clone() } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform float time, dawn; uniform vec3 fogC; varying vec3 p; ${GLSL_STARS}
      float h2(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 d=normalize(p); float y=clamp(d.y,0.,1.);
        vec3 col=mix(vec3(0.03,0.045,0.085), vec3(0.006,0.01,0.025), smoothstep(0.,0.55,y));
        float bd=dot(d,normalize(vec3(0.55,0.2,-0.8))); vec2 mq=vec2(atan(d.z,d.x)*3., bd*14.);
        float mw=exp(-bd*bd/0.016)*(0.45+0.55*n2(mq*2.)*n2(mq*5.3+3.)); col+=vec3(0.085,0.09,0.12)*mw*smoothstep(0.02,0.35,d.y);
        col+=vec3(0.95,0.97,1.)*stars(d)*smoothstep(0.,0.1,d.y)*(1.+mw*0.6)*(1.-dawn);
        col=mix(col, dawnSky(d), dawn);
        col=mix(fogC, col, smoothstep(-0.02,0.05,d.y)); gl_FragColor=vec4(col,1.); }` }));
  sk.frustumCulled = false; SEA.add(sk); }
const sHemi = new THREE.HemisphereLight("#4a5a86", "#04070c", 0.42); SEA.add(sHemi);
const starL = new THREE.DirectionalLight("#8094c0", 0.32); starL.position.set(-200, 400, 150); SEA.add(starL);
const dawnL = new THREE.DirectionalLight("#ffb090", 0); dawnL.position.set(600, 120, -100); SEA.add(dawnL);
const camFill = new THREE.PointLight("#a8b8dc", 0, 12, 1.4); SEA.add(camFill);
// ---------- Ozean: spiegelglatt (GPU + identische CPU-Version) ----------
const W5 = [[1, 0.3, 62, 1.1], [0.7, 1, 37, 0.7], [-0.4, 1, 21, 0.38], [1, -0.6, 11, 0.18], [0.2, -1, 6.3, 0.09]].map(([x, z, L, A]) => { const l = Math.hypot(x, z); return [x / l, z / l, L, A]; });
const seaU = { uT: { value: 0 }, uOff: { value: new THREE.Vector2() }, uCalm: { value: 0.12 }, uDawn: { value: 0 }, uStar: { value: 1 } };
const GLSL_H = `uniform float uT, uCalm; uniform vec2 uOff;
  float Wv(vec2 p, vec2 d, float L, float A){ float k=6.2831/L; float ph=dot(p,d)*k - uT*sqrt(9.8*k); float s=sin(ph)*0.5+0.5; return A*(pow(s,1.6)*2.-1.); }
  float H(vec2 p){ float h=0.; ${W5.map(([x, z, L, A]) => `h+=Wv(p,vec2(${x.toFixed(4)},${z.toFixed(4)}),${L.toFixed(1)},${A.toFixed(2)});`).join(" ")} return h*uCalm; }`;
const seaState = { calm: 0.12 };
function waveH(x, z, t) { let h = 0; for (const [dx, dz, L, A] of W5) { const k = 6.2831 / L; const ph = (x * dx + z * dz) * k - t * Math.sqrt(9.8 * k); const s = Math.sin(ph) * 0.5 + 0.5; h += A * (Math.pow(s, 1.6) * 2 - 1); } return h * seaState.calm; }
const oceanGeo = (() => { const R = 220, SG = 448, RMAX = 2600, K = 6; const pos = [0, 0, 0], idx = [];
  for (let i = 1; i <= R; i++) { const r = RMAX * (Math.exp(i / R * K) - 1) / (Math.exp(K) - 1); for (let j = 0; j < SG; j++) { const a = j / SG * 6.28318; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let j = 0; j < SG; j++) idx.push(0, 1 + (j + 1) % SG, 1 + j);
  for (let i = 1; i < R; i++) for (let j = 0; j < SG; j++) { const a = 1 + (i - 1) * SG + j, b = 1 + (i - 1) * SG + (j + 1) % SG, c = 1 + i * SG + j, d = 1 + i * SG + (j + 1) % SG; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); return g; })();
const oceanM = new THREE.MeshStandardMaterial({ color: "#04101a", roughness: 0.1, metalness: 0.1, envMapIntensity: 0.12, side: THREE.DoubleSide });
oceanM.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, seaU);
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + GLSL_H + "\nvarying vec3 vWp; varying vec3 vWN;")
    .replace("#include <beginnormal_vertex>", `vec2 wq=position.xz+uOff; float ee=0.22+length(position.xz)*0.012; vec3 objectNormal=normalize(vec3(H(wq-vec2(ee,0.))-H(wq+vec2(ee,0.)), 2.*ee, H(wq-vec2(0.,ee))-H(wq+vec2(0.,ee)))); vWN=objectNormal;`)
    .replace("#include <begin_vertex>", `vec2 wp=position.xz+uOff; vec3 transformed=vec3(wp.x, H(wp), wp.y); vWp=transformed;`);
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uDawn, uStar; varying vec3 vWp; varying vec3 vWN;\n" + GLSL_STARS)
    .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { vec3 vd=normalize(vWp-cameraPosition); vec3 nn=normalize(vWN); if(dot(nn,vd)>0.) nn=-nn; vec3 rf=reflect(vd,nn);
        if(rf.y>0.0 && cameraPosition.y>vWp.y){ float fr=0.22+0.78*pow(1.-max(dot(-vd,nn),0.),4.);
          totalEmissiveRadiance += vec3(0.9,0.95,1.)*stars(normalize(rf))*fr*uStar*(1.-uDawn)*1.8;
          totalEmissiveRadiance += vec3(0.02,0.03,0.06)*fr*(1.-uDawn);
          totalEmissiveRadiance += dawnSky(rf)*fr*uDawn*0.7; } }`); };
const ocean = new THREE.Mesh(oceanGeo, oceanM); ocean.frustumCulled = false; SEA.add(ocean);
// ---------- Partikel ----------
const _m = new THREE.Matrix4(), _s = V(1, 1, 1), _p = V(0, 0, 0), _qi = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
const BUB_N = 170; const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: "#bfefff", transparent: true, opacity: 0.55, depthWrite: false }), BUB_N); bubbles.frustumCulled = false; SEA.add(bubbles); bubbles.visible = false;
function updateBubbles(t, c, fwd) { const r = mulberry32(4); for (let i = 0; i < BUB_N; i++) { const d = 0.5 + r() * 4; const x = c.x + fwd.x * d + (r() - 0.5) * 3, z = c.z + fwd.z * d + (r() - 0.5) * 3; const y = c.y - 2.5 + ((r() * 4 + t * (1 + r() * 2)) % 4.5); _p.set(x + Math.sin(t * 3 + i) * 0.1, y, z); _s.setScalar(0.006 + r() * 0.02); _m.compose(_p, _qi, _s); bubbles.setMatrixAt(i, _m); } _s.set(1, 1, 1); bubbles.instanceMatrix.needsUpdate = true; }
const SPL_N = 120; const splash = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshStandardMaterial({ color: "#dfeef6", roughness: 0.3, emissive: "#5a7a8a", emissiveIntensity: 0.6 }), SPL_N); splash.frustumCulled = false; SEA.add(splash); splash.visible = false;
function updateSplash(o, dt, k = 1) { const r = mulberry32(12); for (let i = 0; i < SPL_N; i++) { const a = r() * 6.283, v = (2 + r() * 5) * k, vy = (4 + r() * 7) * k; const tt = dt * (0.7 + r() * 0.5); _p.set(o.x + Math.cos(a) * v * tt, o.y + vy * tt - 9.8 * tt * tt, o.z + Math.sin(a) * v * tt); _s.setScalar(Math.max(0, (0.06 + r() * 0.14) * k * (1 - tt / 1.6))); _m.compose(_p, _qi, _s); splash.setMatrixAt(i, _m); } _s.set(1, 1, 1); splash.instanceMatrix.needsUpdate = true; }
// Funken beim Bruch
const SPK_N = 140; const sparks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), NEON("#ffb44a", 3.2), SPK_N); sparks.frustumCulled = false; SEA.add(sparks); sparks.visible = false;
function updateSparks(o, dt) { const r = mulberry32(31); for (let i = 0; i < SPK_N; i++) { const a = r() * 6.283, v = 4 + r() * 12, vy = 3 + r() * 14; const tt = dt * (0.6 + r() * 0.6) - r() * 0.4; if (tt < 0) { _s.setScalar(0); } else _s.setScalar(Math.max(0, (0.3 + r() * 0.4) * (1 - tt / 1.4)));
    _p.set(o.x + Math.cos(a) * v * Math.max(tt, 0), o.y + vy * Math.max(tt, 0) - 9.8 * tt * tt, o.z + Math.sin(a) * v * 0.5 * Math.max(tt, 0)); _m.compose(_p, _qi, _s); sparks.setMatrixAt(i, _m); } _s.set(1, 1, 1); sparks.instanceMatrix.needsUpdate = true; }
// Atemwolke (Kälte)
const breath = glow("#dfe8f2", 1, 0.0); breath.material.blending = THREE.NormalBlending; SEA.add(breath);
// =====================================================================
// Das Schiff
// =====================================================================
const F = new THREE.Group(), A = new THREE.Group(); SEA.add(F, A); F.name = "bug"; A.name = "heck";
const half = (z) => (z < ZB ? F : A);
const LITM = []; // Materialien mit Licht (gehen beim Bruch aus)
const hw = (z) => (z < -95 ? 14 * Math.max(0, 1 - ((-95 - z) / 40) ** 2) : z > 105 ? 14 * Math.sqrt(Math.max(0, 1 - ((z - 105) / 30) ** 2)) : 14);
function hullGeo(z0, z1, yb, yt, k = 1) { const sh = new THREE.Shape(); const zs = []; for (let z = z0; z < z1 - 0.01; z += 2.5) zs.push(z); zs.push(z1);
  zs.forEach((z, i) => { const x = Math.max(0.06, hw(z) * k); if (i) sh.lineTo(x, -z); else sh.moveTo(x, -z); });
  for (let i = zs.length - 1; i >= 0; i--) sh.lineTo(-Math.max(0.06, hw(zs[i]) * k), -zs[i]);
  const g = new THREE.ExtrudeGeometry(sh, { depth: yt - yb, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-Math.PI / 2); g.translate(0, yb, 0);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) / 40, (p.getY(i) - yb) / (yt - yb)); uv.needsUpdate = true; return g; }
// Rumpf-Textur: schwarz, Goldlinie, rot unter Wasser, beleuchtete Bullaugen
function hullTex(emi, H, rows, red) { const tx = canvasTex(1024, 256, (c, w, h) => { const pm = h / H; c.fillStyle = emi ? "#000" : "#0e0e11"; c.fillRect(0, 0, w, h);
    if (!emi) { c.fillStyle = "#c9a24a"; c.fillRect(0, pm * 0.8, w, 3); if (red) { c.fillStyle = "#6e1d17"; c.fillRect(0, pm * (H - 10), w, h); c.fillStyle = "#d8d0c0"; c.fillRect(0, pm * (H - 10) - 3, w, 3); } }
    const r = mulberry32(emi ? 5 : 5); for (const y of rows) for (let x = 8; x < w; x += 26) { if ((x / 26 | 0) % 7 === 3) continue; const on = r() < 0.62; c.beginPath(); c.arc(x, pm * y, 3.4, 0, 7);
      c.fillStyle = emi ? (on ? `hsl(${36 + r() * 10},95%,${62 + r() * 18}%)` : "#000") : (on ? "#ffe2a8" : "#2a2a30"); c.fill(); } });
  tx.wrapS = THREE.RepeatWrapping; return tx; }
const deckWood = M("#9a8060", { roughness: 0.6 }), deckPale = M("#b9a587", { roughness: 0.65 });
const hullM0 = new THREE.MeshStandardMaterial({ map: hullTex(false, 22, [2.5, 4.9, 7.3, 9.6], true), emissiveMap: hullTex(true, 22, [2.5, 4.9, 7.3, 9.6], true), emissive: "#ffffff", emissiveIntensity: 1.2, roughness: 0.5, metalness: 0.15 }); LITM.push(hullM0); const hullM = hullM0;
const fcM = new THREE.MeshStandardMaterial({ map: hullTex(false, 3.5, [1.8], false), emissiveMap: hullTex(true, 3.5, [1.8], false), emissive: "#ffffff", emissiveIntensity: 1.0, roughness: 0.5 }); LITM.push(fcM);
F.add(new THREE.Mesh(hullGeo(-135, ZB, -10, 12), [deckWood, hullM])); A.add(new THREE.Mesh(hullGeo(ZB, 135, -10, 12), [deckWood, hullM]));
F.add(new THREE.Mesh(hullGeo(-135, -108, 12, 15.5), [deckPale, fcM])); A.add(new THREE.Mesh(hullGeo(108, 135, 12, 15.5), [deckPale, fcM]));
// Aufbauten (weiß, Fensterreihen)
const winBase = (emi) => canvasTex(256, 64, (c, w, h) => { c.fillStyle = emi ? "#000" : "#ebe5d6"; c.fillRect(0, 0, w, h); if (!emi) { c.fillStyle = "#b8b0a0"; c.fillRect(0, h - 3, w, 3); }
  const r = mulberry32(emi ? 8 : 8); for (let i = 0; i < 8; i++) { const on = r() < 0.72; const x = i * 32 + 8; c.fillStyle = emi ? (on ? `hsl(${34 + r() * 12},92%,${60 + r() * 16}%)` : "#000") : (on ? "#ffe0a0" : "#26303e"); c.fillRect(x, 18, 16, 26); } });
const WB0 = winBase(false), WB1 = winBase(true);
function winMat(rx, ry) { const a = WB0.clone(), b = WB1.clone(); for (const t of [a, b]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; }
  const m = new THREE.MeshStandardMaterial({ map: a, emissiveMap: b, emissive: "#ffffff", emissiveIntensity: 1.05, roughness: 0.55 }); LITM.push(m); return m; }
function wblock(hx, y0, h, z0, z1, top = deckPale) { const d = z1 - z0, side = winMat(d / 12, h / 3), front = winMat(hx * 2 / 12, h / 3);
  const b = new THREE.Mesh(new THREE.BoxGeometry(hx * 2, h, d), [side, side, top, top, front, front]); b.position.set(0, y0 + h / 2, (z0 + z1) / 2); half((z0 + z1) / 2).add(b); return b; }
// B/C-Deck (bündig mit dem Rumpf), A-Deck, Bootsdeck
wblock(13.7, 12, 4.5, -88, ZB); wblock(13.7, 12, 4.5, ZB, 95);
wblock(11.6, 16.5, 3, -78, ZB); wblock(11.6, 16.5, 3, ZB, 66);
const BD = 19.65; // Bootsdeck-Oberkante
for (const [z0, z1] of [[-78, ZB], [ZB, 66]]) { const s = box(25.2, 0.3, z1 - z0, deckWood); s.position.set(0, BD - 0.15, (z0 + z1) / 2); half(z0).add(s); }
// Deckshäuser auf dem Bootsdeck
for (const [z0, z1, hx] of [[-78, -58, 7.5], [-40, -26, 6], [-6, 6, 5.5], [20, 28, 5], [36, 44, 5], [54, 64, 6]]) wblock(hx, BD, 2.8, z0, z1, M("#d8d2c4"));
// Kuppel über der großen Treppe (Glaskuppel leuchtet)
{ const d = sph(3.2, new THREE.MeshStandardMaterial({ color: "#f0e0b0", emissive: "#ffcf80", emissiveIntensity: 0.9, roughness: 0.3 }), 20); d.scale.set(1, 0.38, 1.4); d.position.set(0, BD + 2.8, -33); F.add(d); LITM.push(d.material); }
// Brücke + Brückennocken + Positionslichter
{ const wh = wblock(6, BD, 2.6, -81, -78); const wing = box(27, 0.25, 2.2, M("#ebe5d6")); wing.position.set(0, BD + 0.9, -79.6); F.add(wing);
  for (const [x, c] of [[-13.4, "#ff2a2a"], [13.4, "#2aff6a"]]) { const g = glow(c, 2.4, 0.9); g.position.set(x, BD + 1.6, -79.6); F.add(g); const s = box(0.3, 0.3, 0.3, NEON(c, 2)); s.position.set(x, BD + 1.3, -79.6); F.add(s); } }
// Schornsteine (ocker mit schwarzer Kappe), nach hinten geneigt
const FUN_Z = [-49, -17, 15, 47];
const funM = M("#c88f3c", { roughness: 0.55 }), funTop = M("#0c0c0e", { roughness: 0.5 });
for (const z of FUN_Z) { const f = cyl(1, 1, 20, funM, 28); f.scale.set(3.1, 1, 4.3); f.rotation.x = 0.1; f.position.set(0, BD + 9.6, z + 1); half(z).add(f);
  const tp = cyl(1.02, 1.02, 4.2, funTop, 28); tp.position.y = 8; f.add(tp); const cs = box(9, 2.6, 11, M("#d8d2c4")); cs.position.set(0, BD + 1.3, z); half(z).add(cs); }
// Masten, Krähennest, Glocke, Stage
const mastM = M("#b8925a", { roughness: 0.6 }); const FM_Z = -100;
{ const m = cyl(0.36, 0.42, 48, mastM, 12); m.position.set(0, 12 + 24, FM_Z); m.rotation.x = 0.05; F.add(m);
  const nest = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.95, 20, 1, true), M("#c8a070", { roughness: 0.6, side: THREE.DoubleSide })); nest.position.set(0, 37.65, FM_Z - 1.3); F.add(nest);
  const fl = cyl(1.25, 1.25, 0.12, M("#8a6a44"), 20); fl.position.set(0, 37.2, FM_Z - 1.3); F.add(fl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.06, 6, 24), M("#6a4a2a")); rim.rotation.x = Math.PI / 2; rim.position.set(0, 38.12, FM_Z - 1.3); F.add(rim);
  const am = cyl(0.3, 0.36, 40, mastM, 12); am.position.set(0, 15.5 + 20, 112); am.rotation.x = 0.05; A.add(am);
  const lineM = new THREE.LineBasicMaterial({ color: "#2a2a30" }); const ln = (G, a, b) => { const g = new THREE.BufferGeometry().setFromPoints([a, b]); G.add(new THREE.Line(g, lineM)); };
  ln(F, V(0, 15.5, -135), V(0, 59, FM_Z + 1)); ln(F, V(0, 59, FM_Z + 1), V(0, 50, ZB - 0.5)); ln(A, V(0, 50, ZB + 0.5), V(0, 55, 113)); ln(A, V(0, 55, 113), V(0, 15.5, 135));
  for (const s of [-1, 1]) { ln(F, V(0, 40, FM_Z), V(s * 13, 12, FM_Z + 4)); ln(A, V(0, 40, 112), V(s * 12, 15.5, 116)); }
  const mh = glow("#fff4dc", 3, 0.9); mh.position.set(0, 50, FM_Z - 0.6); F.add(mh); const sl = glow("#fff4dc", 2.4, 0.8); sl.position.set(0, 46, 112.6); A.add(sl); }
const BELL = new THREE.Group(); { const b = cyl(0.12, 0.26, 0.36, M("#d8b050", { metalness: 0.9, roughness: 0.3 }), 14); b.position.y = -0.2; BELL.add(b); const k = sph(0.05, M("#8a6a2a"), 8); k.position.y = -0.42; BELL.add(k); } BELL.position.set(-0.55, 39.1, FM_Z - 0.4); F.add(BELL);
// Reling (instanziert pro Hälfte)
const railM = M("#d8d0be", { roughness: 0.5, metalness: 0.2 });
const RAILS = { F: [], A: [] };
function railRun(x, y, z0, z1, h = 1.05) { for (const G of [F, A]) { const a = Math.max(z0, G === F ? -999 : ZB), b = Math.min(z1, G === F ? ZB : 999); if (b <= a) continue;
    const top = box(0.1, 0.1, b - a, railM); top.position.set(x, y + h, (a + b) / 2); G.add(top); const mid = box(0.05, 0.05, b - a, railM); mid.position.set(x, y + h * 0.5, (a + b) / 2); G.add(mid);
    for (let z = a + 0.7; z < b; z += 1.4) RAILS[G === F ? "F" : "A"].push(V(x, y + h / 2, z)); } }
for (const s of [-1, 1]) { railRun(s * 12.5, BD, -78, 66); railRun(s * 13.75, 12, -108, -88); railRun(s * 13.75, 12, 95, 108); }
for (const k of ["F", "A"]) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 1.05, 0.07), railM, RAILS[k].length); RAILS[k].forEach((p, i) => { _m.compose(p, _qi, _s); im.setMatrixAt(i, _m); }); (k === "F" ? F : A).add(im); }
// Deckslampen + Punktlichter
for (const z of [-70, -52, -36, -22, -10, 10, 24]) for (const s of [-1, 1]) { const g = glow("#ffd9a0", 1.5, 0.85); g.position.set(s * 6.9, BD + 2.2, z); F.add(g); }
for (const z of [40, 58]) for (const s of [-1, 1]) { const g = glow("#ffd9a0", 1.5, 0.85); g.position.set(s * 6.9, BD + 2.2, z); A.add(g); }
{ const g = glow("#ffd9a0", 2, 0.85); g.position.set(0, 15.8, -88.4); F.add(g); }
const SHIPL = [[F, 9, BD + 3.5, -38, 70], [F, 8, BD + 3.5, -18, 60], [F, 8, BD + 3.5, -62, 55], [F, 0, 16, -94, 55], [A, 8, BD + 3.5, 50, 60], [F, -9, BD + 3.5, -30, 50]].map(([G, x, y, z, i]) => { const L = new THREE.PointLight("#ffd29a", i * 0.14, 30, 1.6); L.position.set(x, y, z); G.add(L); L.userData.i = i * 0.14; return L; });
// Rettungsboote an Davits
function makeBoat(occ = 0, seed = 1) { const g = new THREE.Group(); const hull = box(2.2, 1.0, 8.4, M("#ece8de", { roughness: 0.5 }), 0.4); g.add(hull);
  const gw = box(2.26, 0.12, 8.46, M("#6a4a2a"), 0.05); gw.position.y = 0.5; g.add(gw); const fl = box(1.9, 0.08, 7.9, M("#8a6a44")); fl.position.y = 0.45; g.add(fl);
  for (const z of [-2.4, 0, 2.4]) { const th = box(1.9, 0.1, 0.3, M("#7a5a3a")); th.position.set(0, 0.6, z); g.add(th); }
  g.occ = []; const r = mulberry32(seed); for (let i = 0; i < occ; i++) { const p = new THREE.Group(); const k = r(); const kid = k > 0.75; const sc = kid ? 0.32 : 0.44;
    const body = box(0.95 * sc / 0.62 * 0.62, 0.9 * sc, 0.55 * sc, M(["#6a1f2a", "#2e3a5a", "#e8e0d0", "#3a4a3a", "#1c1c22", "#5a4a6a"][i % 6])); body.position.y = 0.45 * sc; p.add(body);
    const vest = box(1.0 * sc, 0.5 * sc, 0.6 * sc, M("#efe9dc")); vest.position.y = 0.55 * sc; p.add(vest);
    const hd = box(0.86 * sc, 0.86 * sc, 0.86 * sc, M(["#f6d2b0", "#efc2a0", "#e8b896", "#d9a07a"][i % 4]), 0.05); hd.position.y = 1.35 * sc; p.add(hd);
    if (r() > 0.4) { const hat = box(1.1 * sc, 0.12 * sc, 1.1 * sc, M(["#5a1a2a", "#2a2a3a", "#e8e0d0"][i % 3])); hat.position.y = 1.85 * sc; p.add(hat); }
    p.position.set((i % 2 ? 0.5 : -0.5), 0.5, -3.2 + Math.floor(i / 2) * 1.0 + (r() - 0.5) * 0.2); p.rotation.y = (r() - 0.5) * 0.8; g.add(p); g.occ.push(p); }
  return g; }
const BOATZ = [-71, -61, -51, -41, 36, 46, 56];
const BOATS = []; const davM = M("#e6e0d0", { roughness: 0.5 });
for (const s of [-1, 1]) for (const z of BOATZ) { const G = half(z); const b = makeBoat(s > 0 && z === -41 ? 10 : 0, z + 3); b.position.set(s * 12.35, BD + 1.55, z); G.add(b); BOATS.push({ b, s, z, G, y0: BD + 1.55 });
  for (const dz of [-3.7, 3.7]) { const p = box(0.24, 2.9, 0.24, davM); p.position.set(s * 11.85, BD + 1.45, z + dz); G.add(p); const a = box(0.95, 0.22, 0.22, davM); a.position.set(s * 12.25, BD + 2.85, z + dz); G.add(a); } }
const LB = BOATS.find((q) => q.s > 0 && q.z === -41); // das Boot, das ohne dich ablegt
const ROPE = []; for (const dz of [-3.7, 3.7]) { const r = box(0.03, 1, 0.03, M("#c8b890")); LB.G.add(r); ROPE.push({ r, dz }); }
// Liegestühle
const CHAIRS = []; function makeChair() { const g = new THREE.Group(); const wm = M("#7a5232", { roughness: 0.6 }); const seat = box(0.6, 0.08, 1.2, wm); seat.position.y = 0.35; g.add(seat); const back = box(0.6, 0.8, 0.08, wm); back.position.set(0, 0.7, -0.6); back.rotation.x = -0.4; g.add(back); for (const [x, z] of [[-0.27, 0.5], [0.27, 0.5], [-0.27, -0.5], [0.27, -0.5]]) { const l = box(0.06, 0.35, 0.06, wm); l.position.set(x, 0.17, z); g.add(l); } return g; }
for (const [x, z] of [[9.2, -30], [9.0, -27.5], [-9, -20], [-9.2, -24], [9, -6], [9.4, 12]]) { const c = makeChair(); c.position.set(x, BD, z); c.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2; F.add(c); CHAIRS.push({ c, x, z }); }
// Eisbrocken auf dem Vorderdeck (fallen beim Streifen herunter)
const iceM = new THREE.MeshStandardMaterial({ color: "#dff0f8", roughness: 0.35, emissive: "#3a6a84", emissiveIntensity: 0.45, flatShading: true });
const ICE = []; { const r = mulberry32(61); for (let i = 0; i < 26; i++) { const s = 0.18 + r() * 0.42; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), iceM); const x = 2 + r() * 11, z = -107 + r() * 18; m.position.set(x, 12 + s * 0.5, z); m.rotation.set(r() * 3, r() * 3, r() * 3); F.add(m); ICE.push({ m, x, z, s, d: r() * 1.6, y0: 12 + s * 0.5 }); } }
// Leck im Rumpf (Steuerbord, unter Wasser)
const GASH = []; { const r = mulberry32(71); for (let z = -128; z < -74; z += 1.6) { const g = box(0.08, 0.18 + r() * 0.35, 1.5, M("#020203", { roughness: 1 })); const x = hw(z) + 0.04; const sl = (hw(z + 0.5) - hw(z - 0.5)); g.position.set(x, -4 + (r() - 0.5) * 1.2, z); g.rotation.y = -Math.atan(sl); g.rotation.x = (r() - 0.5) * 0.3; F.add(g); GASH.push({ g, z }); } }
// Notraketen (Weiß), Funken-Sterne
const ROCKETS = [T.sinkt + 0.35, T.sinkt + 1.9, T.boote + 0.4].map((t0, i) => { const trail = glow("#fff2d8", 3, 0.9); SEA.add(trail); const stars = []; for (let k = 0; k < 22; k++) { const s = glow("#fffaf0", 5, 1); SEA.add(s); stars.push(s); } return { t0, trail, stars, seed: 90 + i }; });
const rocketL = new THREE.PointLight("#f2f4ff", 0, 400, 1.2); SEA.add(rocketL);
// =====================================================================
// Eisberg(e)
// =====================================================================
function bergGeo(seed, sx, sy, sz) { const g = new THREE.IcosahedronGeometry(1, 3); const p = g.attributes.position; const r = mulberry32(seed); const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.22 * Math.sin(x * 3.1 + ph[0]) * Math.cos(z * 2.7 + ph[1]) + 0.14 * Math.sin(y * 5.3 + ph[2] + x * 2) + 0.08 * Math.cos((x + z) * 7 + ph[3]);
    let k = n; if (y > 0.35) k *= 1 - (y - 0.35) * 0.25; x *= k; z *= k; y *= n; if (y < 0) { x *= 1.12; z *= 1.12; y *= 1.6; } else if (y > 0.5) { x *= 0.85 + 0.3 * Math.sin(ph[0] + z * 4); }
    p.setXYZ(i, x * sx, y * sy, z * sz); } g.computeVertexNormals(); return g; }
const bergM = new THREE.MeshStandardMaterial({ color: "#d4e6f0", roughness: 0.55, emissive: "#2a4a62", emissiveIntensity: 0.55, flatShading: true });
const BERG = new THREE.Mesh(bergGeo(3, 11, 17, 14), bergM); SEA.add(BERG); const BERG0 = V(25.2, 2.5, -135);
const FARBERGS = [[620, 0, -900, 2.2], [-760, 0, -1300, 3], [1100, 0, 300, 2.6], [-1300, 0, 500, 3.4], [480, 0, 900, 1.6], [900, 0, -400, 1.2]].map(([x, y, z, s], i) => { const b = new THREE.Mesh(bergGeo(10 + i, 11 * s, 14 * s, 13 * s), bergM); b.position.set(x, 2, z); b.rotation.y = i; SEA.add(b); return b; });
// fallende Eisbrocken ins Wasser
const DROP_N = 36; const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), iceM, DROP_N); drops.frustumCulled = false; SEA.add(drops); drops.visible = false;
// =====================================================================
// Menschen (Klötzchen im Stil von 1912)
// =====================================================================
const P_HAIR = ["#1a1410", "#3a2214", "#6a3e1e", "#a8642e", "#d8b060", "#8a8a8a"], P_SKIN = ["#f6d2b0", "#efc2a0", "#e8b896", "#d9a07a", "#c99772"];
function period(seed, kind, ex = {}) { const r = mulberry32(seed * 977 + 3); const pick = (a) => a[Math.floor(r() * a.length)];
  const o = { seed, lines: false, skin: pick(P_SKIN), hair: pick(P_HAIR), shoe: "#1c1c20", scale: 0.6 + r() * 0.05, hairStyle: "short" };
  if (kind === "rich") Object.assign(o, { top: pick(["#141418", "#1c1f2a", "#26262c"]), pants: "#141418", suit: true, tie: "#f4f2ee", bowtie: "#141418", hairStyle: pick(["short", "bald"]), topHat: r() > 0.45 ? "#111114" : undefined, mustache: r() > 0.5, coatLen: r() > 0.5 ? 0.55 : undefined });
  if (kind === "lady") Object.assign(o, { top: pick(["#6a1f2a", "#2e3a5a", "#5a4a6a", "#e8e0d0", "#3a4a3a", "#7a5a3a", "#1c1c22"]), hairStyle: "bun", coatLen: 1.55, pearls: r() > 0.6, bonnet: r() > 0.35 ? pick(["#2a1a2a", "#e8e0d0", "#6a1f2a", "#3a3a4a"]) : undefined, bonnetFlower: pick(["#f4f2ee", "#e07090", "#f0d060"]) }), (o.pants = o.top);
  if (kind === "third") Object.assign(o, { top: pick(["#4a3a2a", "#3a3a3a", "#5a4a3a", "#2e3a4a", "#4a2e2a"]), pants: pick(["#3a3228", "#2a2a2a", "#4a4036"]), flatCap: r() > 0.3 ? pick(["#4a3a2a", "#2a2a2a", "#5a5048"]) : undefined, beard: r() > 0.7, mustache: r() > 0.6 });
  if (kind === "kid") Object.assign(o, { scale: 0.42, top: pick(["#c0392b", "#2e86c1", "#e8e0d0", "#6a1f2a", "#3a4a3a"]), pants: pick(["#2a2a2a", "#3a3228"]), hairStyle: pick(["short", "pigtails"]), flatCap: r() > 0.6 ? "#4a3a2a" : undefined });
  if (kind === "crew") Object.assign(o, { top: "#161c30", pants: "#161c30", flatCap: "#161c30", hairStyle: "short", beard: r() > 0.6 });
  if (kind === "band") Object.assign(o, { top: "#16161c", pants: "#16161c", suit: true, tie: "#f4f2ee", bowtie: "#141418", hairStyle: "short", mustache: r() > 0.5 });
  return { ...o, ...ex }; }
// Spieler: marineblauer Mantel, braune Schiebermütze, roter Schal (Signatur-Outfit)
const PLO = { seed: 41, lines: false, top: "#22304e", pants: "#3a3228", coatLen: 0.62, flatCap: "#6a4626", scarf: "#c0392b", hairStyle: "short", hair: "#6a3e1e", skin: "#efc2a0", shoe: "#1c1c20", scale: 0.62 };
const PL = makeBlock(PLO, SEA), PLV = makeBlock({ ...PLO, lifevest: true }, SEA);
// Ausguck im Krähennest
const LOOKOUT = makeBlock(period(7, "crew", { scale: 0.6, scarf: "#d8d0c0" }), F);
// Offizier
const OFFICER = makeBlock(period(9, "crew", { flatCap: undefined, officerCap: true, suit: true, tie: "#141418", top: "#141a2e", pants: "#141a2e", mustache: true, scale: 0.63 }), F);
// Kapelle (4 Musiker) mit Instrumenten
const BAND = [0, 1, 2, 3].map((i) => { const c = makeBlock(period(20 + i, "band", { scale: 0.61 }), F); c.inst = i === 2 ? "cello" : "violin"; return c; });
const woodI = M("#8a3a16", { roughness: 0.35, metalness: 0.1 }), darkI = M("#1c120c", { roughness: 0.4 });
for (const c of BAND) { if (c.inst === "violin") { const v = new THREE.Group(); const b = box(0.36, 0.12, 0.72, woodI, 0.05); v.add(b); const n = box(0.08, 0.07, 0.6, darkI); n.position.z = 0.62; v.add(n); const hd = box(0.1, 0.1, 0.14, woodI); hd.position.z = 0.96; v.add(hd);
    v.position.set(-0.5, 2.02, 0.36); v.rotation.set(-0.15, 0.55, 0.3); c.root.add(v);
    const bow = box(0.03, 0.03, 1.2, M("#d8c8a0")); bow.position.set(0, -1.05, 0.35); c.arms[1].add(bow); c.bow = bow; }
  else { const v = new THREE.Group(); const b = box(0.8, 1.25, 0.38, woodI, 0.1); b.position.y = 0.95; v.add(b); const n = box(0.12, 1.0, 0.1, darkI); n.position.y = 2.0; v.add(n); const pin = box(0.04, 0.4, 0.04, darkI); pin.position.y = 0.15; v.add(pin);
    v.position.set(0, 0, 0.75); v.rotation.x = -0.18; c.root.add(v); const bow = box(1.3, 0.03, 0.03, M("#d8c8a0")); bow.position.set(-0.35, -1.0, 0.2); c.arms[1].add(bow); c.bow = bow;
    const ch = new THREE.Group(); const seat = box(1.0, 0.12, 0.9, M("#5a3a22")); seat.position.y = 0.92; ch.add(seat); for (const [x, z] of [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]]) { const l = box(0.08, 0.9, 0.08, M("#5a3a22")); l.position.set(x, 0.45, z); ch.add(l); } c.root.add(ch); ch.position.z = -0.25; } }
// Passagiere auf dem Vorderdeck (lachen, spielen mit dem Eis)
const WELL = [["third", -2, -98, 0.6], ["third", 5.5, -101, -2.2], ["kid", 7.5, -95.5, 2.8], ["third", -5.5, -94.5, 1.2], ["rich", 9.5, -99, -1.5], ["third", 1.5, -104, 0.2], ["lady", -7, -101, 0.8]].map(([k, x, z, y], i) => ({ c: makeBlock(period(100 + i, k), F), x, z, yaw: y, i }));
// Menschenmenge am Boot (mit Schwimmwesten)
const CROWD = [["lady", 10.6, -38.5, -2.6], ["kid", 11.1, -39.2, -2.3], ["lady", 9.6, -37.4, -2.8], ["rich", 8.6, -36.2, -2.4], ["third", 7.6, -38.4, -1.8], ["lady", 9.9, -35.4, 3.1], ["kid", 10.8, -36.6, 2.6], ["third", 7.2, -34.6, 2.2], ["rich", 6.8, -40.8, -1.2], ["third", 8.2, -42.6, -0.6], ["lady", 6.4, -36.9, 2.0], ["third", 5.6, -33.2, 1.6], ["rich", 9.4, -31.6, 2.9], ["third", 10.4, -29.8, 3.0]]
  .map(([k, x, z, y], i) => ({ c: makeBlock(period(200 + i, k, { lifevest: true }), F), x, z, yaw: y, i, k }));
// Menschen am Heck (klammern sich an die Reling)
const STERNP = [[-3, 128], [2, 130], [6, 127], [-7, 125], [9, 123], [0, 133.2]].map(([x, z], i) => ({ c: makeBlock(period(300 + i, i % 3 ? "third" : "rich", { lifevest: i % 2 === 0 }), A), x, z, i }));
// Überlebende auf dem umgekippten Faltboot
const SURV = [0, 1, 2].map((i) => makeBlock(period(400 + i, i === 1 ? "crew" : "third", { lifevest: i !== 1 }), SEA));
// =====================================================================
// Umgekipptes Faltboot, Trümmer, Rettungsboot im Wasser, Carpathia
// =====================================================================
const CB = new THREE.Group(); SEA.add(CB);
{ const h = box(2.6, 0.9, 8.6, M("#e6e0d2", { roughness: 0.7 }), 0.45); CB.add(h); const keel = box(0.25, 0.22, 8.4, M("#6a4a2a")); keel.position.y = 0.52; CB.add(keel);
  for (const s of [-1, 1]) { const c = box(0.06, 0.6, 8, M("#b8ae98", { roughness: 1 })); c.position.set(s * 1.32, -0.3, 0); CB.add(c); } }
const DEBRIS = []; { const r = mulberry32(51); const geoB = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 110; i++) { const k = r(); let m; if (k < 0.3) { m = makeChair(); m.scale.setScalar(1.1); } else if (k < 0.6) { m = new THREE.Mesh(geoB, M("#efe9dc", { roughness: 0.9 })); m.scale.set(0.9, 0.22, 0.7); } else if (k < 0.85) { m = new THREE.Mesh(geoB, M(["#6a4a2a", "#5a3a22", "#8a6a44"][i % 3])); m.scale.set(0.4 + r() * 2.2, 0.2, 0.3 + r() * 0.5); } else { m = new THREE.Mesh(geoB, M("#3a2a1e")); m.scale.set(0.6, 0.6, 0.6); }
    SEA.add(m); DEBRIS.push({ m, a: r() * 6.283, d: 2 + r() * 30, ry: r() * 6.283, s: r() * 9, chair: k < 0.3 }); } }
const VIOLIN = new THREE.Group(); { const b = box(0.36, 0.12, 0.72, woodI, 0.05); VIOLIN.add(b); const n = box(0.08, 0.07, 0.6, darkI); n.position.z = 0.62; VIOLIN.add(n); } SEA.add(VIOLIN);
const ROWB = [makeBoat(10, 77), makeBoat(9, 78)]; ROWB.forEach((b) => SEA.add(b));
const CARP = new THREE.Group(); SEA.add(CARP);
{ const nL = LITM.length; const hullM = hullM0.clone(); const cl = 160, cw = 9; const g = new THREE.Mesh(new THREE.BoxGeometry(cw * 2, 12, cl), [hullM, hullM, deckWood, deckWood, hullM, hullM]); g.position.y = 1.5; CARP.add(g);
  const bow = new THREE.Mesh(new THREE.CylinderGeometry(cw, cw, 12, 3, 1), hullM); bow.rotation.y = Math.PI / 2; bow.scale.set(1, 1, 1.4); bow.position.set(0, 1.5, -cl / 2 - 6); CARP.add(bow);
  const sup = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 70), [winMat(70 / 12, 2), winMat(70 / 12, 2), deckPale, deckPale, winMat(1.2, 2), winMat(1.2, 2)]); sup.position.set(0, 10.5, 0); CARP.add(sup);
  const fn = cyl(3, 3, 18, M("#c8501e", { roughness: 0.5 }), 20); fn.position.set(0, 22, 2); fn.rotation.x = 0.08; CARP.add(fn); const ft = cyl(3.05, 3.05, 4, M("#0c0c0e"), 20); ft.position.y = 7; fn.add(ft);
  for (const z of [-55, 55]) { const m = cyl(0.3, 0.35, 34, mastM, 8); m.position.set(0, 20, z); CARP.add(m); const g2 = glow("#fff2d8", 4, 0.9); g2.position.set(0, 37, z); CARP.add(g2); }
  for (let z = -70; z <= 70; z += 10) { const g3 = glow("#ffd9a0", 2.6, 0.8); g3.position.set(9.5, 9, z); CARP.add(g3); } LITM.length = nL; }
