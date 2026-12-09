// =================================================================== crystal chandelier
const CRYSTAL_VS = `varying vec3 vW;
void main() {
  #ifdef USE_INSTANCING
    vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  #else
    vec4 w = modelMatrix * vec4(position, 1.0);
  #endif
  vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const CRYSTAL_FS = `
uniform samplerCube tEnv; uniform sampler2D tShadow, tSpot; uniform mat4 uSpotMat; uniform vec3 uSunDir, uSunCol, uCandle; uniform float uSpark;
varying vec3 vW;
#include <packing>
void main() {
  vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.0) N = -N;
  vec3 R = reflect(-V, N);
  float fres = 0.05 + 0.95 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 env = textureCube(tEnv, R).rgb;
  vec4 sc = uSpotMat * vec4(vW, 1.0); vec3 s = sc.xyz / sc.w; vec3 beam = vec3(0.0);
  if (s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 && s.z < 1.0 && s.z - 0.001 < unpackRGBAToDepth(texture2D(tShadow, s.xy))) beam = texture2D(tSpot, s.xy).rgb * uSunCol;
  float sd = max(dot(R, -uSunDir), 0.0);
  float glint = pow(sd, 260.0) * 70.0 + pow(sd, 28.0) * 1.4;
  float cs = pow(max(dot(R, vec3(0.0, 1.0, 0.0)), 0.0), 8.0);                       // facets catching the candle light from below
  vec3 Nf = normalize(N + 0.85 * sin(vW * 41.0 + 1.7));                                   // pseudo-facets: tiny glints that twinkle as the view changes
  float g2 = pow(max(dot(reflect(-V, Nf), -uSunDir), 0.0), 90.0) * 14.0;
  float g3 = pow(max(dot(reflect(-V, Nf), normalize(vec3(0.0, 10.9, 0.0) - vW)), 0.0), 50.0) * 3.0;   // from the chandelier's own candles
  vec3 col = env * (0.3 + 1.7 * fres) + beam * (glint + g2) * uSpark + uCandle * (0.25 + 2.2 * cs + 5.0 * pow(cs, 14.0) + g3);
  gl_FragColor = vec4(col, clamp(0.2 + fres * 0.75 + dot(beam, vec3(0.4)) * (glint + g2) * 0.4 + cs * 0.3 + g3 * 0.3, 0.0, 1.0));
}`;

function buildChandelier(scene) {
  const cz = 0, B = new Geo(), drops = [];
  // suspension rod from the vault boss, with knops and a canopy
  B.add(new THREE.CylinderGeometry(0.022, 0.022, VA - 13.2, 8), TRS(0, (VA + 13.2) / 2, cz));
  for (let y = 15; y < VA - 1; y += 2.2) latheAt(B, [[0.03, 0], [0.09, 0.06], [0.11, 0.14], [0.09, 0.22], [0.03, 0.28]], 12, 0, y, cz);
  latheAt(B, [[0.03, 0], [0.12, 0.05], [0.3, 0.5], [0.5, 0.8], [0.6, 0.9], [0.6, 1.0], [0, 1.0]], 20, 0, VA - 1.0, cz);
  // central baluster
  latheAt(B, [[0, 9.75], [0.06, 9.78], [0.12, 9.9], [0.2, 10.05], [0.3, 10.2], [0.34, 10.4], [0.26, 10.6], [0.14, 10.75], [0.11, 10.9], [0.2, 11.1], [0.3, 11.3], [0.3, 11.45], [0.16, 11.65], [0.1, 11.8], [0.14, 12.0], [0.2, 12.2], [0.16, 12.4], [0.08, 12.6], [0.06, 12.9], [0.1, 13.0], [0.1, 13.1], [0.03, 13.2]], 24, 0, 0, cz);
  const ring = (R, y, r) => B.add(new THREE.TorusGeometry(R, r, 8, 72), TRS(0, y, cz, Math.PI / 2));
  ring(2.0, 10.95, 0.034); ring(2.0, 10.82, 0.02); ring(0.78, 12.5, 0.022); ring(1.3, 11.75, 0.018);
  ring(1.45, 11.6, 0.028); ring(1.45, 11.5, 0.016);                      // second ring
  for (let k = 0; k < 24; k++) { const a = k * TAU / 24; B.add(new THREE.SphereGeometry(0.045, 8, 6), TRS(Math.cos(a) * 2.0, 10.95, cz + Math.sin(a) * 2.0)); }
  const arm = (n, y0, R, y1, ph, dropS) => {
    const tips = [];
    for (let k = 0; k < n; k++) {
      const a = ph + k * TAU / n, c = Math.cos(a), s = Math.sin(a), tx = c * R, tz = cz + s * R;
      const pts = [[0.18, y0], [0.55, y0 - 0.22], [R * 0.55, y0 - 0.3], [R - 0.32, y0 - 0.02], [R, y1]].map(([r, y]) => V3(c * r, y, cz + s * r));
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.024, 7));
      B.add(new THREE.TorusGeometry(0.09, 0.014, 6, 14), TRS(c * R * 0.55, y0 - 0.2, cz + s * R * 0.55, 0, -a, 0));   // scroll at the elbow
      latheAt(B, [[0.02, 0], [0.1, 0.012], [0.11, 0.03], [0.05, 0.04], [0.035, 0.09], [0.03, 0.09]], 12, tx, y1, tz);
      GEO.wax.add(new THREE.CylinderGeometry(0.026, 0.028, 0.3, 8), TRS(tx, y1 + 0.24, tz));
      FLAMES.push([tx, y1 + 0.39, tz, 1.5]);
      drops.push([tx, y1 - 0.06, tz, dropS]); drops.push([tx, y1 - 0.17, tz, 0.22]);
      tips.push([tx, y1 - 0.06, tz]);
    }
    return tips;
  };
  const low = arm(12, 10.35, 2.25, 10.75, 0, 1.0), up = arm(8, 11.75, 1.4, 12.15, TAU / 16, 0.7);
  // bead swags between neighbouring arms, drops under the rings
  const swag = (tips, sag, nb) => { for (let k = 0; k < tips.length; k++) { const a = tips[k], b = tips[(k + 1) % tips.length]; for (let i = 1; i < nb; i++) { const t = i / nb; drops.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t), 0.22]); } } };
  swag(low, 0.42, 16); swag(up, 0.3, 12);
  for (let k = 0; k < 32; k++) { const a = (k + 0.5) * TAU / 32, x = Math.cos(a) * 2.0, z = cz + Math.sin(a) * 2.0; drops.push([x, 10.76, z, 0.22]); drops.push([x, 10.66, z, 0.22]); drops.push([x, 10.5, z, 1.25]); }
  for (let k = 0; k < 16; k++) { const a = k * TAU / 16, x = Math.cos(a) * 1.45, z = cz + Math.sin(a) * 1.45, b = a + TAU / 16, x2 = Math.cos(b) * 2.0, z2 = cz + Math.sin(b) * 2.0; drops.push([x, 11.42, z, 0.22]); drops.push([x, 11.3, z, 1.1]); for (let j = 1; j < 7; j++) { const t = j / 7; drops.push([lerp(x, x2, t), lerp(11.42, 10.9, t) - 0.3 * 4 * t * (1 - t), lerp(z, z2, t), 0.22]); } }
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8, x = Math.cos(a) * 0.4, z = cz + Math.sin(a) * 0.4; drops.push([x, 10.02, z, 0.22]); drops.push([x, 9.9, z, 1.3]); }
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6, x = Math.cos(a) * 0.78, z = cz + Math.sin(a) * 0.78; drops.push([x, 12.42, z, 0.9]); }
  // materials
  const crt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cubeCam = new THREE.CubeCamera(0.3, 120, crt); cubeCam.position.set(0, 11.2, cz); scene.add(cubeCam);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9ae5c, metalness: 1, roughness: 0.3, envMap: crt.texture, envMapIntensity: 1.0 });
  latheAt(B, [[0.02, 0], [0.12, 0.02], [0.16, 0.08], [0.1, 0.12], [0.02, 0.12]], 12, 0, 9.76, cz);
  const brass = new THREE.Mesh(B.build(), brassMat); brass.castShadow = true; brass.receiveShadow = true; scene.add(brass);
  const cu = { tEnv: { value: crt.texture }, tShadow: { value: null }, tSpot: { value: L.atlas.texture }, uSpotMat: { value: L.sun.shadow.matrix }, uSunDir: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color(0, 0, 0) }, uCandle: { value: new THREE.Color(0, 0, 0) }, uSpark: { value: 1 } };
  const crystalMat = new THREE.ShaderMaterial({ vertexShader: CRYSTAL_VS, fragmentShader: CRYSTAL_FS, uniforms: cu, transparent: true });
  const im = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), crystalMat, drops.length);
  drops.forEach(([x, y, z, s], i) => im.setMatrixAt(i, TRS(x, y, z, 0, i * 0.7, 0, 0.042 * s, 0.105 * s, 0.042 * s)));
  im.frustumCulled = false; scene.add(im);
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.27, 1), crystalMat); ball.position.set(0, 9.52, cz); scene.add(ball);
  // candle light, placed between the tiers so the lower body throws a soft shadow on the floor below
  const light = new THREE.PointLight(0xffb060, 0, 36, 2); light.position.set(0, 12.0, cz);
  light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.camera.near = 0.4; light.shadow.camera.far = 36; light.shadow.bias = -0.006; light.shadow.normalBias = 0.03; light.shadow.radius = 5;
  light.shadow.autoUpdate = false; light.shadow.needsUpdate = true; scene.add(light);
  const group = [brass, im, ball];
  const capture = (renderer) => { for (const o of group) o.visible = false; cubeCam.update(renderer, scene); for (const o of group) o.visible = true; crt.texture.needsPMREMUpdate = true; };
  return { brass, im, ball, light, cu, capture, group, crt };
}
