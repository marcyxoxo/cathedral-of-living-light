// =================================================================== sun projector, glow, candles, dust
const L = {};                                   // shared light / render state
const SUN = { az: 45 * Math.PI / 180, el: 26 * Math.PI / 180, dist: 2400 };   // far away, so the rays are parallel like real sunlight
const ATLAS = [8192, 4096], SHADOW = [4096, 2048];   // sun atlas (colour) and shadow map sizes; 2:1 like the building seen from the sun
const sunTravel = (az, el) => V3(-Math.cos(el) * Math.cos(az), -Math.sin(el), Math.cos(el) * Math.sin(az));

function makeLights(scene) {
  // One far spot light stands in for the sun. Its shadow camera covers the whole building, and its map is an atlas of
  // every sunlit window's stained-glass texture, rendered through that same camera, so colour on the floor matches the glass.
  const sun = new THREE.SpotLight(0xffffff, 0, 0, 0.3, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(SHADOW[0], SHADOW[1]); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.1; sun.shadow.radius = 2.5;
  sun.shadow.camera.near = SUN.dist - 80; sun.shadow.camera.far = SUN.dist + 80;
  scene.add(sun, sun.target);
  const atlas = new THREE.WebGLRenderTarget(ATLAS[0], ATLAS[1], { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  sun.map = atlas.texture;
  Object.assign(L, { sun, atlas, atlasScene: new THREE.Scene(), dir: sunTravel(SUN.az, SUN.el), glow: [] });
  const pl = (x, y, z, col, dist, decay, group, k) => { const l = new THREE.PointLight(col, 0, dist, decay); l.position.set(x, y, z); scene.add(l); L.glow.push({ l, group, k }); return l; };
  // diffuse glow of the bright glass on the stone around it
  pl(SUN_SIDE * (WX0 - 1.4), 22, -Z0 * 0.5, 0xffd9a0, 36, 1.5, 'sun', 1); pl(SUN_SIDE * (WX0 - 1.4), 22, Z0 * 0.5, 0xffd9a0, 36, 1.5, 'sun', 1);
  pl(0, 17, ZE - 2.5, 0xffe2b8, 30, 1.5, 'sun', 0.9); pl(SUN_SIDE * (NX + AX) / 2, 6, 0, 0xffd9a0, 24, 1.5, 'sun', 0.7);
  pl(-SUN_SIDE * (WX0 - 1.4), 22, 0, 0x7f9fd8, 40, 1.5, 'sky', 1);
  // candlelight
  for (const sg of [-1, 1]) for (const i of [3, 8]) pl(sg * (NX + 1.75), 2.0, ZE + i * BAY, 0xffb878, 12, 2, 'candle', 1);
  pl(0, 2.7, -Z0 - 1.6, 0xffb878, 9, 2, 'candle', 0.8);
  pl(0, 4.8, Z0 - 2.4, 0xffc890, 18, 2, 'candle', 1.3);                 // lantern light on the west door
  L.hemi = new THREE.HemisphereLight(0x8fa3c8, 0x3a2a1c, 0.5); scene.add(L.hemi);
}
// aim the sun and fit its frustum to the building
function placeSun(az, el) {
  const d = sunTravel(az, el), right = new THREE.Vector3().crossVectors(d, V3(0, 1, 0)).normalize(), upv = new THREE.Vector3().crossVectors(right, d).normalize();
  const bb = [[-AX - AWT - 0.1, AX + AWT + 0.1], [0, VA + 0.7], [ZE - WX0 - WT - 1, Z0 + 1.7]]; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (const x of bb[0]) for (const y of bb[1]) for (const z of bb[2]) { const p = V3(x, y, z), u = p.dot(right), v = p.dot(upv); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const sun = L.sun;
  { let n = 1e9, f = -1e9; for (const x of bb[0]) for (const y of bb[1]) for (const z of bb[2]) { const w = V3(x, y, z).dot(d); n = Math.min(n, w); f = Math.max(f, w); } sun.shadow.camera.near = SUN.dist + n - 4; sun.shadow.camera.far = SUN.dist + f + 4; }      // depth fitted to the building
  sun.target.position.copy(right).multiplyScalar((u0 + u1) / 2).addScaledVector(upv, (v0 + v1) / 2);
  sun.position.copy(sun.target.position).addScaledVector(d, -SUN.dist);
  sun.angle = Math.atan(Math.max(u1 - u0, v1 - v0) / 2 / (SUN.dist - 36)) * 1.02;
  sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); sun.shadow.updateMatrices(sun);
  L.dir = d;
}
function renderAtlas(renderer) {
  const prev = renderer.getRenderTarget(), nu = renderer.shadowMap.needsUpdate;
  renderer.shadowMap.needsUpdate = false;                 // this pass has no lights; don't let it consume the pending shadow update
  renderer.setRenderTarget(L.atlas); renderer.setClearColor(0x000000, 1); renderer.clear();
  renderer.render(L.atlasScene, L.sun.shadow.camera);
  renderer.setRenderTarget(prev); renderer.shadowMap.needsUpdate = nu;
}

const flameU = { value: 0 };
function makeFlames(scene) {
  const N = FLAMES.length, geo = latheGeo([[0, 0], [0.011, 0.01], [0.015, 0.028], [0.011, 0.055], [0.004, 0.08], [0, 0.095]], 8), ph = new Float32Array(N), r = rng(9);
  for (let i = 0; i < N; i++) ph[i] = r();
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(ph, 1));
  const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(5.0, 2.6, 0.8) });
  fm.onBeforeCompile = sh => {           // slow, subtle flicker: each flame has its own phase
    sh.uniforms.uTime = flameU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPhase; uniform float uTime; varying float vFlick;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n float fl = sin( uTime * 7.0 + aPhase * 6.283 ) * sin( uTime * 3.1 + aPhase * 12.0 ); vFlick = 0.86 + 0.14 * fl; transformed.y *= 1.0 + 0.12 * fl; transformed.x += 0.006 * sin( uTime * 9.0 + aPhase * 40.0 );');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFlick;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vFlick;');
  };
  const im = new THREE.InstancedMesh(geo, fm, N);
  FLAMES.forEach(([x, y, z, s], i) => im.setMatrixAt(i, TRS(x, y, z, 0, 0, 0, s, s, s)));
  im.frustumCulled = false; scene.add(im);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,225,160,1)'); gr.addColorStop(0.22, 'rgba(255,150,60,0.42)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(FLAMES.flatMap(f => [f[0], f[1] + 0.05 * f[3], f[2]]), 3)); pg.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  const pm = new THREE.PointsMaterial({ map: canvasTex(cv, true), size: 0.42, sizeAttenuation: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(0.95, 0.58, 0.32) });
  pm.onBeforeCompile = sh => {
    sh.uniforms.uTime = flameU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPhase; uniform float uTime; varying float vFlick;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vFlick = 0.84 + 0.16 * sin( uTime * 7.0 + aPhase * 6.283 ) * sin( uTime * 3.1 + aPhase * 12.0 ); gl_PointSize *= 0.9 + 0.1 * vFlick;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFlick;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vFlick;');
  };
  const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; scene.add(pts);
  return { im, pts, pm };
}
// sparse dust, lit only where it drifts through a sun beam
function makeDust(scene) {
  const N = 3600, pos = new Float32Array(N * 3), seed = new Float32Array(N), r = rng(77);
  for (let i = 0; i < N; i++) { pos[i * 3] = (r() * 2 - 1) * (AX - 0.5); pos[i * 3 + 1] = 0.3 + r() * r() * (VA - 1); pos[i * 3 + 2] = ZE - WX0 + r() * (Z0 + 1 - ZE + WX0); seed[i] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSpotMat: { value: L.sun.shadow.matrix }, tShadow: { value: null }, tSpot: { value: L.atlas.texture }, uSun: { value: new THREE.Color(0, 0, 0) }, uScale: { value: 1000 } },
    vertexShader: `attribute float aSeed; uniform mat4 uSpotMat; uniform sampler2D tShadow, tSpot; uniform float uTime, uScale; uniform vec3 uSun; varying vec3 vCol;
      #include <packing>
      void main() {
        vec3 p = position; float t = uTime * 0.05 + aSeed * 40.0;
        p.x += sin(t * 1.3 + aSeed * 17.0) * 0.35; p.y += sin(t * 0.9 + aSeed * 31.0) * 0.25; p.z += cos(t * 1.1 + aSeed * 23.0) * 0.35;
        vec4 sc = uSpotMat * vec4(p, 1.0); vec3 s = sc.xyz / sc.w; vec3 c = vec3(0.0);
        if (s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 && s.z < 1.0 && s.z - 0.0008 < unpackRGBAToDepth(texture2D(tShadow, s.xy))) c = texture2D(tSpot, s.xy).rgb;
        vCol = c * uSun;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.0, uScale * (0.012 + 0.02 * aSeed) / -mv.z);
      }`,
    fragmentShader: `varying vec3 vCol; void main() { float a = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5)); gl_FragColor = vec4(vCol * a, 1.0); }`,
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
  return pts;
}
