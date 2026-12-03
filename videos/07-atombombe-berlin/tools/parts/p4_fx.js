
// =====================================================================
// Effekte: Feuerball, Atompilz, Druckwelle/Staub, Trümmer
// =====================================================================
const NOISE = `
  vec3 hash3(vec3 p){ p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))); return -1.+2.*fract(sin(p)*43758.5453123); }
  float noise(vec3 p){ vec3 i=floor(p), f=fract(p); vec3 u=f*f*(3.-2.*f);
    return mix(mix(mix(dot(hash3(i),f),dot(hash3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(hash3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(hash3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
               mix(mix(dot(hash3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(hash3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(hash3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(hash3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z); }
  float fbm(vec3 p){ float a=0.5, s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.03; a*=0.5; } return s; }`;
function LD(o) { o.vertexShader = "#include <common>\n#include <logdepthbuf_pars_vertex>\n" + o.vertexShader; const i = o.vertexShader.lastIndexOf("}"); o.vertexShader = o.vertexShader.slice(0, i) + "\n#include <logdepthbuf_vertex>\n}" + o.vertexShader.slice(i + 1);
  o.fragmentShader = "#include <logdepthbuf_pars_fragment>\n" + o.fragmentShader.replace("void main(){", "void main(){\n#include <logdepthbuf_fragment>\n"); return o; }
const FB = V(0, 520, 0);
const fbU = { time: { value: 0 }, heat: { value: 1 }, bright: { value: 1 } };
const fireball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial(LD({ uniforms: fbU, fog: false, toneMapped: false,
  vertexShader: NOISE + `uniform float time; varying vec3 vN; varying vec3 vP; varying float vD; varying vec3 vV;
    void main(){ vec3 p=position; float d=fbm(p*2.2+vec3(0.,-time*0.35,0.)); vD=d; p*=1.+d*0.12; vP=position; vec4 w=modelMatrix*vec4(p,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform float time, heat, bright; varying vec3 vN; varying vec3 vP; varying float vD; varying vec3 vV;
    void main(){ float n=fbm(vP*3.5+vec3(time*0.2,-time*0.5,0.))*0.5+0.5; float fr=pow(1.-max(dot(vN,vV),0.),2.);
      float k=clamp(heat*1.05 - (1.-n)*0.75 + fr*0.1, 0., 1.);
      vec3 smoke=vec3(0.12,0.05,0.04), red=vec3(0.75,0.13,0.03), ora=vec3(1.5,0.55,0.1), wht=vec3(2.3,2.0,1.6);
      vec3 c = k<0.33 ? mix(smoke,red,k/0.33) : k<0.66 ? mix(red,ora,(k-0.33)/0.33) : mix(ora,wht,(k-0.66)/0.34);
      gl_FragColor=vec4(c*bright,1.); }` })));
fireball.position.copy(FB); fireball.visible = false; CITY.add(fireball);
const fbGlow = glow("#ffcc88", 1, 1); fbGlow.position.copy(FB); CITY.add(fbGlow);
// Puff-Wolken (instanziert, eigener Shader) – Atompilz, Bodenstaub, Staubwand
const puffU = { time: { value: 0 }, glowY: { value: 0 }, glowR: { value: 1 }, glowK: { value: 1 }, tint: { value: new THREE.Color("#8a7a70") }, lightDir: { value: V(0.3, 0.8, 0.4).normalize() } };
function puffMat(extra = {}) { const u = THREE.UniformsUtils.clone(puffU); Object.assign(u, extra); return new THREE.ShaderMaterial(LD({ uniforms: u, fog: false, toneMapped: false,
  vertexShader: NOISE + `uniform float time; varying vec3 vW; varying vec3 vN; varying float vS;
    void main(){ vec3 p=position; float d=noise(p*2.7+vec3(float(gl_InstanceID)*1.7, time*0.2, 0.)); p*=1.+d*0.28; vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix*instanceMatrix)*normal); vS=d;
      gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform vec3 tint; uniform vec3 lightDir; uniform float glowY, glowR, glowK; varying vec3 vW; varying vec3 vN; varying float vS;
    void main(){ float l=0.35+0.65*max(dot(normalize(vN),lightDir),0.); vec3 c=tint*l*(0.8+vS*0.6);
      float g=glowK*clamp(1.-(vW.y-glowY)/glowR,0.,1.); g=g*g; c+=vec3(2.6,0.9,0.22)*g*(0.6+vS);
      gl_FragColor=vec4(c,1.); }` })); }
const PUFFG = new THREE.IcosahedronGeometry(1, 2);
// Atompilz: Stamm + Kappe (Torus) + Kappe-Oberseite
const MUSH_N = 420; const mushM = puffMat(); const mush = new THREE.InstancedMesh(PUFFG, mushM, MUSH_N); mush.frustumCulled = false; mush.visible = false; CITY.add(mush);
const mushP = []; { const r = mulberry32(17); for (let i = 0; i < MUSH_N; i++) { const kind = i < 150 ? 0 : i < 360 ? 1 : 2; mushP.push({ kind, a: r() * 6.283, b: r() * 6.283, h: r(), s: 0.6 + r() * 0.7, sp: 0.3 + r() * 0.5 }); } }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(1, 1, 1), _p = V(0, 0, 0);
function updateMush(u, t) { // u: 0 (Feuerball steigt) … 1 (Pilz 20 km)
  const Hc = lerp(2200, 16500, ease.out(u)), R = lerp(900, 6800, ease.out(u)), rr = lerp(650, 2600, ease.out(u)), stemR = lerp(260, 1300, u);
  mushP.forEach((p, i) => { let x, y, z, s;
    if (p.kind === 0) { const hh = p.h * (Hc - rr * 0.6); const sw = stemR * (0.6 + 0.5 * (1 - p.h)) ; const a = p.a + t * 0.15 * p.sp; x = Math.cos(a) * sw * 0.6; z = Math.sin(a) * sw * 0.6; y = hh + 80; s = sw * 0.75 * p.s; }
    else if (p.kind === 1) { const a = p.a + t * 0.03; const b = p.b - t * 0.5 * p.sp; const rad = R + Math.cos(b) * rr * 0.8; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = Hc + Math.sin(b) * rr * 0.75; s = rr * 0.55 * p.s; }
    else { const a = p.a, d = Math.sqrt(p.h) * R; x = Math.cos(a) * d; z = Math.sin(a) * d; y = Hc + rr * 0.65 + (1 - p.h) * rr * 0.3; s = rr * 0.6 * p.s; }
    _p.set(x, y, z); _s.setScalar(s); _m.compose(_p, _q, _s); mush.setMatrixAt(i, _m); });
  mush.instanceMatrix.needsUpdate = true; mushM.uniforms.glowY.value = Hc - rr; mushM.uniforms.glowR.value = rr * 2.2; mushM.uniforms.glowK.value = lerp(1.3, 0.55, u); mushM.uniforms.time.value = t;
}
// Bodenstaub-Ring (Druckwelle am Boden) um das Zentrum
const RING_N = 260; const ringM = puffMat({ tint: { value: new THREE.Color("#6a5a50") } }); const dustRing = new THREE.InstancedMesh(PUFFG, ringM, RING_N); dustRing.frustumCulled = false; dustRing.visible = false; CITY.add(dustRing);
function updateRing(R, H, t, cx = 0, cz = 0) { const r = mulberry32(3); for (let i = 0; i < RING_N; i++) { const a = i / RING_N * 6.283 + r() * 0.02; const rr = R * (0.97 + r() * 0.06); const s = H * (0.5 + r() * 0.6); _p.set(cx + Math.cos(a) * rr, s * 0.6, cz + Math.sin(a) * rr); _s.setScalar(s); _m.compose(_p, _q, _s); dustRing.setMatrixAt(i, _m); } dustRing.instanceMatrix.needsUpdate = true; ringM.uniforms.glowY.value = -1e5; ringM.uniforms.time.value = t; }
// Staubwand (lokal in der Straße)
const WALL_N = 160; const wallM = puffMat({ tint: { value: new THREE.Color("#8c7464") } }); const dustWall = new THREE.InstancedMesh(PUFFG, wallM, WALL_N); dustWall.frustumCulled = false; dustWall.visible = false; CITY.add(dustWall);
const wallP = []; { const r = mulberry32(23); for (let i = 0; i < WALL_N; i++) wallP.push([r(), r(), r(), r()]); }
function updateWall(x, zc, width, height, t, dir = -1) { wallP.forEach(([a, b, c, d], i) => { const s = 5 + c * 9; _p.set(x - dir * b * 30 + Math.sin(t * 3 + i) * 1.5, s * 0.5 + d * height, zc + (a - 0.5) * width); _s.setScalar(s * (1 + b * 0.6)); _m.compose(_p, _q, _s); dustWall.setMatrixAt(i, _m); }); dustWall.instanceMatrix.needsUpdate = true; wallM.uniforms.glowY.value = 0; wallM.uniforms.glowR.value = 25; wallM.uniforms.glowK.value = 0.5; wallM.uniforms.time.value = t; wallM.uniforms.lightDir.value.set(1, 0.6, 0).normalize(); }
// Trümmer-Partikel (kleine Kästen)
const DEB_N = 260; const debris = new THREE.InstancedMesh(UBOX, M("#5a4a40", { emissive: "#ff6a20", emissiveIntensity: 0.25 }), DEB_N); debris.frustumCulled = false; debris.visible = false; CITY.add(debris);
const debP = []; { const r = mulberry32(31); for (let i = 0; i < DEB_N; i++) debP.push([r(), r(), r(), r(), r()]); }
function updateDebris(origin, dir, dt, spread = 20, speed = 60) { const e = new THREE.Euler(); debP.forEach(([a, b, c, d, f], i) => { const tt = Math.max(0, dt - f * 0.4); const v = speed * (0.6 + a * 0.8);
  _p.set(origin.x + dir.x * v * tt + (b - 0.5) * spread, Math.max(0.2, origin.y + (c * 25) * tt - 4.9 * tt * tt + d * 10), origin.z + dir.z * v * tt + (b - 0.5) * spread * 2.5 + (c - 0.5) * spread);
  e.set(tt * (3 + a * 6), tt * (2 + b * 5), 0); _q.setFromEuler(e); _s.set(0.3 + a * 1.2, 0.2 + b * 0.8, 0.3 + c); _m.compose(_p, _q, _s); debris.setMatrixAt(i, _m); }); _q.identity(); debris.instanceMatrix.needsUpdate = true; }
// Rauch (aufsteigend, Kiez)
const SMK_N = 120; const smkM = puffMat({ tint: { value: new THREE.Color("#3a3438") } }); const smoke = new THREE.InstancedMesh(PUFFG, smkM, SMK_N); smoke.frustumCulled = false; smoke.visible = false; CITY.add(smoke);
function updateSmoke(t, t0) { const dt = Math.max(0, t - t0); const r = mulberry32(41); for (let i = 0; i < SMK_N; i++) { const tr = KTREES[Math.floor(r() * KTREES.length)]; const life = (dt * (0.5 + r() * 0.6) + r()) % 1.6; const s = (0.6 + life * 2.2) * clamp(dt * 1.5); _p.set(tr.x + (r() - 0.5) * 2 + life * 1.2, 6 + life * 9, tr.z + (r() - 0.5) * 2); _s.setScalar(s); _m.compose(_p, _q, _s); smoke.setMatrixAt(i, _m); } smoke.instanceMatrix.needsUpdate = true; smkM.uniforms.glowY.value = 4; smkM.uniforms.glowR.value = 8; smkM.uniforms.glowK.value = 0.6; smkM.uniforms.time.value = t; }
// Feuerball-Verlauf über die Timeline (v2: Explosion direkt nach der Panik)
function fireState(t) {
  if (t < T.blitz) return { on: false, r: 0, heat: 1, light: 0 };
  const dt = t - T.blitz;
  const r = 70 + 880 * ease.out(clamp(dt / 2.4));
  const heat = dt < 1.4 ? 1 : lerp(1, 0.62, smooth(T.blitz + 1.4, T.hitze, t)) - 0.25 * smooth(T.hitze, T.pilz, t);
  return { on: true, r, heat, light: 1 + 9 * Math.exp(-dt * 3) };
}
// ---------- Die Bombe: fällt ab „nach oben" bis zur Explosion über dem Turm ----------
const BOMB = new THREE.Group(); CITY.add(BOMB); BOMB.visible = false;
{ const k = 5.5; const bm = M("#4a5040", { metalness: 0.55, roughness: 0.4 }), dark = M("#22251e", { metalness: 0.5, roughness: 0.5 });
  const body = cyl(1.5 * k, 1.5 * k, 6 * k, bm, 24); BOMB.add(body);
  const nose = sph(1.5 * k, bm, 24); nose.scale.set(1, 1.3, 1); nose.position.y = -3 * k; BOMB.add(nose);
  const tail = cyl(1.5 * k, 0.6 * k, 2.6 * k, bm, 24); tail.position.y = 4.3 * k; BOMB.add(tail);
  for (const y of [-1.2, 1.4]) { const b = cyl(1.53 * k, 1.53 * k, 0.45 * k, NEON("#ffd21a", 1.1), 24); b.position.y = y * k; BOMB.add(b); }
  for (let i = 0; i < 4; i++) { const f = box(0.12 * k, 2.2 * k, 2.4 * k, dark); const a = i * Math.PI / 2; f.position.set(Math.sin(a) * 1.4 * k, 5.4 * k, Math.cos(a) * 1.4 * k); f.rotation.y = a; BOMB.add(f); }
  const ring = cyl(1.9 * k, 1.9 * k, 0.5 * k, dark, 24); ring.position.y = 6.4 * k; BOMB.add(ring);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(1.52 * k, 1.52 * k, 6 * k, 12)), lineMat("#ff3355")); BOMB.add(edge);
  const blink = glow("#ff2a2a", 60, 0.9); blink.position.y = -1 * k; BOMB.add(blink); BOMB.userData.blink = blink;
  const halo = glow("#ffb0a0", 260, 0.25); BOMB.add(halo); BOMB.userData.halo = halo; }
const BOMB0 = V(-120, 1500, -70);
function bombPos(t) { const t0 = T.hoch - 1.2; const u = clamp((t - t0) / (T.blitz - t0)); const e = 0.55 * u + 0.45 * u * u; return BOMB0.clone().lerp(FB, e); }
function updateBomb(t) { const p = bombPos(t); BOMB.position.copy(p); const v = FB.clone().sub(BOMB0).normalize(); BOMB.quaternion.setFromUnitVectors(V(0, -1, 0), v); BOMB.rotateY(t * 0.6);
  BOMB.userData.blink.material.opacity = (Math.sin(t * 14) > 0 ? 0.95 : 0.25); }
