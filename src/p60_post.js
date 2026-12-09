// =================================================================== render pipeline: reflection, scene, volumetric light, bloom, grade
const FS_VS = `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const mkPass = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: FS_VS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });

// ray-marched single scattering: each step is tested against the sun's shadow map and tinted by the stained-glass atlas
const VOL_FRAG = `
#define N 64
uniform sampler2D tDepth, tShadow, tSpot; uniform mat4 uInvProj, uCamWorld, uSpotMat; uniform vec3 uCamPos, uSunDir, uSunCol; uniform vec2 uWall; uniform float uFall, uG, uMaxDist;
varying vec2 vUv;
#include <packing>
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  float d = texture2D(tDepth, vUv).x;
  vec4 vp = uInvProj * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vp.xyz /= vp.w;
  vec3 wp = (uCamWorld * vec4(vp.xyz, 1.0)).xyz;
  vec3 ray = wp - uCamPos; float dist = length(ray); vec3 dir = ray / max(dist, 1e-4);
  float sl = min(dist, uMaxDist) / float(N), t = sl * ign(gl_FragCoord.xy);
  float g = uG, ph = (1.0 - g * g) / (12.566 * pow(1.0 + g * g - 2.0 * g * dot(uSunDir, -dir), 1.5));
  vec3 acc = vec3(0.0);
  for (int i = 0; i < N; i++) {
    vec3 p = uCamPos + dir * (t + sl * float(i));
    vec4 sc = uSpotMat * vec4(p, 1.0); vec3 s = sc.xyz / sc.w;
    if (s.x > 0.002 && s.x < 0.998 && s.y > 0.002 && s.y < 0.998 && s.z > 0.0 && s.z < 1.0) {
      if (s.z - 0.0008 < unpackRGBAToDepth(textureLod(tShadow, s.xy, 0.0))) {
        float tin = min((uWall.x - p.x) / -uSunDir.x, (p.z - uWall.y) / uSunDir.z);       // distance travelled since the glass
        { vec3 c = textureLod(tSpot, s.xy, 3.0).rgb; acc += mix(c, vec3(dot(c, vec3(0.3, 0.5, 0.2))), 0.3) * exp(-uFall * max(tin, 0.0)); }
      }
    }
  }
  gl_FragColor = vec4(acc * uSunCol * ph * sl, -vp.z);
}`;
const PRE_FRAG = `uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr; varying vec2 vUv;
void main() {
  vec3 c = (texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb) * 0.25;
  c = min(c, vec3(30.0)); float br = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * max(br - uThr, 0.0) / max(br, 1e-4), 1.0);
}`;
const BLUR_FRAG = `uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
void main() {
  vec4 c = texture2D(tSrc, vUv) * 0.2270270270;
  c += (texture2D(tSrc, vUv + uDir * 1.3846153846) + texture2D(tSrc, vUv - uDir * 1.3846153846)) * 0.3162162162;
  c += (texture2D(tSrc, vUv + uDir * 3.2307692308) + texture2D(tSrc, vUv - uDir * 3.2307692308)) * 0.0702702703;
  gl_FragColor = c;
}`;
const COPY_FRAG = `uniform sampler2D tSrc; varying vec2 vUv; void main() { gl_FragColor = texture2D(tSrc, vUv); }`;
// depth-aware separable blur of the half-resolution light shafts
const VBLUR_FRAG = `uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
void main() {
  vec4 c = texture2D(tSrc, vUv); float d0 = c.a, w = 0.227; vec3 acc = c.rgb * w;
  for (int i = 1; i <= 3; i++) {
    float k = i == 1 ? 0.194 : (i == 2 ? 0.121 : 0.054);
    for (int s = -1; s <= 1; s += 2) { vec4 t = texture2D(tSrc, vUv + uDir * float(i * s)); float ww = k * exp(-abs(t.a - d0) / (0.05 * d0 + 0.05)); acc += t.rgb * ww; w += ww; }
  }
  gl_FragColor = vec4(acc / w, d0);
}`;
// screen-space ambient occlusion from the depth buffer (half resolution, blurred with the same depth-aware filter)
const AO_FRAG = `
uniform sampler2D tDepth; uniform mat4 uInvProj; uniform vec2 uTexel; uniform float uRadius, uProj, uIntensity; varying vec2 vUv;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec3 vpos(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 v = uInvProj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
void main() {
  vec3 P = vpos(vUv), Pr = vpos(vUv + vec2(uTexel.x, 0.0)), Pl = vpos(vUv - vec2(uTexel.x, 0.0)), Pu = vpos(vUv + vec2(0.0, uTexel.y)), Pd = vpos(vUv - vec2(0.0, uTexel.y));
  vec3 dx = abs(Pr.z - P.z) < abs(P.z - Pl.z) ? Pr - P : P - Pl, dy = abs(Pu.z - P.z) < abs(P.z - Pd.z) ? Pu - P : P - Pd;
  vec3 N = normalize(cross(dx, dy));
  float rpx = min(uRadius * uProj / -P.z, 60.0), ang = ign(gl_FragCoord.xy) * 6.2831853, ao = 0.0;
  for (int i = 0; i < 10; i++) {
    float fi = float(i), r = sqrt((fi + 0.5) / 10.0) * rpx, a = ang + fi * 2.39996;
    vec3 v = vpos(vUv + vec2(cos(a), sin(a)) * r * uTexel) - P; float d = length(v);
    ao += max(0.0, dot(N, v) / max(d, 1e-4) - 0.12) * smoothstep(uRadius, uRadius * 0.3, d);
  }
  gl_FragColor = vec4(vec3(mix(1.0, clamp(1.0 - ao * uIntensity / 10.0, 0.0, 1.0), clamp(1.0 - (-P.z - 18.0) / 40.0, 0.25, 1.0))), -P.z);
}`;
const COMP_FRAG = `
uniform sampler2D tScene, tDepth, tVol, tAO, tB1, tB2, tB3; uniform vec2 uVolRes; uniform float uNear, uFar, uExposure, uBloom, uHaze, uTime, uAO;
uniform vec3 uHazeCol; varying vec2 vUv;
vec3 agxCurve(vec3 x) { vec3 x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232; }
vec3 agx(vec3 v) {
  const mat3 m = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  v = m * max(v, 1e-10); v = clamp(log2(v), -12.47393, 4.026069); v = (v + 12.47393) / 16.5;
  v = agxCurve(v); float l = dot(v, vec3(0.2126, 0.7152, 0.0722));
  v = pow(max(v, 0.0), vec3(1.22)); v = l + 1.3 * (v - l);                    // a little more contrast and colour than base AgX
  const mat3 mi = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  return mi * v;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 upsample(sampler2D t, vec2 uv, float lin) {       // 2x2 bilateral upsample of a half-resolution buffer that keeps view depth in alpha
  vec2 f = uv * uVolRes - 0.5, b = floor(f), fr = f - b; vec3 acc = vec3(0.0); float ws = 0.0;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    vec4 s = texture2D(t, (b + vec2(float(i), float(j)) + 0.5) / uVolRes);
    float w = (i == 0 ? 1.0 - fr.x : fr.x) * (j == 0 ? 1.0 - fr.y : fr.y) * exp(-abs(s.a - lin) / (0.04 * lin + 0.05)) + 1e-5;
    acc += s.rgb * w; ws += w;
  }
  return acc / ws;
}
void main() {
  vec3 col = texture2D(tScene, vUv).rgb;
  float lin = uNear * uFar / (uFar - texture2D(tDepth, vUv).x * (uFar - uNear));
  col *= mix(1.0, upsample(tAO, vUv, lin).r, uAO);
  col += upsample(tVol, vUv, lin);
  col += (texture2D(tB1, vUv).rgb * 0.5 + texture2D(tB2, vUv).rgb * 0.32 + texture2D(tB3, vUv).rgb * 0.22) * uBloom;
  col = mix(col, uHazeCol, 1.0 - exp(-lin * uHaze));
  col = col / (1.0 + max(col - 1.0, 0.0) * 0.4);          // soft shoulder: bright petals, glass and flames keep their hue
  col = agx(col * uExposure);
  vec2 q = vUv - 0.5; col *= 1.0 - dot(q, q) * 0.5;
  col = pow(max(col, 0.0), vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;
// final pass: FXAA on the graded image (so high-contrast edges respond smoothly to sub-pixel camera motion), then film grain
const FXAA_FRAG = `uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uTime; varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 nw = texture2D(tSrc, vUv + vec2(-1.0, -1.0) * uTexel).rgb, ne = texture2D(tSrc, vUv + vec2(1.0, -1.0) * uTexel).rgb, sw = texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uTexel).rgb, se = texture2D(tSrc, vUv + vec2(1.0, 1.0) * uTexel).rgb, m = texture2D(tSrc, vUv).rgb;
  const vec3 L = vec3(0.299, 0.587, 0.114);
  float lNW = dot(nw, L), lNE = dot(ne, L), lSW = dot(sw, L), lSE = dot(se, L), lM = dot(m, L), lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
  float red = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125), rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + red);
  dir = clamp(dir * rcp, vec2(-8.0), vec2(8.0)) * uTexel;
  vec3 a = 0.5 * (texture2D(tSrc, vUv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tSrc, vUv + dir * (2.0 / 3.0 - 0.5)).rgb);
  vec3 b = a * 0.5 + 0.25 * (texture2D(tSrc, vUv - dir * 0.5).rgb + texture2D(tSrc, vUv + dir * 0.5).rgb);
  float lB = dot(b, L);
  vec3 col = (lB < lMin || lB > lMax) ? a : b;
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * 0.014;
  gl_FragColor = vec4(col, 1.0);
}`;

function makePost(renderer, scene, camera) {
  const sz = renderer.getDrawingBufferSize(new THREE.Vector2()), hw = Math.ceil(sz.x / 2), hh = Math.ceil(sz.y / 2);
  const rtScene = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: 8 });
  rtScene.depthTexture = new THREE.DepthTexture(sz.x, sz.y);
  const rtVol = new THREE.WebGLRenderTarget(hw, hh, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const rtVolB = new THREE.WebGLRenderTarget(hw, hh, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const rtAO = new THREE.WebGLRenderTarget(hw, hh, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), rtAOB = rtAO.clone();
  const rtRefl = new THREE.WebGLRenderTarget(hw, hh, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const b = d => new THREE.WebGLRenderTarget(Math.ceil(sz.x / d), Math.ceil(sz.y / d), { type: THREE.HalfFloatType, depthBuffer: false });
  const rtB = [b(4), b(4), b(8), b(8), b(16), b(16)];
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = new THREE.Mesh(tri, null); quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const run = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qs, qc); };
  const volMat = mkPass(VOL_FRAG, { tDepth: { value: rtScene.depthTexture }, tShadow: { value: null }, tSpot: { value: L.atlas.texture }, uInvProj: { value: camera.projectionMatrixInverse }, uCamWorld: { value: camera.matrixWorld }, uSpotMat: { value: L.sun.shadow.matrix }, uCamPos: { value: new THREE.Vector3() }, uSunDir: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color(0, 0, 0) }, uFall: { value: 0.022 }, uG: { value: 0.5 }, uMaxDist: { value: 120 }, uWall: { value: new THREE.Vector2(WX1, ZE - WX0 - WT) } });
  const preMat = mkPass(PRE_FRAG, { tSrc: { value: rtScene.texture }, uTexel: { value: new THREE.Vector2(1 / sz.x, 1 / sz.y) }, uThr: { value: 2.2 } });
  const blurMat = mkPass(BLUR_FRAG, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
  const copyMat = mkPass(COPY_FRAG, { tSrc: { value: null } });
  const vblurMat = mkPass(VBLUR_FRAG, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
  const aoMat = mkPass(AO_FRAG, { tDepth: { value: rtScene.depthTexture }, uInvProj: { value: camera.projectionMatrixInverse }, uTexel: { value: new THREE.Vector2(1 / hw, 1 / hh) }, uRadius: { value: 0.8 }, uProj: { value: 500 }, uIntensity: { value: 1.6 } });
  const compMat = mkPass(COMP_FRAG, { tScene: { value: rtScene.texture }, tDepth: { value: rtScene.depthTexture }, tVol: { value: rtVol.texture }, tAO: { value: rtAO.texture }, uAO: { value: 0.85 }, tB1: { value: rtB[0].texture }, tB2: { value: rtB[2].texture }, tB3: { value: rtB[4].texture }, uVolRes: { value: new THREE.Vector2(hw, hh) }, uNear: { value: camera.near }, uFar: { value: camera.far }, uExposure: { value: 1 }, uBloom: { value: 0.55 }, uHaze: { value: 0.004 }, uTime: { value: 0 }, uHazeCol: { value: new THREE.Color(0.02, 0.022, 0.03) } });
  const rtLDR = new THREE.WebGLRenderTarget(sz.x, sz.y, { depthBuffer: false }), fxaaMat = mkPass(FXAA_FRAG, { tSrc: { value: rtLDR.texture }, uTexel: { value: new THREE.Vector2(1 / sz.x, 1 / sz.y) }, uTime: { value: 0 } });
  const vcam = new THREE.PerspectiveCamera(), P = { rtRefl, rtScene, hide: [], exposure: 1, bloom: 0.42, haze: 0.0032, volK: 1, reflK: 1, ao: 0.85, size: sz };
  const p = new THREE.Vector3(), t = new THREE.Vector3(), up = new THREE.Vector3();
  P.render = (time) => {
    camera.updateMatrixWorld();
    camera.getWorldPosition(p); camera.getWorldDirection(t); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    // mirrored camera for the floor
    if (P.reflK > 0) {
      vcam.fov = camera.fov; vcam.aspect = camera.aspect; vcam.near = camera.near; vcam.far = camera.far; vcam.updateProjectionMatrix();
      vcam.position.set(p.x, -p.y, p.z); vcam.up.set(up.x, -up.y, up.z); vcam.lookAt(p.x + t.x, -(p.y + t.y), p.z + t.z); vcam.updateMatrixWorld();
      for (const o of P.hide) o.visible = false;
      renderer.setRenderTarget(rtRefl); renderer.render(scene, vcam);
      for (const o of P.hide) o.visible = true;
    }
    renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
    // ambient occlusion, then volumetric light
    aoMat.uniforms.uProj.value = rtAO.height / (2 * Math.tan(camera.fov * Math.PI / 360));
    run(aoMat, rtAO);
    vblurMat.uniforms.tSrc.value = rtAO.texture; vblurMat.uniforms.uDir.value.set(1 / rtAO.width, 0); run(vblurMat, rtAOB);
    vblurMat.uniforms.tSrc.value = rtAOB.texture; vblurMat.uniforms.uDir.value.set(0, 1 / rtAO.height); run(vblurMat, rtAO);
    const sm = L.sun.shadow.map, vu = volMat.uniforms;
    vu.tShadow.value = sm ? sm.texture : null; vu.uSunCol.value.copy(L.sun.color).multiplyScalar(sm ? L.sun.intensity * P.volK : 0);
    vu.uCamPos.value.copy(p); vu.uSunDir.value.copy(L.dir); vu.uMaxDist.value = 120;
    run(volMat, rtVol);
    vblurMat.uniforms.tSrc.value = rtVol.texture; vblurMat.uniforms.uDir.value.set(1 / hw, 0); run(vblurMat, rtVolB);
    vblurMat.uniforms.tSrc.value = rtVolB.texture; vblurMat.uniforms.uDir.value.set(0, 1 / hh); run(vblurMat, rtVol);
    // bloom chain
    run(preMat, rtB[0]);
    for (let i = 0; i < 3; i++) {
      const a = rtB[i * 2], c = rtB[i * 2 + 1];
      if (i > 0) { copyMat.uniforms.tSrc.value = rtB[i * 2 - 1].texture; run(copyMat, a); }
      blurMat.uniforms.tSrc.value = a.texture; blurMat.uniforms.uDir.value.set(1 / a.width, 0); run(blurMat, c);
      blurMat.uniforms.tSrc.value = c.texture; blurMat.uniforms.uDir.value.set(0, 1 / a.height); run(blurMat, a);
    }
    const cu = compMat.uniforms; cu.uExposure.value = P.exposure; cu.uBloom.value = P.bloom; cu.uHaze.value = P.haze; cu.uTime.value = time; cu.uAO.value = P.ao;
    run(compMat, rtLDR);
    fxaaMat.uniforms.uTime.value = time; run(fxaaMat, null);
  };
  P.resize = () => {
    renderer.getDrawingBufferSize(sz); const w = sz.x, h = sz.y;
    rtScene.setSize(w, h); rtRefl.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); rtVol.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); rtVolB.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); rtAO.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); rtAOB.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    rtB.forEach((r, i) => r.setSize(Math.ceil(w / (i < 2 ? 4 : i < 4 ? 8 : 16)), Math.ceil(h / (i < 2 ? 4 : i < 4 ? 8 : 16))));
    rtLDR.setSize(w, h); fxaaMat.uniforms.uTexel.value.set(1 / w, 1 / h); preMat.uniforms.uTexel.value.set(1 / w, 1 / h); compMat.uniforms.uVolRes.value.set(Math.ceil(w / 2), Math.ceil(h / 2)); aoMat.uniforms.uTexel.value.set(2 / w, 2 / h);
  };
  return P;
}

// soft contact shadows where stone meets the floor
function makeDecals(scene, spots) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.66)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.38)'); gr.addColorStop(0.8, 'rgba(0,0,0,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  const mat = new THREE.MeshBasicMaterial({ map: canvasTex(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, spots.length);
  spots.forEach(([x, z, sx, sz], i) => im.setMatrixAt(i, TRS(x, 0.012, z, 0, 0, 0, sx, 1, sz)));
  im.frustumCulled = false; im.renderOrder = 1; scene.add(im);
  return im;
}
