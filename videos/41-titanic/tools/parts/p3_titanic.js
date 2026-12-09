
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
const seaU = { uT: { value: 0 }, uOff: { value: new THREE.Vector2() }, uCalm: { value: 0.2 }, uDawn: { value: 0 }, uStar: { value: 1 } };
const GLSL_H = `uniform float uT, uCalm; uniform vec2 uOff;
  float Wv(vec2 p, vec2 d, float L, float A){ float k=6.2831/L; float ph=dot(p,d)*k - uT*sqrt(9.8*k); float s=sin(ph)*0.5+0.5; return A*(pow(s,1.6)*2.-1.); }
  float H(vec2 p){ float h=0.; ${W5.map(([x, z, L, A]) => `h+=Wv(p,vec2(${x.toFixed(4)},${z.toFixed(4)}),${L.toFixed(1)},${A.toFixed(2)});`).join(" ")} return h*uCalm; }`;
const seaState = { calm: 0.2 };
function waveH(x, z, t) { let h = 0; for (const [dx, dz, L, A] of W5) { const k = 6.2831 / L; const ph = (x * dx + z * dz) * k - t * Math.sqrt(9.8 * k); const s = Math.sin(ph) * 0.5 + 0.5; h += A * (Math.pow(s, 1.6) * 2 - 1); } return h * seaState.calm; }
const oceanGeo = (() => { const R = 220, SG = 448, RMAX = 2600, K = 6; const pos = [0, 0, 0], idx = [];
  for (let i = 1; i <= R; i++) { const r = RMAX * (Math.exp(i / R * K) - 1) / (Math.exp(K) - 1); for (let j = 0; j < SG; j++) { const a = j / SG * 6.28318; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let j = 0; j < SG; j++) idx.push(0, 1 + (j + 1) % SG, 1 + j);
  for (let i = 1; i < R; i++) for (let j = 0; j < SG; j++) { const a = 1 + (i - 1) * SG + j, b = 1 + (i - 1) * SG + (j + 1) % SG, c = 1 + i * SG + j, d = 1 + i * SG + (j + 1) % SG; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); return g; })();
const oceanM = new THREE.MeshStandardMaterial({ color: "#0a2232", roughness: 0.16, metalness: 0.1, envMapIntensity: 0.12, side: THREE.DoubleSide });
oceanM.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, seaU);
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + GLSL_H + "\nvarying vec3 vWp; varying vec3 vWN;")
    .replace("#include <beginnormal_vertex>", `vec2 wq=position.xz+uOff; float ee=0.22+length(position.xz)*0.012; vec3 objectNormal=normalize(vec3(H(wq-vec2(ee,0.))-H(wq+vec2(ee,0.)), 2.*ee, H(wq-vec2(0.,ee))-H(wq+vec2(0.,ee)))); vWN=objectNormal;`)
    .replace("#include <begin_vertex>", `vec2 wp=position.xz+uOff; vec3 transformed=vec3(wp.x, H(wp), wp.y); vWp=transformed;`);
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uDawn, uStar, uT; varying vec3 vWp; varying vec3 vWN;\nfloat rh2(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }\nfloat rn2(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(rh2(i),rh2(i+vec2(1,0)),f.x),mix(rh2(i+vec2(0,1)),rh2(i+vec2(1,1)),f.x),f.y); }\n" + GLSL_STARS)
    .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { vec3 vd=normalize(vWp-cameraPosition); float dist=length(vWp-cameraPosition); vec3 nn=normalize(vWN);
        float fade=exp(-dist*0.012); vec2 q=vWp.xz; 
        vec2 g1=vec2(rn2(q*0.9+vec2(uT*0.35,uT*0.2))-rn2(q*0.9+vec2(0.37,0.)+vec2(uT*0.35,uT*0.2)), rn2(q*0.9+vec2(uT*0.35,uT*0.2))-rn2(q*0.9+vec2(0.,0.37)+vec2(uT*0.35,uT*0.2)));
        vec2 g2=vec2(rn2(q*3.1-vec2(uT*0.6,0.))-rn2(q*3.1+vec2(0.11,0.)-vec2(uT*0.6,0.)), rn2(q*3.1-vec2(uT*0.6,0.))-rn2(q*3.1+vec2(0.,0.11)-vec2(uT*0.6,0.)));
        nn=normalize(nn+vec3(g1.x*0.9+g2.x*0.5,0.,g1.y*0.9+g2.y*0.5)*fade);
        if(dot(nn,vd)>0.) nn=-nn; vec3 rf=reflect(vd,nn);
        totalEmissiveRadiance += vec3(0.006,0.022,0.032)*(1.-uDawn);
        if(rf.y>0.0 && cameraPosition.y>vWp.y){ float fr=0.22+0.78*pow(1.-max(dot(-vd,nn),0.),4.);
          totalEmissiveRadiance += vec3(0.9,0.95,1.)*stars(normalize(rf))*fr*uStar*(1.-uDawn)*0.3;
          totalEmissiveRadiance += mix(vec3(0.12,0.16,0.24), vec3(0.02,0.03,0.06), smoothstep(0.,0.35,rf.y))*fr*(1.-uDawn);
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
const sheer = (z) => (z < 0 ? 2.8 : 1.6) * smooth(98, 135, Math.abs(z)) ** 1.5;
const keelY = (z) => -10 + 7 * smooth(118, 135, -z) ** 1.4 + 5.5 * smooth(122, 135, z) ** 1.3;
// Rumpf als Loft: Spanten entlang z, Bilge rund, Bug scharf (V-Form), Decksprung an Bug und Heck
function hullLoft(z0, z1, ybF, ytF, sideOnly = false) {
  const zs = []; for (let z = z0; z < z1 - 0.01; z += 1.2) zs.push(z); zs.push(z1);
  const K = 16, pos = [], uv = [], idx = [], dpos = [], didx = [];
  const ring = (z) => { const yt = ytF(z), yb = ybF(z), w = Math.max(0.03, hw(z)); const vee = smooth(80, 130, Math.abs(z)); const fl = 1 + 0.05 * smooth(95, 135, -z); const pts = [];
    for (let k = 0; k <= K; k++) { const y = lerp(yt, yb, k / K); let x;
      if (y >= 0) x = w * lerp(1, fl, y / Math.max(1, yt)); else { const u = clamp((y - yb) / Math.max(0.5, -yb)); const ex = lerp(0.16, 0.85, vee); x = w * Math.pow(u, ex) * (1 - 0.06 * (1 - u)); }
      pts.push([Math.max(0.02, x), y]); }
    return pts; };
  const rings = zs.map(ring), RN = (K + 1) * 2;
  rings.forEach((pts, i) => { const z = zs[i]; for (const s of [1, -1]) for (const [x, y] of pts) { pos.push(s * x, y, z); uv.push(z / 40, (y + 10) / 28); } });
  for (let i = 0; i < zs.length - 1; i++) { const a = i * RN, b = (i + 1) * RN; for (let side = 0; side < 2; side++) for (let k = 0; k < K; k++) { const o = side * (K + 1) + k; const p0 = a + o, p1 = a + o + 1, q0 = b + o, q1 = b + o + 1; if (side === 0) idx.push(p0, q0, p1, p1, q0, q1); else idx.push(p0, p1, q0, p1, q1, q0); }
    // Kiel-Naht
    idx.push(a + K, b + K, a + 2 * K + 1, a + 2 * K + 1, b + K, b + 2 * K + 1); }
  // Endkappen (Bruchkante / Spiegel)
  for (const [i, flip] of [[0, false], [zs.length - 1, true]]) { const a = i * RN; for (let k = 0; k < K; k++) { const p = a + k, q = a + k + 1, pp = a + K + 1 + k, qq = a + K + 1 + k + 1; if (flip) idx.push(p, q, pp, q, qq, pp); else idx.push(p, pp, q, q, pp, qq); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (sideOnly) return g;
  // Deck (flach)
  zs.forEach((z) => { const yt = ytF(z), w = Math.max(0.02, hw(z) * (1 + 0.05 * smooth(95, 135, -z)) - 0.02); dpos.push(w, yt, z, -w, yt, z); });
  for (let i = 0; i < zs.length - 1; i++) { const a = i * 2, b = a + 2; didx.push(a, a + 1, b, a + 1, b + 1, b); }
  const d = new THREE.BufferGeometry(); d.setAttribute("position", new THREE.Float32BufferAttribute(dpos, 3)); d.setAttribute("uv", new THREE.Float32BufferAttribute(dpos.filter((_, k) => k % 3 !== 1).map((v, k) => v / (k % 2 ? 6 : 6)), 2)); d.setIndex(didx); d.computeVertexNormals();
  return [g, d]; }
// Rumpf-Textur 40 m × 28 m (y −10 … 18): Stahlplatten, Nieten-Nähte, Goldlinie, Rostspuren, Antifouling-Rot, Bullaugen
function hullTex(kind) { const tx = canvasTex(1024, 720, (c, w, h) => { const pm = h / 28, Y = (y) => (18 - y) * pm, emi = kind === "emi", bump = kind === "bump"; const r = mulberry32(5);
    c.fillStyle = emi ? "#000" : bump ? "#808080" : "#141417"; c.fillRect(0, 0, w, h);
    if (!emi) { if (!bump) { c.fillStyle = "#5e1c16"; c.fillRect(0, Y(0), w, h); const g = c.createLinearGradient(0, Y(0) - 30, 0, Y(0)); g.addColorStop(0, "rgba(60,30,20,0)"); g.addColorStop(1, "rgba(60,30,20,.5)"); c.fillStyle = g; c.fillRect(0, Y(0) - 30, w, 30); }
      // Plattengänge (horizontal) + Stöße (vertikal, versetzt)
      for (let y = -9; y < 18; y += 1.8) { c.fillStyle = bump ? "rgba(40,40,40,.9)" : "rgba(0,0,0,.55)"; c.fillRect(0, Y(y), w, 2); c.fillStyle = bump ? "rgba(200,200,200,.6)" : "rgba(255,255,255,.05)"; c.fillRect(0, Y(y) + 2, w, 1);
        const off = ((y + 9) / 1.8 | 0) % 2 ? 0 : 77; for (let x = off; x < w; x += 154) { c.fillStyle = bump ? "rgba(40,40,40,.9)" : "rgba(0,0,0,.45)"; c.fillRect(x, Y(y + 1.8), 2, 1.8 * pm); } }
      if (!bump) { c.fillStyle = "#c9a24a"; c.fillRect(0, Y(11.7), w, 3); for (let i = 0; i < 60; i++) { const x = r() * w, y0 = Y(2 + r() * 9); const g = c.createLinearGradient(0, y0, 0, y0 + 40 + r() * 60); g.addColorStop(0, "rgba(90,50,30,.28)"); g.addColorStop(1, "rgba(90,50,30,0)"); c.fillStyle = g; c.fillRect(x, y0, 2 + r() * 3, 100); }
        for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${r() * 0.05})`; c.fillRect(r() * w, r() * Y(0), 3, 3); } } }
    const rr = mulberry32(9); for (const y of [10.3, 8.1, 5.8, 3.5]) { let x = 10; while (x < w) { const grp = 2 + (rr() * 4 | 0); for (let k = 0; k < grp && x < w; k++, x += 20) { const on = rr() < 0.6; const cy = Y(y);
          if (bump) { c.fillStyle = "#b0b0b0"; c.beginPath(); c.arc(x, cy, 6.5, 0, 7); c.fill(); continue; }
          if (!emi) { c.fillStyle = "#3a3a3e"; c.beginPath(); c.arc(x, cy, 6.5, 0, 7); c.fill(); }
          c.beginPath(); c.arc(x, cy, 4.6, 0, 7); c.fillStyle = emi ? (on ? `hsl(${34 + rr() * 10},90%,${48 + rr() * 22}%)` : "#000") : (on ? "#e8c890" : "#0a0c10"); c.fill(); } x += 26 + rr() * 30; } } });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; }
const plankTex = (() => { const t = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(3); for (let x = 0; x < w; x += 16) { const l = 52 + r() * 10; c.fillStyle = `hsl(32,${28 + r() * 10}%,${l}%)`; c.fillRect(x, 0, 16, h); c.fillStyle = "rgba(40,28,18,.55)"; c.fillRect(x, 0, 1.5, h); for (let y = (r() * 200) | 0; y < h; y += 180 + r() * 120) c.fillRect(x, y, 16, 1.5);
      for (let k = 0; k < 18; k++) { c.fillStyle = `rgba(60,40,20,${r() * 0.12})`; c.fillRect(x + r() * 14, r() * h, 1, 20 + r() * 60); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const deckMat = (rx, ry) => { const t = plankTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffe2b8", emissiveIntensity: 0.32, roughness: 0.7, color: "#f0e2c8" }); LITM.push(m); return m; };
const deckWood = deckMat(1, 1), deckPale = deckMat(4, 4);
const hullM0 = new THREE.MeshStandardMaterial({ map: hullTex("col"), emissiveMap: hullTex("emi"), bumpMap: hullTex("bump"), bumpScale: 1.2, emissive: "#ffffff", emissiveIntensity: 1.25, roughness: 0.52, metalness: 0.25 }); LITM.push(hullM0); const hullM = hullM0;
const dk = (z) => 12 + sheer(z);
for (const [G, z0, z1] of [[F, -135, ZB], [A, ZB, 135]]) { const [g, d] = hullLoft(z0, z1, keelY, dk); G.add(new THREE.Mesh(g, hullM)); G.add(new THREE.Mesh(d, deckWood)); }
// Back (Vorschiff) und Poop (Achterdeck) als erhöhte Aufbauten mit Rumpfoptik
{ const [g, d] = hullLoft(-135, -108, dk, (z) => dk(z) + 3.4); F.add(new THREE.Mesh(g, hullM)); F.add(new THREE.Mesh(d, deckWood)); const [g2, d2] = hullLoft(106, 135, dk, (z) => dk(z) + 3.4); A.add(new THREE.Mesh(g2, hullM)); A.add(new THREE.Mesh(d2, deckWood)); }
// Name am Bug + Anker
{ const nt = canvasTex(1024, 128, (c) => { c.font = "700 92px Georgia, serif"; c.fillStyle = "#d8b860"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("T I T A N I C", 512, 68); });
  for (const s of [1, -1]) { const nm = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1), new THREE.MeshStandardMaterial({ map: nt, transparent: true, roughness: 0.4, metalness: 0.6 })); const z = -124; nm.position.set(s * (hw(z) * 1.04 + 0.06), dk(z) + 1.2, z); nm.rotation.y = s * (Math.PI / 2) + s * 0.32 * -1 * s * s; nm.rotation.y = s > 0 ? Math.PI / 2 - 0.3 : -Math.PI / 2 + 0.3; F.add(nm);
    const an = box(0.5, 2.6, 1.6, M("#1a1a1c", { metalness: 0.7, roughness: 0.4 }), 0.1); const za = -127; an.position.set(s * (hw(za) + 0.25), dk(za) - 3.5, za); an.rotation.y = s * 0.45; F.add(an); } }
// Aufbauten: weiße Farbe, Fenster mit Rahmen und Spiegelung, A-Deck mit Promenadenöffnungen
function supTex(kind, prom) { return canvasTex(512, 128, (c, w, h) => { const emi = kind === "emi"; const r = mulberry32(prom ? 12 : 8); c.fillStyle = emi ? "#000" : "#e9e4d8"; c.fillRect(0, 0, w, h);
    if (!emi) { for (let x = 0; x < w; x += 64) { c.fillStyle = "rgba(0,0,0,.06)"; c.fillRect(x, 0, 1.5, h); } c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, h - 5, w, 5); c.fillStyle = "rgba(120,90,60,.12)"; c.fillRect(0, h - 14, w, 9); }
    const n = prom ? 6 : 12; for (let i = 0; i < n; i++) { const ww = prom ? 62 : 22, hh = prom ? 66 : 42, x = i * (w / n) + (w / n - ww) / 2, y = prom ? 22 : 34; const on = r() < (prom ? 0.85 : 0.7);
      if (!emi) { c.fillStyle = "#8a8478"; c.fillRect(x - 3, y - 3, ww + 6, hh + 6); const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, on ? "#f4d8a0" : "#2a3340"); g.addColorStop(1, on ? "#c89850" : "#0c1018"); c.fillStyle = g; c.fillRect(x, y, ww, hh); c.fillStyle = "#6a645a"; c.fillRect(x + ww / 2 - 1, y, 2, hh); if (prom) c.fillRect(x, y + hh * 0.45, ww, 2); }
      else if (on) { c.fillStyle = `hsl(${34 + r() * 10},85%,${42 + r() * 20}%)`; c.fillRect(x, y, ww, hh); c.fillStyle = "#000"; c.fillRect(x + ww / 2 - 1, y, 2, hh); } } }); }
const SUP = { col: supTex("col", false), emi: supTex("emi", false), pcol: supTex("col", true), pemi: supTex("emi", true) };
function winMat(rx, ry, prom = false) { const a = (prom ? SUP.pcol : SUP.col).clone(), b = (prom ? SUP.pemi : SUP.emi).clone(); for (const t of [a, b]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; }
  const m = new THREE.MeshStandardMaterial({ map: a, emissiveMap: b, emissive: "#ffffff", emissiveIntensity: 1.0, roughness: 0.6 }); LITM.push(m); return m; }
function wblock(hx, y0, h, z0, z1, top = deckPale, prom = false) { const d = z1 - z0, side = winMat(d / 24, h / 3, prom), front = winMat(hx * 2 / 24, h / 3, prom);
  const b = new THREE.Mesh(new THREE.BoxGeometry(hx * 2, h, d), [side, side, top, top, front, front]); b.position.set(0, y0 + h / 2, (z0 + z1) / 2); half((z0 + z1) / 2).add(b); return b; }
// B/C-Deck (bündig mit dem Rumpf), A-Deck, Bootsdeck
wblock(13.7, 12, 4.5, -88, ZB); wblock(13.7, 12, 4.5, ZB, 95);
wblock(11.6, 16.5, 3, -78, ZB, deckPale, true); wblock(11.6, 16.5, 3, ZB, 66, deckPale, true);
const BD = 19.65; // Bootsdeck-Oberkante
for (const [z0, z1] of [[-78, ZB], [ZB, 66]]) { const s = box(25.2, 0.3, z1 - z0, [deckPale, deckPale, deckMat(25.2 / 6, (z1 - z0) / 6), deckPale, deckPale, deckPale]); s.position.set(0, BD - 0.15, (z0 + z1) / 2); half(z0).add(s); }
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
const iceM = new THREE.MeshStandardMaterial({ color: "#e4f0f6", roughness: 0.25, emissive: "#24485e", emissiveIntensity: 0.25, flatShading: true });
const ICE = []; { const r = mulberry32(61); for (let i = 0; i < 26; i++) { const s = 0.18 + r() * 0.42; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), iceM); const x = 2 + r() * 11, z = -107 + r() * 18; m.position.set(x, 12 + s * 0.5, z); m.rotation.set(r() * 3, r() * 3, r() * 3); F.add(m); ICE.push({ m, x, z, s, d: r() * 1.6, y0: 12 + s * 0.5 }); } }
// Leck im Rumpf (Steuerbord, unter Wasser)
const GASH = []; { const r = mulberry32(71); for (let z = -128; z < -74; z += 1.6) { const g = box(0.08, 0.18 + r() * 0.35, 1.5, M("#020203", { roughness: 1 })); const x = hw(z) + 0.04; const sl = (hw(z + 0.5) - hw(z - 0.5)); g.position.set(x, -4 + (r() - 0.5) * 1.2, z); g.rotation.y = -Math.atan(sl); g.rotation.x = (r() - 0.5) * 0.3; F.add(g); GASH.push({ g, z }); } }
// Notraketen (Weiß), Funken-Sterne
const ROCKETS = [T.sinkt + 0.35, T.rak + 0.05, T.rak + 0.8, T.fern + 0.2].map((t0, i) => { const trail = glow("#fff2d8", 3, 0.9); SEA.add(trail); const stars = []; for (let k = 0; k < 22; k++) { const s = glow("#fffaf0", 5, 1); SEA.add(s); stars.push(s); } return { t0, trail, stars, seed: 90 + i }; });
const rocketL = new THREE.PointLight("#f2f4ff", 0, 400, 1.2); SEA.add(rocketL);
// =====================================================================
// Eisberg(e)
// =====================================================================
// Realistischer Eisberg: 3D-fbm mit Graten, Klippen-Terrassen, Vertex-Farben (Schnee, blaues Gletschereis, nasse Wasserlinie)
const vhash = (x, y, z) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
function vnoise(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, k) => a + (b - a) * k; const c = (i, j, k) => vhash(xi + i, yi + j, zi + k);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1; }
const fbm3 = (x, y, z, o = 5) => { let a = 0.5, f = 1, s = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f, z * f); a *= 0.5; f *= 2.03; } return s; };
const ridge3 = (x, y, z) => { let a = 0.5, f = 1, s = 0; for (let i = 0; i < 4; i++) { s += a * (1 - Math.abs(vnoise(x * f + 9, y * f, z * f))); a *= 0.5; f *= 2.1; } return s; };
function bergGeo(seed, sx, sy, sz, det = 5) { const g = new THREE.SphereGeometry(1, det * 36, det * 22); const p = g.attributes.position; const o = seed * 7.3; const col = [];
  const cSnow = new THREE.Color("#eef4f8"), cIce = new THREE.Color("#7fa6bc"), cDeep = new THREE.Color("#3e6680"), cWet = new THREE.Color("#5a7686");
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let n = 1 + 0.38 * fbm3(x * 1.3 + o, y * 1.3, z * 1.3) + 0.18 * (ridge3(x * 2.2 + o, y * 2.2, z * 2.2) - 0.5);
    const peak = Math.max(0, 1 - Math.hypot(x - 0.25, z + 0.1) * 1.6); let yy = y * n; if (yy > 0) yy *= 0.75 + 0.9 * peak; else yy *= 1.5;
    let xx = x * n, zz = z * n; if (yy > 0.15) { const terr = Math.floor(yy * 6) / 6; yy = lerp(yy, terr, 0.1); } // Abbruchkanten
    p.setXYZ(i, xx * sx, yy * sy, zz * sz);
    const crev = clamp(0.5 - fbm3(x * 6 + o, y * 6, z * 6, 3) * 1.4); const top = clamp(y * 1.6 + 0.2); const c = cIce.clone().lerp(cDeep, crev * 0.7).lerp(cSnow, top * (1 - crev * 0.6));
    if (yy < 0.08 && yy > -0.12) c.lerp(cWet, 0.5); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }
const bergM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.0, emissive: "#1a3446", emissiveIntensity: 0.22 });
const bergMF = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: "#1a3446", emissiveIntensity: 0.3 });
const BERG = new THREE.Mesh(bergGeo(3, 11, 17, 14), bergM); SEA.add(BERG); const BERG0 = V(25.2, 2.5, -135);
const FARBERGS = [[620, 0, -900, 2.2], [-760, 0, -1300, 3], [1100, 0, 300, 2.6], [-1300, 0, 500, 3.4], [480, 0, 900, 1.6], [900, 0, -400, 1.2]].map(([x, y, z, s], i) => { const b = new THREE.Mesh(bergGeo(10 + i, 11 * s, 14 * s, 13 * s, 3), bergMF); b.position.set(x, 2, z); b.rotation.y = i; SEA.add(b); return b; });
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
const PLO = { seed: 41, lines: false, top: "#22304e", pants: "#3a3228", coatLen: 0.62, flatCap: "#6a4626", scarf: "#c0392b", hairStyle: "short", hair: "#6a3e1e", skin: "#efc2a1", shoe: "#1c1c20", scale: 0.62 };
const PSKIN = M("#efc2a1", { roughness: 0.6 });
const PL = makeBlock(PLO, SEA), PLV = makeBlock({ ...PLO, lifevest: true }, SEA);
// Liebespaar ganz vorne am Bug (sie vorne mit ausgebreiteten Armen, er hinter ihr)
const COUPLE = [makeBlock(period(600, "lady", { bonnet: undefined, top: "#e8dcc8", pants: "#e8dcc8", hair: "#a8642e", pearls: true, scale: 0.6 }), F), makeBlock(period(601, "rich", { topHat: undefined, coatLen: undefined, top: "#22222a", pants: "#22222a", hair: "#3a2214", scale: 0.68 }), F)];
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
// Treibende Menschen mit Schwimmwesten (die meisten erfrieren)
const FLOAT = []; { const r = mulberry32(61); for (let i = 0; i < 44; i++) { const k = r(); const c = makeBlock(period(500 + i, k < 0.45 ? "third" : k < 0.65 ? "lady" : k < 0.9 ? "rich" : "crew", { lifevest: true, topHat: undefined, bonnet: undefined }), SEA); FLOAT.push({ c, a: r() * 6.283, d: 3.2 + Math.pow(r(), 0.9) * 26, yaw: r() * 6.283, s: r() * 9, i }); } }
// =====================================================================
// Trümmer, Rettungsboote mit Laternen (fahren davon)
// =====================================================================
const DEBRIS = []; { const r = mulberry32(51); const geoB = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 110; i++) { const k = r(); let m; if (k < 0.3) { m = makeChair(); m.scale.setScalar(1.1); } else if (k < 0.6) { m = new THREE.Mesh(geoB, M("#efe9dc", { roughness: 0.9 })); m.scale.set(0.9, 0.22, 0.7); } else if (k < 0.85) { m = new THREE.Mesh(geoB, M(["#6a4a2a", "#5a3a22", "#8a6a44"][i % 3])); m.scale.set(0.4 + r() * 2.2, 0.2, 0.3 + r() * 0.5); } else { m = new THREE.Mesh(geoB, M("#3a2a1e")); m.scale.set(0.6, 0.6, 0.6); }
    SEA.add(m); DEBRIS.push({ m, a: r() * 6.283, d: 2 + r() * 30, ry: r() * 6.283, s: r() * 9, chair: k < 0.3 }); } }
const VIOLIN = new THREE.Group(); { const b = box(0.36, 0.12, 0.72, woodI, 0.05); VIOLIN.add(b); const n = box(0.08, 0.07, 0.6, darkI); n.position.z = 0.62; VIOLIN.add(n); } SEA.add(VIOLIN);
const ROWB = [makeBoat(10, 77), makeBoat(9, 78)]; ROWB.forEach((b) => { SEA.add(b); const l = glow("#ffc070", 2.2, 0.95); l.position.set(0, 1.9, 3.6); b.add(l); const p = box(0.05, 1.3, 0.05, M("#3a2a1a")); p.position.set(0, 1.0, 3.6); b.add(p); const lm = box(0.18, 0.24, 0.18, M("#ffd9a0", { emissive: "#ffb060", emissiveIntensity: 1.4 })); lm.position.set(0, 1.75, 3.6); b.add(lm); });

